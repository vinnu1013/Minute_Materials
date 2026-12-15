import { openDirectWhatsAppChat } from './whatsapp';

export function generateOrderRef(): string {
  return `BK-${Math.floor(1000 + Math.random() * 9000)}`;
}

export function compressImageFile(file: File, maxDim = 1000, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        let w = img.width || maxDim;
        let h = img.height || maxDim;
        if (w > maxDim || h > maxDim) {
          if (w >= h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        try {
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(dataUrl);
            return;
          }
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', quality));
        } catch {
          resolve(dataUrl);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function dataUrlToFile(dataUrl: string, filename = 'material-photo.jpg'): File {
  const parts = dataUrl.split(',');
  const mimeMatch = parts[0]?.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const bstr = atob(parts[1] || '');
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, { type: mime });
}

export function canUseNativeFileShare(files: File[]): boolean {
  try {
    if (typeof navigator === 'undefined') return false;
    if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') {
      return false;
    }
    return navigator.canShare({ files });
  } catch {
    return false;
  }
}

function dataUrlToPngBlobPromise(dataUrl: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width || 800;
      canvas.height = img.height || 600;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context missing'));
        return;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('PNG export failed'));
      }, 'image/png');
    };
    img.onerror = () => reject(new Error('Image decode failed'));
    img.src = dataUrl;
  });
}

export async function shareImagesDirectly(params: {
  dataUrls: string[];
  title: string;
  text: string;
}): Promise<{ shared: boolean; aborted?: boolean; reason?: string }> {
  const { dataUrls, title, text } = params;
  const files = dataUrls
    .filter(Boolean)
    .map((url, idx) => dataUrlToFile(url, `minute-materials-${idx + 1}.jpg`));

  if (files.length === 0) {
    return { shared: false, reason: 'No images available to share.' };
  }

  if (!canUseNativeFileShare(files)) {
    return { shared: false, reason: 'Direct file sharing is not supported on this desktop browser.' };
  }

  try {
    await navigator.share({
      files,
      title,
      text
    });
    return { shared: true };
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      return { shared: false, aborted: true, reason: 'Share dismissed.' };
    }
    return { shared: false, reason: err?.message || 'Unable to share image file.' };
  }
}

export async function copyImageDataUrlToClipboard(dataUrl: string): Promise<boolean> {
  try {
    if (
      typeof navigator === 'undefined' ||
      !navigator.clipboard ||
      typeof navigator.clipboard.write !== 'function' ||
      typeof ClipboardItem === 'undefined'
    ) {
      return false;
    }

    // Passing a Promise<Blob> to ClipboardItem preserves synchronous user activation in Chromium/Safari
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': dataUrlToPngBlobPromise(dataUrl) })]);
      return true;
    } catch {
      const pngBlob = await dataUrlToPngBlobPromise(dataUrl);
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
      return true;
    }
  } catch {
    return false;
  }
}

/**
 * Redirects directly to the WhatsApp chat URL (https://wa.me/918332869926?text=...)
 * without opening an OS share sheet. If an image is attached, copies it to clipboard
 * on desktop so the customer can paste it inside the opened chat.
 */
export async function dispatchWhatsAppWithDirectImages(params: {
  whatsappUrl: string;
  dataUrls: string[];
  title: string;
  messageText: string;
}): Promise<{
  mode: 'clipboard_plus_whatsapp' | 'whatsapp_only';
  copiedPrimary: boolean;
  feedback: string;
}> {
  const cleanUrls = params.dataUrls.filter(Boolean);

  // Copy raw image bitmap if attached, and immediately open direct WhatsApp chat (8332869926)
  let copiedPrimary = false;
  let copyPromise: Promise<boolean> | null = null;
  if (cleanUrls[0]) {
    copyPromise = copyImageDataUrlToClipboard(cleanUrls[0]);
  }

  openDirectWhatsAppChat(params.whatsappUrl);

  if (copyPromise) {
    copiedPrimary = await copyPromise;
  }

  if (cleanUrls.length > 0) {
    return {
      mode: copiedPrimary ? 'clipboard_plus_whatsapp' : 'whatsapp_only',
      copiedPrimary,
      feedback: copiedPrimary
        ? `WhatsApp chat (8332869926) opened & photo copied! Press Ctrl+V (or Paste) inside the chat to send your photo${cleanUrls.length > 1 ? ' — use Copy buttons below for extra photos.' : '.'}`
        : 'WhatsApp chat (8332869926) opened! Tap Copy Image or Download below to attach your photo in the chat.'
    };
  }

  return {
    mode: 'whatsapp_only',
    copiedPrimary: false,
    feedback: 'WhatsApp chat (8332869926) opened.'
  };
}

export function downloadDataUrlImage(dataUrl: string, filename = 'minute-materials-photo.jpg') {
  try {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } catch {
    // ignore
  }
}
