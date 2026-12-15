import crypto from 'crypto';
import dns from 'dns/promises';
import { execFile } from 'child_process';
import fs from 'fs';
import net from 'net';
import path from 'path';
import { promisify } from 'util';
import { Product } from '../types';

const execFileAsync = promisify(execFile);

const CACHE_DIR = path.resolve(process.cwd(), 'public', 'products', 'cached');
const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB
const SUPPORTED_EXTS = ['png', 'jpg', 'webp', 'gif', 'avif', 'svg'] as const;

const inFlight = new Map<string, Promise<string>>();

function ensureCacheDir(): void {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
}

export function isExternalHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  return /^https?:\/\//i.test(trimmed);
}

export function isPrivateOrReservedIp(ip: string): boolean {
  const clean = ip.replace(/^::ffff:/i, '').split('%')[0];
  const ver = net.isIP(clean);
  if (!ver) return true;

  if (ver === 4) {
    const parts = clean.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
      return true;
    }
    const [a, b] = parts;
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 192 && b === 0 && parts[2] === 0) return true;
    if (a >= 224) return true; // multicast / reserved
    return false;
  }

  // IPv6
  const lower = clean.toLowerCase();
  if (
    lower === '::' ||
    lower === '::1' ||
    lower.startsWith('fe80:') ||
    lower.startsWith('fc') ||
    lower.startsWith('fd') ||
    lower.startsWith('ff')
  ) {
    return true;
  }
  return false;
}

export async function validateSafeRemoteUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error('Invalid image URL');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http/https image URLs are allowed');
  }
  if (parsed.username || parsed.password) {
    throw new Error('Credentials in image URLs are not allowed');
  }

  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.arpa')
  ) {
    throw new Error('Private or internal hostnames are blocked');
  }

  if (net.isIP(host)) {
    if (isPrivateOrReservedIp(host)) {
      throw new Error('Private or reserved IP addresses are blocked');
    }
    return parsed;
  }

  const resolved = await dns.lookup(host, { all: true, verbatim: true });
  if (!resolved || resolved.length === 0) {
    throw new Error('Could not resolve remote image host');
  }
  for (const addr of resolved) {
    if (isPrivateOrReservedIp(addr.address)) {
      throw new Error('Resolved IP is private or loopback and cannot be fetched');
    }
  }

  return parsed;
}

function detectImageExtension(buf: Buffer): (typeof SUPPORTED_EXTS)[number] | null {
  if (buf.length < 8) return null;
  // PNG
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'png';
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  // WebP
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  // GIF
  if (buf.subarray(0, 4).toString('ascii') === 'GIF8') return 'gif';
  // AVIF / HEIC ftyp box
  if (buf.length >= 12 && buf.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buf.subarray(8, 12).toString('ascii');
    if (brand === 'avif' || brand === 'avis' || brand === 'mif1' || brand === 'heic') {
      return 'avif';
    }
  }
  // Safe SVG check (no embedded <script> or on* JS handler)
  const headText = buf.subarray(0, 1024).toString('utf8').trimStart();
  if (headText.startsWith('<svg') || (headText.startsWith('<?xml') && headText.includes('<svg'))) {
    const fullText = buf.toString('utf8');
    if (/<script\b/i.test(fullText) || /\bon\w+\s*=/i.test(fullText)) {
      return null;
    }
    return 'svg';
  }
  return null;
}

function findExistingCachedPath(hash: string): string | null {
  ensureCacheDir();
  for (const ext of SUPPORTED_EXTS) {
    const filePath = path.resolve(CACHE_DIR, `${hash}.${ext}`);
    if (filePath.startsWith(CACHE_DIR + path.sep) && fs.existsSync(filePath)) {
      return `/products/cached/${hash}.${ext}`;
    }
  }
  return null;
}

