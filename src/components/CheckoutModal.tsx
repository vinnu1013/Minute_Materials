import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, Truck, AlertCircle, MapPin, Navigation, User, Loader2, FileText, ArrowLeft, MessageSquare, Send, Copy, Download, Wrench, Zap, ExternalLink } from 'lucide-react';
import { CartItem, StoreSettings, UserAccount, UserRole, VisualSearchAttachments } from '../types';
import { getEstimateForAddress, fetchCurrentLocationAddress, extractExpressPincode } from '../utils/distance';
import { apiUrl } from '../utils/api';
import { generateDirectWhatsAppChatUrl } from '../utils/whatsapp';
import {
  copyImageDataUrlToClipboard,
  downloadDataUrlImage,
  dispatchWhatsAppWithDirectImages,
  generateOrderRef
} from '../utils/whatsappShare';
import { FormFieldTick } from './FormFieldTick';
import { SendToSentButton, type SendStatus } from './SendToSentButton';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBackToCart?: () => void;
  cartItems: CartItem[];
  storeSettings: StoreSettings;
  deliveryAddress: string;
  setDeliveryAddress: (addr: string) => void;
  currentUser?: UserAccount | null;
  onOrderCompleted: () => void;
  visualSearchAttachments?: VisualSearchAttachments | null;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  onBackToCart,
  cartItems,
  storeSettings,
  deliveryAddress,
  setDeliveryAddress,
  currentUser,
  onOrderCompleted,
  visualSearchAttachments
}) => {
  const [userRole, setUserRole] = useState<UserRole>(currentUser?.userRole || 'customer');
  const [customerName, setCustomerName] = useState(currentUser?.name || '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone || '');

  // Add Electrician or Plumber (unlocks free delivery with zero minimum limit)
  const [tradePartnerType, setTradePartnerType] = useState<'none' | 'electrician' | 'plumber'>('none');
  
  // Recipient Details Selection (Me vs Others)
  const [recipientType, setRecipientType] = useState<'me' | 'others'>('me');
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');

  // Address Inputs
  const [houseBuilding, setHouseBuilding] = useState('');
  const [streetArea, setStreetArea] = useState('');
  const [cityPincode, setCityPincode] = useState('');
  
  const [notes, setNotes] = useState('');
  const [isLocating, setIsLocating] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sendStatus, setSendStatus] = useState<SendStatus>('idle');
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [lastWhatsappUrl, setLastWhatsappUrl] = useState('');
  const [shareNote, setShareNote] = useState('');

  // Pricing calculations
  const validItems = (cartItems || []).filter(item => item && item.product && item.product.id);
  const subtotal = validItems.reduce((sum, item) => {
    const price = Number(item?.product?.price) || 0;
    const qty = Number(item?.quantity) || 0;
    return sum + (price * qty);
  }, 0);

  const freeDeliveryThreshold =
    Number(storeSettings?.minOrderFreeDelivery) > 0
      ? Number(storeSettings.minOrderFreeDelivery)
      : 499;

  const hasTradePartner = tradePartnerType !== 'none';
  // If electrician or plumber is added, free delivery applies for EVERY order without any price limit
  const isFreeDelivery = hasTradePartner || subtotal >= freeDeliveryThreshold;
  const isMaterialOnlyUnder499 = !hasTradePartner && validItems.length > 0 && subtotal < freeDeliveryThreshold;
  const deliveryFee = 0;

  // Platform Fee: ₹15.00 (Flat, no discounts)
  const platformFee = 15;

  // Handling Fee: ₹0 for every order
  const handlingFee = 0;

  const gstAmount = 0;

  const totalPrice = subtotal + deliveryFee + platformFee + handlingFee;
  const combinedAddressText = [houseBuilding.trim(), streetArea.trim(), cityPincode.trim(), deliveryAddress.trim()]
    .filter(Boolean)
    .join(', ');
  const expressPincode = extractExpressPincode(combinedAddressText);

  const handleGetCurrentLocation = async () => {
    setIsLocating(true);
    setErrorMessage('');
    try {
      const loc = await fetchCurrentLocationAddress();
      setDeliveryAddress(loc.address);
    } catch (err: any) {
      setErrorMessage(err.message || 'Unable to fetch location. Please enter address manually.');
    } finally {
      setIsLocating(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      if (!customerName) setCustomerName(currentUser.name);
      if (!customerPhone) setCustomerPhone(currentUser.phone);
      if (currentUser.address && (!deliveryAddress || deliveryAddress.includes('LB Nagar'))) {
        setDeliveryAddress(currentUser.address);
      }
    }
    // Auto-fetch current location on open if delivery address is empty or default
    if (isOpen && (!deliveryAddress || deliveryAddress.includes('LB Nagar'))) {
      setIsLocating(true);
      fetchCurrentLocationAddress()
        .then(loc => {
          if (loc && loc.address) {
            setDeliveryAddress(loc.address);
          }
        })
        .catch(err => {
          console.warn('Auto location fetch note:', err);
        })
        .finally(() => {
          setIsLocating(false);
        });
    }
  }, [currentUser, isOpen]);

  if (!isOpen) return null;

  // Determine final recipient details to display / save
  const finalRecipientName = recipientType === 'me'
    ? (customerName.trim() || currentUser?.name || 'Customer')
    : recipientName.trim();

  const finalRecipientPhone = recipientType === 'me'
    ? (customerPhone.trim() || currentUser?.phone || '')
    : recipientPhone.trim();

  const effectiveRole: UserRole = hasTradePartner ? 'plumber_electrician' : userRole;
  const effectiveTradeLabel =
    tradePartnerType === 'electrician'
      ? 'Electrician'
      : tradePartnerType === 'plumber'
      ? 'Plumber'
      : '';

  // Final Order Submission via WhatsApp
  const executeOrderCreation = async () => {
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const contactPhoneForAccount = customerPhone.trim() || '8332869926';
      let effectiveUserId = currentUser?.id;
      if (!currentUser) {
        const newAccount: UserAccount = {
          id: `usr-${Date.now()}`,
          name: customerName.trim() || 'Customer',
          email: `${contactPhoneForAccount}@minutematerials.com`,
          phone: contactPhoneForAccount,
          userRole: effectiveRole,
          address: deliveryAddress.trim(),
          createdAt: new Date().toISOString()
        };
        effectiveUserId = newAccount.id;
        try {
          localStorage.setItem('instant_supply_user', JSON.stringify(newAccount));
          await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newAccount)
          });
        } catch (e) {
          console.warn('Account registration sync note:', e);
        }
      }

      const fullAddress = [
        houseBuilding.trim(),
        streetArea.trim(),
        cityPincode.trim(),
        deliveryAddress.trim()
      ].filter(Boolean).join(', ');

      // Build formatted material list & bill for WhatsApp
      const cleanStorePhone = (storeSettings.whatsappNumber || storeSettings.helplineNumber || '8332869926').replace(/\D/g, '');
      const whatsappTarget = cleanStorePhone.length === 10 ? `91${cleanStorePhone}` : cleanStorePhone;

      const itemsListFormatted = validItems
        .map((i, index) => {
          const isNotFound = i.product.sku === 'NOT-FOUND' || i.product.subcategory === 'Not Found';
          const isRfp = i.product.priceOnRequest || i.product.price <= 0;
          if (isNotFound) {
            return `${index + 1}. *${i.product.name}*\n   Qty: ${i.quantity} ${i.product.unit || 'unit'} | *Not Found (Request for Price)*`;
          }
          if (isRfp) {
            return `${index + 1}. *${i.product.name}*\n   Qty: ${i.quantity} ${i.product.unit || 'unit'} | *Request for Price*`;
          }
          return `${index + 1}. *${i.product.name}*\n   Qty: ${i.quantity} ${i.product.unit || 'unit'} | ₹${i.product.price}/unit | Line Total: ₹${(i.product.price * i.quantity).toFixed(2)}`;
        })
        .join('\n\n');

      const hasRfpItems = validItems.some(i => i.product.priceOnRequest || i.product.price <= 0);
      const bookingId = generateOrderRef();
      const attachedList = [
        visualSearchAttachments?.uploadedImage,
        visualSearchAttachments?.explodedImage
      ].filter(Boolean) as string[];
      const hasVisualImages = attachedList.length > 0;

      const imagesSection = hasVisualImages
        ? `\n\n🖼️ *Attached Photos:* ${attachedList.length} photo(s) attached directly in this chat`
        : '';

      const tradeLine = hasTradePartner
        ? `\n🔧 *Booked With ${effectiveTradeLabel}:* Store Assigned — *FREE Delivery (₹0)*`
        : '';

      const deliveryFeeLine = hasTradePartner
        ? `FREE (${effectiveTradeLabel} Booked with Material - ₹0)`
        : !isMaterialOnlyUnder499
        ? `FREE (Orders ₹${freeDeliveryThreshold}+)`
        : 'Delivery charges apply after delivery (Book Electrician/Plumber for FREE Delivery)';

      const expressLine = expressPincode
        ? `\n⚡ *Express Delivery:* Express delivery available at ${expressPincode}`
        : '';

      const whatsappMsgText = 
