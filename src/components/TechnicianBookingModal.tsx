import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Wrench,
  Zap,
  MapPin,
  RefreshCw,
  Send,
  Camera,
  Upload,
  Loader2,
  CheckCircle2,
  ExternalLink,
  Copy,
  Download,
  ClipboardList
} from 'lucide-react';
import { StoreSettings } from '../types';
import { fetchCurrentLocationAddress, extractExpressPincode } from '../utils/distance';
import { apiUrl } from '../utils/api';
import { CameraCaptureModal } from './CameraCaptureModal';
import { generateDirectWhatsAppChatUrl } from '../utils/whatsapp';
import {
  copyImageDataUrlToClipboard,
  downloadDataUrlImage,
  dispatchWhatsAppWithDirectImages,
  generateOrderRef
} from '../utils/whatsappShare';
import { SlidingTabs } from './SlidingTabs';
import { FormFieldTick } from './FormFieldTick';
import { SendToSentButton, type SendStatus } from './SendToSentButton';

interface TechnicianBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  storeSettings: StoreSettings;
  onBookingCreated: () => void;
}

const ELECTRICIAN_ISSUES = [
  'Short Circuit / MCB Tripping',
  'Ceiling / Exhaust Fan Not Working',
  'Switchboard / Socket Issue',
  'LED Light / Tube Light Installation',
  'Inverter / New Wiring Check'
];

const PLUMBER_ISSUES = [
  'Pipe / Tap Water Leakage',
  'Water Motor / Tank Problem',
  'Bathroom Diverter / Valve Repair',
  'Sink / Drain Blockage',
  'New Tap / Geyser Fitting'
];