async function fetchWithRedirectSafety(startUrl: string): Promise<Buffer> {
  let currentUrl = startUrl;
  for (let hop = 0; hop <= 3; hop++) {
    const validated = await validateSafeRemoteUrl(currentUrl);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 14000);
    try {
      const response = await fetch(validated.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
          Accept: 'image/png,image/jpeg,image/webp,image/gif,*/*;q=0.8',
          Referer: `${validated.origin}/`,
        },
      });
      if (response.status >= 300 && response.status < 400) {
        const loc = response.headers.get('location');
        if (!loc) throw new Error('Redirect without Location header');
        currentUrl = new URL(loc, validated).toString();
        continue;
      }
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} downloading image`);
      }
      const lenHeader = Number(response.headers.get('content-length') || 0);
      if (lenHeader > MAX_IMAGE_BYTES) {
        throw new Error('Image exceeds 15MB size limit');
      }
      const arrBuf = await response.arrayBuffer();
      const buf = Buffer.from(arrBuf);
      if (buf.length > MAX_IMAGE_BYTES) {
        throw new Error('Image exceeds 15MB size limit');
      }
      return buf;
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error('Too many redirects fetching remote image');
}

async function fetchViaCurlFallback(validatedUrl: URL): Promise<Buffer> {
  const { stdout } = await execFileAsync(
    'curl',
    [
      '-skL',
      '--max-time',
      '20',
      '--max-redirs',
      '3',
      '--max-filesize',
      String(MAX_IMAGE_BYTES),
      '-H',
      'Accept: image/png,image/jpeg,image/webp,*/*;q=0.8',
      '-A',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
      validatedUrl.toString(),
    ],
    { encoding: 'buffer', maxBuffer: MAX_IMAGE_BYTES + 1024 }
  );
  return Buffer.isBuffer(stdout) ? stdout : Buffer.from(stdout);
}

/**
 * Localizes either an external http(s) URL OR a base64 data:image/... string
 * into `/public/products/cached/<hash>.<ext>` and returns `/products/cached/<hash>.<ext>`.
 */
export async function localizeImageSource(source: string): Promise<string> {
  const clean = (source || '').trim();
  if (!clean) return '';

  // Already a local path
  if (!isExternalHttpUrl(clean) && !/^data:image\//i.test(clean)) {
    return clean;
  }

  // Normalize wixstatic ,enc_avif URLs so we get JPG/PNG/WebP cleanly
  const fetchTarget = clean.includes('wixstatic.com')
    ? clean.replace(/,enc_avif/gi, '')
    : clean;

  const hash = crypto.createHash('sha1').update(clean).digest('hex').slice(0, 24);
  const existing = findExistingCachedPath(hash);
  if (existing) return existing;

  const existingPromise = inFlight.get(hash);
  if (existingPromise) return existingPromise;

  const task = (async (): Promise<string> => {
    try {
      ensureCacheDir();
      let buf: Buffer;

      if (/^data:image\//i.test(clean)) {
        const match = clean.match(/^data:image\/[a-zA-Z0-9.+-]+;base64,(.+)$/s);
        if (!match) throw new Error('Invalid base64 image data URI');
        buf = Buffer.from(match[1], 'base64');
      } else {
        const validated = await validateSafeRemoteUrl(fetchTarget);
        try {
          buf = await fetchWithRedirectSafety(validated.toString());
        } catch {
          // Re-verify safe host then try curl fallback for strict TLS servers
          const revalidated = await validateSafeRemoteUrl(validated.toString());
          buf = await fetchViaCurlFallback(revalidated);
        }
      }

      if (!buf || buf.length < 32 || buf.length > MAX_IMAGE_BYTES) {
        throw new Error('Downloaded buffer is empty or exceeds limit');
      }

      const ext = detectImageExtension(buf);
      if (!ext) {
        throw new Error('Downloaded content is not a valid supported image');
      }

      const finalFile = path.resolve(CACHE_DIR, `${hash}.${ext}`);
      if (!finalFile.startsWith(CACHE_DIR + path.sep)) {
        throw new Error('Unsafe cache target path');
      }
      const tmpFile = `${finalFile}.${process.pid}.${Date.now()}.tmp`;
      fs.writeFileSync(tmpFile, buf);
      fs.renameSync(tmpFile, finalFile);

      return `/products/cached/${hash}.${ext}`;
    } finally {
      inFlight.delete(hash);
    }
  })();

  inFlight.set(hash, task);
  return task;
}

export async function safeLocalizeImageSource(source: string): Promise<string> {
  try {
    return await localizeImageSource(source);
  } catch (err: any) {
    console.warn('[imageMirror] Failed to localize image, keeping original source:', err?.message || err);
    return source;
  }
}

export async function localizeProductMedia(product: Product): Promise<Product> {
  const needsLocalization = (val?: string) => {
    if (typeof val !== 'string') return false;
    const trimmed = val.trim();
    return /^https?:\/\//i.test(trimmed) || /^data:image\//i.test(trimmed);
  };

  const copy: Product = { ...product };

  if (needsLocalization(copy.image)) {
    copy.image = await safeLocalizeImageSource(copy.image);
  }

  if (Array.isArray(copy.images) && copy.images.length > 0) {
    const nextImgs: string[] = [];
    for (const u of copy.images) {
      if (!u) continue;
      nextImgs.push(needsLocalization(u) ? await safeLocalizeImageSource(u) : u);
    }
    copy.images = nextImgs;
    if (!copy.image && nextImgs[0]) {
      copy.image = nextImgs[0];
    }
  }

  if (Array.isArray(copy.brandImages) && copy.brandImages.length > 0) {
    const nextBrandImgs: string[] = [];
    for (const u of copy.brandImages) {
      if (!u) continue;
      nextBrandImgs.push(needsLocalization(u) ? await safeLocalizeImageSource(u) : u);
    }
    copy.brandImages = nextBrandImgs;
  }

  return copy;
}

export async function localizeProductsList(products: Product[], concurrency = 6): Promise<Product[]> {
  if (!Array.isArray(products) || products.length === 0) return products;
  const out = new Array<Product>(products.length);
  let cursor = 0;

  const workers = Array.from({ length: Math.min(concurrency, products.length) }, async () => {
    while (true) {
      const idx = cursor++;
      if (idx >= products.length) break;
      out[idx] = await localizeProductMedia(products[idx]);
    }
  });

  await Promise.all(workers);
  return out;
}

export function resolveSafeCachedFile(localUrl: string): string | null {
  if (!localUrl.startsWith('/products/cached/')) return null;
  const fileName = localUrl.slice('/products/cached/'.length);
  if (!fileName || fileName.includes('/') || fileName.includes('\\') || fileName.includes('..')) {
    return null;
  }
  const resolved = path.resolve(CACHE_DIR, fileName);
  if (!resolved.startsWith(CACHE_DIR + path.sep) || !fs.existsSync(resolved)) {
    return null;
  }
  return resolved;
}