`*MINUTE MATERIALS - EXPRESS ORDER*
----------------------------------------
*Order Ref:* ${bookingId}
*Status:* Express Order Dispatch

 *Recipient:* ${finalRecipientName} (${finalRecipientPhone})
 *Ordered By:* ${customerName.trim() || finalRecipientName} (${customerPhone.trim() || finalRecipientPhone})${tradeLine}

📍 *Delivery Address:*
${fullAddress || deliveryAddress.trim()}${expressLine}

----------------------------------------
*MATERIALS ORDERED (${validItems.length} items):*
${itemsListFormatted}

----------------------------------------
 *BILL BREAKDOWN:*
• Subtotal: ₹${subtotal.toFixed(2)}
• Delivery Fee: ${deliveryFeeLine}
• Platform Fee: ₹${platformFee.toFixed(2)}
• Handling Fee: ₹${handlingFee.toFixed(2)}${hasRfpItems ? '\n• Quote Items: *Request for Price* items pending store quote' : ''}
----------------------------------------
*TOTAL AMOUNT PAYABLE: ₹${totalPrice.toFixed(2)}*${imagesSection}${notes.trim() ? `\n\n📝 *Driver Notes:* ${notes.trim()}` : ''}
----------------------------------------
Please confirm material availability & dispatch express courier immediately!`;

      setSendStatus('sending');
      const whatsappUrl = generateDirectWhatsAppChatUrl('8332869926', whatsappMsgText);
      setLastWhatsappUrl(whatsappUrl);

      // 1. Trigger direct image attachment / clipboard + WhatsApp immediately inside click gesture
      const dispatchPromise = dispatchWhatsAppWithDirectImages({
        whatsappUrl,
        dataUrls: attachedList,
        title: `Minute Materials Order ${bookingId}`,
        messageText: whatsappMsgText
      });

      // 2. Persist order & raw images in background
      const response = await fetch(apiUrl('/api/bookings'), {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: bookingId,
          userId: effectiveUserId,
          bookingType: hasVisualImages ? 'image_search' : 'whatsapp_order',
          customerName: customerName.trim() || finalRecipientName,
          userRole: effectiveRole,
          plumberPhone: customerPhone.trim(),
          plumberName: hasTradePartner ? `${effectiveTradeLabel} (Store Assigned)` : undefined,
          recipientType,
          recipientName: finalRecipientName,
          recipientPhone: finalRecipientPhone,
          deliveryAddress: fullAddress || deliveryAddress.trim(),
          customerLat: currentUser?.lat,
          customerLng: currentUser?.lng,
          distanceKm: 0,
          driveTimeMins: 0,
          items: cartItems.map(i => ({
            id: i?.product?.id || 'p-unknown',
            name: i?.product?.name || 'Item',
            price: i?.product?.price || 0,
            quantity: i?.quantity || 1,
            category: i?.product?.category || 'general',
            unit: i?.product?.unit || 'pc',
            priceOnRequest: Boolean(i?.product?.priceOnRequest || (i?.product?.price || 0) <= 0)
          })),
          imageBase64: visualSearchAttachments?.uploadedImage || undefined,
          explodedImageBase64: visualSearchAttachments?.explodedImage || undefined,
          subtotal,
          deliveryFee,
          platformFee,
          handlingFee,
          gstAmount,
          totalPrice,
          paymentMethod: 'whatsapp_order',
          paymentStatus: 'pending',
          notes: whatsappMsgText,
          status: 'new'
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit order.');
      }

      const dispatchRes = await dispatchPromise;
      setShareNote(dispatchRes.feedback);

      setSendStatus('sent');
      await new Promise((resolve) => setTimeout(resolve, 550));
      setOrderSuccess(true);
      setSendStatus('idle');
      onOrderCompleted();
    } catch (err: any) {
      setErrorMessage(err.message || 'Error processing order.');
      setSendStatus('idle');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!customerName.trim() && !currentUser?.name) {
      setErrorMessage('Please enter your name.');
      return;
    }

    const activeCustomerPhone = customerPhone.trim() || currentUser?.phone || '';
    const cleanDigits = activeCustomerPhone.replace(/\D/g, '');
    const digits = cleanDigits.length > 10 && cleanDigits.startsWith('91') ? cleanDigits.slice(-10) : cleanDigits;
    if (!/^[6-9]\d{9}$/.test(digits)) {
      setErrorMessage('Please enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.');
      return;
    }

    // Mandatory Recipient Details Validation for "Others"
    if (recipientType === 'others') {
      if (!recipientName.trim()) {
        setErrorMessage('Recipient Name is mandatory when ordering for someone else.');
        return;
      }
      if (!recipientPhone.trim()) {
        setErrorMessage('Recipient Contact Number is mandatory when ordering for someone else.');
        return;
      }
      const recDigits = recipientPhone.trim().replace(/\D/g, '').slice(-10);
      if (!/^[6-9]\d{9}$/.test(recDigits)) {
        setErrorMessage('Please enter a valid 10-digit mobile number for the Recipient.');
        return;
      }
    }

    const fullAddress = [
      houseBuilding.trim(),
      streetArea.trim(),
      cityPincode.trim(),
      deliveryAddress.trim()
    ].filter(Boolean).join(', ');

    if (!fullAddress.trim()) {
      setErrorMessage('Delivery address is required.');
      return;
    }

    executeOrderCreation();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-sm overflow-y-auto p-2 sm:p-4 md:p-6 flex items-start sm:items-center justify-center min-h-screen">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full p-4 sm:p-6 text-slate-900 shadow-2xl relative my-auto sm:my-8 max-h-[92vh] overflow-y-auto">
        
        {/* Header Bar with Back Button */}
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
          <button
            type="button"
            onClick={onBackToCart || onClose}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-amber-900 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-lg border border-amber-200 transition"
          >
            <ArrowLeft className="w-4 h-4 text-amber-800" />
            <span>Back to Cart</span>
          </button>
          
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 bg-slate-100 p-1.5 rounded-lg transition"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {orderSuccess ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-200">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-black text-slate-900">Order Sent to WhatsApp!</h3>
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl text-xs space-y-2 text-left max-w-md mx-auto">
              <div className="flex items-center justify-between text-emerald-800 font-bold">
                <span className="flex items-center gap-1">
                  <MessageSquare className="w-4 h-4 text-emerald-600" /> WhatsApp Opened
                </span>
                <span>⏱️ Live Dispatching</span>
              </div>
              <p className="text-slate-700">
                Your material order &amp; detailed bill breakdown have been formatted and sent to our WhatsApp order helpline (<strong>{storeSettings.whatsappNumber || '8332869926'}</strong>). Our team will confirm material packing and dispatch express courier immediately.
              </p>
              <div className="text-slate-500 pt-2 border-t border-slate-200 space-y-1">
                <div>Recipient: <strong className="text-slate-900">{finalRecipientName}</strong></div>
                <div>Contact Mobile: <strong className="text-slate-900 font-mono">{finalRecipientPhone}</strong></div>
                {expressPincode && (
                  <div className="text-emerald-700 font-extrabold">
                    ⚡ Express delivery available at {expressPincode}
                  </div>
                )}
              </div>
            </div>

            {(visualSearchAttachments?.uploadedImage || visualSearchAttachments?.explodedImage) && (() => {
              const attachList = [
                visualSearchAttachments?.uploadedImage,
                visualSearchAttachments?.explodedImage
              ].filter(Boolean) as string[];
              return (
                <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl text-left max-w-md mx-auto space-y-2">
                  <div className="text-[11px] font-black text-emerald-900 uppercase tracking-wider">
                    Send Attached Photo(s) Directly in WhatsApp ({attachList.length})
                  </div>
                  <div className="flex gap-2.5 overflow-x-auto pb-1">
                    {attachList.map((src, idx) => (
                      <div key={idx} className="shrink-0 bg-white border border-emerald-200 rounded-lg p-1.5 flex flex-col items-center gap-1">
                        <img src={src} alt={`Attachment ${idx + 1}`} className="w-16 h-16 object-cover rounded" />
                        <button
                          type="button"
                          onClick={async () => {
                            const ok = await copyImageDataUrlToClipboard(src);
                            setShareNote(
                              ok
                                ? `Photo ${idx + 1} copied! Press Ctrl+V in WhatsApp chat to send.`
                                : 'Clipboard copy not supported here — tap Download.'
                            );
                          }}
                          className="w-full bg-slate-100 hover:bg-emerald-100 text-slate-800 font-bold text-[10px] px-1.5 py-0.5 rounded flex items-center justify-center gap-1 transition"
                        >
                          <Copy className="w-2.5 h-2.5" /> Copy #{idx + 1}
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={lastWhatsappUrl || generateDirectWhatsAppChatUrl('8332869926')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-w-[140px] bg-emerald-600 hover:bg-emerald-500 text-white font-black py-2 px-3 rounded-lg text-[11px] flex items-center justify-center gap-1.5 transition"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Open WhatsApp (8332869926)
                    </a>
                    <button
                      type="button"
                      onClick={async () => {
                        const ok = await copyImageDataUrlToClipboard(attachList[0]);
                        setShareNote(
                          ok
                            ? 'Copied! Switch to WhatsApp and press Ctrl+V (or Paste).'
                            : 'Clipboard copy not supported here — tap Download.'
                        );
                      }}
                      className="flex-1 min-w-[130px] bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 font-bold py-2 px-3 rounded-lg text-[11px] flex items-center justify-center gap-1.5 transition"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy Image
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadDataUrlImage(attachList[0], 'order-diagram.jpg')}
                      className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-bold py-2 px-2.5 rounded-lg text-[11px] flex items-center justify-center gap-1 transition"
                      title="Download image"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {shareNote && <p className="text-[11px] font-semibold text-emerald-800">{shareNote}</p>}
                </div>
              );
            })()}

            {/* Confirmation Question Section */}
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-center space-y-3 max-w-md mx-auto shadow-sm">
              <p className="text-sm font-black text-amber-950 uppercase tracking-wide">
                Ordered via WhatsApp?
              </p>
              <p className="text-xs text-amber-800">
                Did you complete sending your materials list &amp; bill breakdown to our WhatsApp helpline?
              </p>
              
              <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onOrderCompleted();
                    setOrderSuccess(false);
                    onClose();
                  }}
                  className="w-full sm:flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold py-2.5 px-4 rounded-xl text-xs transition shadow flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Yes (Go to Home Page)</span>
                </button>

                <a
                  href={lastWhatsappUrl || generateDirectWhatsAppChatUrl('8332869926')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:flex-1 bg-rose-500 hover:bg-rose-600 text-white font-extrabold py-2.5 px-4 rounded-xl text-xs transition shadow flex items-center justify-center gap-1.5"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>No (Redirect to WhatsApp)</span>
                </a>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitOrder} className="space-y-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-emerald-100 text-emerald-800 rounded-xl flex items-center justify-center border border-emerald-200">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-widest block">WhatsApp Instant Delivery Order</span>
                <h2 className="text-xl font-black text-slate-900">Delivery &amp; Receipt Details</h2>
              </div>
            </div>

            {errorMessage && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-lg text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span className="font-semibold">{errorMessage}</span>
              </div>
            )}

            {/* Customer Contact Details */}
            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-2.5">
              <label className="text-xs font-extrabold text-slate-900 block">
                Your Contact Details <span className="text-rose-600">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 mb-0.5">
                    Your Name <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="e.g. Rahul Sharma"
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        if (errorMessage) setErrorMessage('');
                      }}
                      className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg pl-2.5 pr-9 py-1.5 text-xs focus:outline-none focus:border-amber-500"
                    />
                    <FormFieldTick
                      show={customerName.trim().length >= 2}
                      label="Valid name"
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 mb-0.5">
                    Mobile Number <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      required
                      placeholder="10-digit mobile number"
                      value={customerPhone}
                      onChange={(e) => {
                        setCustomerPhone(e.target.value);
                        if (errorMessage) setErrorMessage('');
                      }}
                      className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg pl-2.5 pr-9 py-1.5 text-xs font-mono font-bold focus:outline-none focus:border-amber-500"
                    />
                    <FormFieldTick
                      show={/^[6-9]\d{9}$/.test(customerPhone.replace(/\D/g, '').slice(-10))}
                      label="Valid mobile number"
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Add Electrician or Plumber Section (Unlocks FREE Delivery without price limit) */}
            <div className={`p-3.5 rounded-xl border space-y-3 transition ${
              hasTradePartner
                ? 'bg-emerald-50/70 border-emerald-300'
                : 'bg-rose-50 border-rose-200'
            }`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <label className="text-xs font-black text-slate-900 block">
                    Book with Electrician or Plumber along with Material?
                  </label>
                  <p className={`text-[11px] font-semibold mt-0.5 ${
                    hasTradePartner ? 'text-emerald-800' : 'text-rose-800'
                  }`}>
                    We provide delivery at <strong>FREE of cost</strong> for every delivery when booked with an Electrician or Plumber along with material!
                  </p>
                </div>
                {hasTradePartner && (
                  <span className="text-[10px] font-black bg-emerald-600 text-white px-2 py-0.5 rounded-md shrink-0">
                    FREE DELIVERY
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setTradePartnerType('electrician')}
                  className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition flex items-center justify-center gap-1 ${
                    tradePartnerType === 'electrician'
                      ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" /> Electrician
                </button>
                <button
                  type="button"
                  onClick={() => setTradePartnerType('plumber')}
                  className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition flex items-center justify-center gap-1 ${
                    tradePartnerType === 'plumber'
                      ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <Wrench className="w-3.5 h-3.5" /> Plumber
                </button>
                <button
                  type="button"
                  onClick={() => setTradePartnerType('none')}
                  className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition flex items-center justify-center gap-1 ${
                    tradePartnerType === 'none'
                      ? 'bg-rose-100 text-rose-900 border-rose-300 shadow-sm'
                      : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  Material Only
                </button>
              </div>
            </div>

            {/* Recipient Details & Delivery Address Combined Section */}
            <div className="bg-amber-50/60 border border-amber-200 p-3.5 rounded-xl space-y-3">
              <label className="text-xs font-extrabold text-amber-900 block">
                Who is receiving this order? <span className="text-rose-600">*</span>
              </label>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRecipientType('me')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-1.5 ${
                    recipientType === 'me'
                      ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  <User className="w-3.5 h-3.5" /> Me
                </button>

                <button
                  type="button"
                  onClick={() => setRecipientType('others')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-1.5 ${
                    recipientType === 'others'
                      ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  <User className="w-3.5 h-3.5" /> Other
                </button>
              </div>

              {recipientType === 'others' && (
                <div className="space-y-2 bg-white p-3 rounded-lg border border-amber-200">
                  <div className="text-xs font-bold text-amber-900 mb-1">
                    Enter Other Recipient Details
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 mb-0.5">
                        Recipient Name <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Site Supervisor / Friend Name"
                        value={recipientName}
                        onChange={(e) => {
                          setRecipientName(e.target.value);
                          if (errorMessage.includes('Recipient')) setErrorMessage('');
                        }}
                        className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 mb-0.5">
                        Recipient Contact Mobile <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="e.g. 9876543210"
                        value={recipientPhone}
                        onChange={(e) => {
                          setRecipientPhone(e.target.value);
                          if (errorMessage.includes('Recipient')) setErrorMessage('');
                        }}
                        className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Delivery Address & Express Pincode Check */}
            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-amber-700" /> Delivery Address &amp; Pincode
                </label>
                <button
                  type="button"
                  onClick={handleGetCurrentLocation}
                  disabled={isLocating}
                  className="text-[10px] font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2 py-1 rounded-lg flex items-center gap-1 transition"
                >
                  <Navigation className={`w-3 h-3 ${isLocating ? 'animate-spin' : ''}`} />
                  {isLocating ? 'Locating...' : 'GPS Auto-Fill'}
                </button>
              </div>
              <div className="relative">
                <input
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Enter full delivery address with pincode (e.g. 500035)"
                  className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg pl-2.5 pr-9 py-1.5 text-xs focus:outline-none focus:border-amber-500"
                />
                <FormFieldTick
                  show={deliveryAddress.trim().length >= 8}
                  label="Address entered"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4"
                />
              </div>
              {expressPincode && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-2 rounded-lg text-xs font-extrabold">
                  ⚡ Express delivery available at {expressPincode}
                </div>
              )}
            </div>

            {/* Special Instructions for Delivery Driver */}
            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-1.5">
              <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-amber-700" /> Special Instructions for Delivery Driver
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Leave at gate, call upon arrival, landmark notes, gate access code..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-amber-500 placeholder:text-slate-400"
              />
            </div>

            {/* Detailed Billing Summary */}
            <div className="bg-slate-50 p-3.5 rounded-xl space-y-1.5 text-xs border border-slate-200">
              <h4 className="font-extrabold text-amber-800 text-xs border-b border-slate-200 pb-1 mb-2">
                Order Billing Breakdown
              </h4>
              
              <div className="flex justify-between text-slate-700">
                <span>Materials Subtotal ({validItems.length} items):</span>
                <span className="font-mono font-bold text-slate-900">₹{subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-slate-700 items-start gap-2">
                <span>Delivery Fee:</span>
                {hasTradePartner ? (
                  <span className="font-bold text-emerald-700 text-right">
                    FREE ({effectiveTradeLabel} Booked with Material)
                  </span>
                ) : isFreeDelivery ? (
                  <span className="font-bold text-emerald-700 text-right">
                    FREE (₹{freeDeliveryThreshold}+ Order)
                  </span>
                ) : (
                  <div className="text-right">
                    <span className="font-bold text-rose-700 block">
                      Delivery charges apply after delivery
                    </span>
                    <span className="text-[10px] font-bold text-emerald-700 block">
                      Book Electrician/Plumber for FREE Delivery
                    </span>
                  </div>
                )}
              </div>

              <div className="flex justify-between text-slate-700 items-center">
                <span>Platform Fee:</span>
                <span className="font-mono font-bold text-slate-900">
                  ₹{platformFee.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between text-slate-700">
                <span>Handling Fee:</span>
                <span className="font-mono font-bold text-emerald-700">₹0.00</span>
              </div>

              <div className="flex justify-between text-sm font-black text-slate-900 pt-2 border-t border-slate-200">
                <span>Total Amount Payable:</span>
                <span className="font-mono text-amber-700 text-base">₹{totalPrice.toFixed(2)}</span>
              </div>

              {expressPincode && (
                <div className="mt-2 pt-2 border-t border-slate-200 text-xs font-extrabold text-emerald-700">
                  ⚡ Express delivery available at {expressPincode}
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl text-xs font-semibold transition"
              >
                Cancel
              </button>
              <SendToSentButton
                status={sendStatus}
                disabled={isSubmitting}
                idleLabel={`Confirm & Place Order (₹${totalPrice.toFixed(2)})`}
                sendingLabel="Placing Order..."
                sentLabel="Order Sent!"
                className="flex-1 py-3 text-xs"
              />
            </div>
          </form>
        )}

      </div>
    </div>
  );
};