export const TechnicianBookingModal: React.FC<TechnicianBookingModalProps> = ({
  isOpen,
  onClose,
  storeSettings,
  onBookingCreated
}) => {
  const [serviceType, setServiceType] = useState<'electrician' | 'plumber'>('electrician');
  const [issueDescription, setIssueDescription] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [locationCoords, setLocationCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationNote, setLocationNote] = useState('');

  const [issuePhoto, setIssuePhoto] = useState<string>('');
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sendStatus, setSendStatus] = useState<SendStatus>('idle');
  const [submittedState, setSubmittedState] = useState<{
    bookingId: string;
    whatsappUrl: string;
    waText: string;
    shareNote?: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const detectLocationAutomatically = async () => {
    setIsLocating(true);
    setLocationNote('');
    try {
      const loc = await fetchCurrentLocationAddress();
      if (loc) {
        if (loc.address) setDeliveryAddress(loc.address);
        if (typeof loc.lat === 'number' && typeof loc.lng === 'number') {
          setLocationCoords({ lat: loc.lat, lng: loc.lng });
        }
      }
    } catch (err: any) {
      setLocationNote(err?.message || 'GPS unavailable — please enter your address.');
    } finally {
      setIsLocating(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setSubmittedState(null);
      setSendStatus('idle');
      setErrorMsg('');
      if (!deliveryAddress) {
        detectLocationAutomatically();
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const serviceLabel = serviceType === 'electrician' ? 'Electrician' : 'Plumber';
  const quickIssues = serviceType === 'electrician' ? ELECTRICIAN_ISSUES : PLUMBER_ISSUES;
  const expressPincode = extractExpressPincode(deliveryAddress);

  const compressImageDataUrl = (dataUrl: string): Promise<string> =>
    new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 1000;
          let width = img.width;
          let height = img.height;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(dataUrl);
            return;
          }
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.72));
        } catch {
          resolve(dataUrl);
        }
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const raw = String(ev.target?.result || '');
      if (raw) {
        const compressed = await compressImageDataUrl(raw);
        setIssuePhoto(compressed);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCameraCaptured = async (dataUrl: string) => {
    setIsCameraOpen(false);
    const compressed = await compressImageDataUrl(dataUrl);
    setIssuePhoto(compressed);
  };

  const handleToggleQuickIssue = (issue: string) => {
    setIssueDescription((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return issue;
      if (trimmed.toLowerCase().includes(issue.toLowerCase())) return prev;
      return `${trimmed}, ${issue}`;
    });
    if (errorMsg) setErrorMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!issueDescription.trim()) {
      setErrorMsg(`Please describe the issue or pick one above so the ${serviceLabel.toLowerCase()} knows what to inspect.`);
      return;
    }
    if (!customerName.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }
    const rawDigits = phoneNumber.replace(/\D/g, '');
    const normalizedPhone = rawDigits.length > 10 && rawDigits.startsWith('91') ? rawDigits.slice(-10) : rawDigits;
    if (!phoneNumber.trim() || normalizedPhone.length !== 10) {
      setErrorMsg('Please enter a valid 10-digit phone number.');
      return;
    }
    if (!deliveryAddress.trim()) {
      setErrorMsg('Please enter your site address or tap GPS Auto-Fill.');
      return;
    }

    setIsSubmitting(true);
    setSendStatus('sending');
    const bookingId = generateOrderRef();
    const mapsLine =
      locationCoords && Number.isFinite(locationCoords.lat) && Number.isFinite(locationCoords.lng)
        ? `\n🗺️ *Google Maps Pin:* https://maps.google.com/?q=${locationCoords.lat},${locationCoords.lng}`
        : '';
    const expressLine = expressPincode
      ? `\n⚡ *Express Delivery:* Express delivery available at ${expressPincode}`
      : '';

    const waText = `🛠️ *BOOK ${serviceLabel.toUpperCase()} & KNOW REQUIRED MATERIALS*
----------------------------------------
🆔 *Booking Ref:* ${bookingId}
👷 *Technician Needed:* ${serviceLabel}
❓ *Issue:* ${issueDescription.trim()}
📋 *Material Status:* Customer doesn't know required materials — please inspect & suggest required items
🚚 *Material Delivery:* FREE Delivery when materials are booked with ${serviceLabel} (₹0)

👤 *Name:* ${customerName.trim()}
📞 *Phone:* ${normalizedPhone}
📍 *Location:* ${deliveryAddress.trim()}${mapsLine}${expressLine}${issuePhoto ? '\n🖼️ *Issue Photo:* Attached directly in chat' : ''}
----------------------------------------
Please assign a ${serviceLabel.toLowerCase()} to inspect the issue and list the required materials!`;

    const whatsappUrl = generateDirectWhatsAppChatUrl('8332869926', waText);
    const attachUrls = issuePhoto ? [issuePhoto] : [];

    const dispatchPromise = dispatchWhatsAppWithDirectImages({
      whatsappUrl,
      dataUrls: attachUrls,
      title: `${serviceLabel} Booking ${bookingId}`,
      messageText: waText
    });

    const savePromise = fetch(apiUrl('/api/bookings'), {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: bookingId,
        bookingType: 'technician_booking',
        customerName: customerName.trim(),
        userRole: 'plumber_electrician',
        plumberPhone: normalizedPhone,
        deliveryAddress: deliveryAddress.trim(),
        customerLat: locationCoords?.lat,
        customerLng: locationCoords?.lng,
        imageBase64: issuePhoto || undefined,
        extraImagesBase64: issuePhoto ? [issuePhoto] : undefined,
        notes: `[Book ${serviceLabel} & Know Required Materials] Issue: ${issueDescription.trim()}`,
        deliveryFee: 0,
        handlingFee: 0,
        totalPrice: 0,
        status: 'new'
      })
    })
      .then(() => {
        onBookingCreated();
      })
      .catch(() => {
        onBookingCreated();
      });

    const dispatchRes = await dispatchPromise;
    await savePromise;

    setSendStatus('sent');
    await new Promise((resolve) => setTimeout(resolve, 600));
    setIsSubmitting(false);
    setSendStatus('idle');
    setSubmittedState({
      bookingId,
      whatsappUrl,
      waText,
      shareNote: dispatchRes.feedback
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-sm overflow-y-auto p-3 sm:p-4 flex items-start sm:items-center justify-center min-h-screen">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-5 sm:p-6 text-slate-900 shadow-2xl relative my-auto sm:my-8 max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 bg-slate-100 p-1.5 rounded-lg transition"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {submittedState ? (
          <div className="py-4 text-center space-y-4">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-200">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900">{serviceLabel} Request Submitted!</h3>
              <p className="text-xs text-slate-600 mt-1">
                A {serviceLabel.toLowerCase()} will inspect your issue, tell you the exact required materials, and deliver them FREE of cost.
              </p>
            </div>

            {expressPincode && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-2 rounded-xl text-xs font-extrabold">
                ⚡ Express delivery available at {expressPincode}
              </div>
            )}

            {issuePhoto && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2 text-left">
                <span className="text-[11px] font-black text-slate-800 uppercase tracking-wider block">
                  Send Issue Photo in WhatsApp
                </span>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={submittedState.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[120px] bg-emerald-600 hover:bg-emerald-500 text-white font-black py-2 px-3 rounded-lg text-[11px] flex items-center justify-center gap-1.5 transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Open WhatsApp (8332869926)
                  </a>
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await copyImageDataUrlToClipboard(issuePhoto);
                      setSubmittedState((prev) =>
                        prev
                          ? {
                              ...prev,
                              shareNote: ok
                                ? 'Photo copied! Paste (Ctrl+V) inside WhatsApp chat.'
                                : 'Clipboard unavailable — tap Download.'
                            }
                          : prev
                      );
                    }}
                    className="flex-1 min-w-[110px] bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 font-bold py-2 px-3 rounded-lg text-[11px] flex items-center justify-center gap-1.5 transition"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy Image
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadDataUrlImage(issuePhoto, 'issue-photo.jpg')}
                    className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-bold py-2 px-2.5 rounded-lg text-[11px] flex items-center justify-center transition"
                    title="Download photo"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
                {submittedState.shareNote && (
                  <p className="text-[11px] text-emerald-700 font-semibold">{submittedState.shareNote}</p>
                )}
              </div>
            )}

            <div className="space-y-2 pt-1">
              <a
                href={submittedState.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-3 px-4 rounded-xl text-xs transition shadow flex items-center justify-center gap-2"
              >
                <ExternalLink className="w-4 h-4" /> Open WhatsApp Chat
              </a>
              <button
                type="button"
                onClick={onClose}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-4 rounded-xl text-xs transition"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-3 pr-8">
              <div className="w-11 h-11 bg-amber-100 text-amber-700 rounded-xl flex items-center justify-center border border-amber-200 shrink-0">
                <ClipboardList className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-amber-700 uppercase tracking-widest block">
                  Don&apos;t Know Required Material?
                </span>
                <h2 className="text-lg font-black text-slate-900 leading-tight">
                  Book Electrician / Plumber &amp; Know Required Materials
                </h2>
              </div>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-900 font-semibold">
              Facing a repair issue and unsure which parts to buy? Book an Electrician or Plumber to inspect and list the exact materials—plus get <strong>FREE delivery</strong> on every order!
            </div>

            {errorMsg && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2 rounded-lg text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            {/* Service Needed */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Who do you need? <span className="text-rose-500">*</span>
              </label>
              <SlidingTabs
                variant="segmented"
                fullWidth
                ariaLabel="Choose electrician or plumber"
                activeId={serviceType}
                onChange={setServiceType}
                items={[
                  {
                    id: 'electrician',
                    label: (
                      <>
                        <Zap className="w-4 h-4" /> Electrician
                      </>
                    ),
                  },
                  {
                    id: 'plumber',
                    label: (
                      <>
                        <Wrench className="w-4 h-4" /> Plumber
                      </>
                    ),
                  },
                ]}
              />
            </div>

            {/* Issue Description + Quick Picks */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                What issue are you facing? <span className="text-rose-500">*</span>
              </label>
              <div className="flex flex-wrap gap-1.5">
                {quickIssues.map((issue) => (
                  <button
                    key={issue}
                    type="button"
                    onClick={() => handleToggleQuickIssue(issue)}
                    className="text-[11px] font-semibold bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-900 border border-slate-200 px-2.5 py-1 rounded-lg transition"
                  >
                    + {issue}
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                value={issueDescription}
                onChange={(e) => {
                  setIssueDescription(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder={`Describe the ${serviceLabel.toLowerCase()} issue (e.g. tap leaking continuously, MCB keeps tripping — not sure what parts are needed)...`}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500 placeholder:text-slate-400"
              />
            </div>

            {/* Optional Issue Photo */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-700">
                  Photo of Issue (Optional)
                </span>
                <div className="flex items-center gap-1.5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-[11px] font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 px-2.5 py-1 rounded-lg flex items-center gap-1 transition"
                  >
                    <Upload className="w-3.5 h-3.5" /> Upload
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCameraOpen(true)}
                    className="text-[11px] font-bold bg-slate-900 hover:bg-slate-800 text-amber-400 px-2.5 py-1 rounded-lg flex items-center gap-1 transition"
                  >
                    <Camera className="w-3.5 h-3.5" /> Camera
                  </button>
                </div>
              </div>
              {issuePhoto && (
                <div className="relative inline-block">
                  <img src={issuePhoto} alt="Issue preview" className="h-20 w-28 object-cover rounded-lg border border-slate-300" />
                  <button
                    type="button"
                    onClick={() => setIssuePhoto('')}
                    className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white rounded-full p-0.5 shadow"
                    title="Remove photo"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>

            {/* Name & Phone Number */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Your Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="Enter your name"
                    className="w-full bg-white border border-slate-300 rounded-xl pl-3 pr-10 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                  <FormFieldTick
                    show={customerName.trim().length >= 2}
                    label="Valid name"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Phone Number <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    value={phoneNumber}
                    onChange={(e) => {
                      setPhoneNumber(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="10-digit mobile number"
                    className="w-full bg-white border border-slate-300 rounded-xl pl-3 pr-10 py-2 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-amber-500 placeholder:font-sans placeholder:font-normal"
                  />
                  <FormFieldTick
                    show={/^[6-9]\d{9}$/.test(phoneNumber.replace(/\D/g, '').slice(-10))}
                    label="Valid phone number"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2"
                  />
                </div>
              </div>
            </div>

            {/* Address / Location */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-600" /> Site Address / Location <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={detectLocationAutomatically}
                  disabled={isLocating}
                  className="text-[10px] font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2 py-0.5 rounded-md flex items-center gap-1 transition"
                >
                  <RefreshCw className={`w-3 h-3 ${isLocating ? 'animate-spin' : ''}`} />
                  {isLocating ? 'Locating...' : 'GPS Auto-Fill'}
                </button>
              </div>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={deliveryAddress}
                  onChange={(e) => {
                    setDeliveryAddress(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder={isLocating ? 'Fetching your GPS location...' : locationNote || 'Enter address & pincode'}
                  className="w-full bg-white border border-slate-300 rounded-xl pl-3 pr-10 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                />
                <FormFieldTick
                  show={deliveryAddress.trim().length >= 8}
                  label="Address entered"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2"
                />
              </div>
              {expressPincode && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-1.5 rounded-lg text-xs font-extrabold">
                  ⚡ Express delivery available at {expressPincode}
                </div>
              )}
            </div>

            <SendToSentButton
              status={sendStatus}
              disabled={isSubmitting}
              idleLabel={`Book ${serviceLabel} & Send on WhatsApp`}
              sendingLabel={`Booking ${serviceLabel}...`}
              sentLabel="Booked!"
              className="w-full py-3 text-xs sm:text-sm"
            />
          </form>
        )}
      </div>

      <CameraCaptureModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={handleCameraCaptured}
        title={`Capture ${serviceLabel} Issue Photo`}
      />
    </div>
  );
};
