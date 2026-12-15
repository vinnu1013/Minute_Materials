import React, { useState } from 'react';
import {
  X,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Plus,
  Loader2,
  Wrench,
  Zap,
  Navigation,
  Send,
  ShoppingCart,
  Check,
  FileText,
  MessageSquare,
} from 'lucide-react';
import { Product, StoreSettings, CartItem } from '../types';
import { fetchCurrentLocationAddress, extractExpressPincode } from '../utils/distance';
import { apiUrl } from '../utils/api';
import {
  parseMaterialTextLines,
  buildNotFoundCartProduct,
  ParsedTextMaterialItem,
} from '../utils/materialTextParser';
import { generateDirectWhatsAppChatUrl, openDirectWhatsAppChat } from '../utils/whatsapp';
import { generateOrderRef } from '../utils/whatsappShare';

interface ImageBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  cartItems?: CartItem[];
  onAddToCart: (product: Product, quantity: number) => void;
  onBookingCreated: () => void;
  storeSettings?: StoreSettings;
}

export const ImageBookingModal: React.FC<ImageBookingModalProps> = ({
  isOpen,
  onClose,
  products,
  cartItems = [],
  onAddToCart,
  onBookingCreated,
  storeSettings,
}) => {
  const [bookedWithService, setBookedWithService] = useState<'none' | 'electrician' | 'plumber'>('none');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [isLocating, setIsLocating] = useState(false);

  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [submittedBookingId, setSubmittedBookingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  // Text Material List -> Add to Cart
  const [textListInput, setTextListInput] = useState('');
  const [parsedTextItems, setParsedTextItems] = useState<ParsedTextMaterialItem[]>([]);
  const [addedTextIndices, setAddedTextIndices] = useState<Record<number, boolean>>({});

  const handleParseTextList = () => {
    if (!textListInput.trim()) {
      setErrorMessage('Please type or paste at least one material line.');
      return;
    }
    setErrorMessage('');
    const parsed = parseMaterialTextLines(textListInput, products);
    setParsedTextItems(parsed);
    setAddedTextIndices({});
  };

  const handleAddTextItemToCart = (entry: ParsedTextMaterialItem, idx: number) => {
    const product =
      entry.matchedProduct ||
      buildNotFoundCartProduct(entry.item, entry.size, idx + 1);
    onAddToCart(product, entry.quantity);
    setAddedTextIndices((prev) => ({ ...prev, [idx]: true }));
  };

  const handleAddAllTextItemsToCart = (onlyFound = false) => {
    const nextFlags: Record<number, boolean> = { ...addedTextIndices };
    parsedTextItems.forEach((entry, idx) => {
      if (onlyFound && !entry.matchedProduct) return;
      const product =
        entry.matchedProduct ||
        buildNotFoundCartProduct(entry.item, entry.size, idx + 1);
      onAddToCart(product, entry.quantity);
      nextFlags[idx] = true;
    });
    setAddedTextIndices(nextFlags);
  };

  // Auto fetch current location on modal open
  React.useEffect(() => {
    if (isOpen) {
      setIsLocating(true);
      fetchCurrentLocationAddress()
        .then((loc) => {
          if (loc && loc.address) {
            setDeliveryAddress(loc.address);
          }
        })
        .catch((err) => {
          console.warn('Auto location fetch failed:', err);
        })
        .finally(() => {
          setIsLocating(false);
        });
    }
  }, [isOpen]);

  if (!isOpen) return null;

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

  const hasBookedTradeService = bookedWithService !== 'none';
  const bookedServiceLabel =
    bookedWithService === 'electrician'
      ? 'Electrician'
      : bookedWithService === 'plumber'
      ? 'Plumber'
      : '';
  const freeDeliveryThreshold =
    Number(storeSettings?.minOrderFreeDelivery) > 0
      ? Number(storeSettings?.minOrderFreeDelivery)
      : 499;

  const validCartItems = (cartItems || []).filter((i) => i && i.product && i.product.id);
  const cartSubtotal = validCartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const estimatedItemsSubtotal =
    parsedTextItems.length > 0
      ? parsedTextItems.reduce(
          (sum, entry) => sum + (entry.matchedProduct ? entry.matchedProduct.price * entry.quantity : 0),
          0
        )
      : cartSubtotal;

  const expressPincode = extractExpressPincode(deliveryAddress);
  const isMaterialOnlyUnder499 = !hasBookedTradeService && estimatedItemsSubtotal < freeDeliveryThreshold;
  const computedDeliveryFee = 0;

  const getWhatsAppUrl = (bookingIdOverride?: string) => {
    const targetNumber = storeSettings?.whatsappNumber || '8332869926';
    const cleanTarget = targetNumber.replace(/\D/g, '').slice(-10) || '8332869926';

    let itemsSummary = '';
    if (parsedTextItems.length > 0) {
      itemsSummary =
        '\n\n📋 *TEXT MATERIAL LIST:* \n' +
        parsedTextItems
          .map((entry, idx) => {
            const status = entry.matchedProduct
              ? `Found - ₹${(entry.matchedProduct.price * entry.quantity).toFixed(2)}`
              : 'Not Found (Request for Price)';
            return `Sl No: ${idx + 1} | Size: ${entry.size} | Item: ${entry.item} | Qty: ${entry.quantity} | ${status}`;
          })
          .join('\n');
    } else if (textListInput.trim()) {
      itemsSummary = `\n\n📋 *TEXT MATERIAL LIST:* \n${textListInput.trim()}`;
    } else if (validCartItems.length > 0) {
      itemsSummary =
        '\n\n📋 *CART ITEMS (' +
        validCartItems.length +
        '):*\n' +
        validCartItems
          .map((item, idx) => {
            const isNotFound = item.product.sku === 'NOT-FOUND' || item.product.subcategory === 'Not Found';
            const isRfp = item.product.priceOnRequest || item.product.price <= 0;
            if (isNotFound) return `${idx + 1}. ${item.quantity}x ${item.product.name} (Not Found - Request for Price)`;
            return isRfp
              ? `${idx + 1}. ${item.quantity}x ${item.product.name} (Request for Price)`
              : `${idx + 1}. ${item.quantity}x ${item.product.name} (₹${item.product.price.toFixed(2)})`;
          })
          .join('\n') +
        `\n💰 *Subtotal:* ₹${cartSubtotal.toFixed(2)}`;
    }

    const serviceLine = hasBookedTradeService
      ? `\n🔧 *Booked With:* ${bookedServiceLabel} along with Material — *FREE Delivery (₹0)*`
      : '';

    const deliveryNote = hasBookedTradeService
      ? `FREE (${bookedServiceLabel} Booked with Material — No Price Limit)`
      : !isMaterialOnlyUnder499
      ? `FREE (Orders ₹${freeDeliveryThreshold}+)`
      : 'Delivery charges apply after delivery (Book Electrician/Plumber for FREE Delivery)';

    const expressLine = expressPincode
      ? `\n⚡ *Express Delivery:* Express delivery available at ${expressPincode}`
      : '';

    const activeBookingId = bookingIdOverride || submittedBookingId;

    const waText = `💬 *MINUTE MATERIALS — TEXT MATERIAL LIST & WHATSAPP ORDER*
----------------------------------------
${activeBookingId ? `🆔 *Order Ref:* ${activeBookingId}\n` : ''}👤 *Name:* ${customerName.trim()}
📞 *Phone:* ${customerPhone.trim()}${serviceLine}
📍 *Job Site Address:* ${deliveryAddress || 'Will share location in WhatsApp'}${expressLine}
🚚 *Delivery Fee:* ${deliveryNote}${notes ? `\n📝 *Notes:* ${notes}` : ''}${itemsSummary}
----------------------------------------
Please check my text material list for express dispatch!`;

    return {
      url: generateDirectWhatsAppChatUrl(cleanTarget, waText),
      targetNumber: cleanTarget,
      waText,
    };
  };

  const handleSubmitTextOrder = async () => {
    if (!customerName.trim()) {
      setErrorMessage('⚠️ Name is required.');
      return;
    }

    const digits = customerPhone.replace(/\D/g, '');
    const normalizedPhone = digits.length > 10 && digits.startsWith('91') ? digits.slice(-10) : digits;
    if (!customerPhone.trim() || normalizedPhone.length !== 10) {
      setErrorMessage('⚠️ Valid 10-digit Phone Number is required.');
      return;
    }

    setIsSubmittingOrder(true);
    setErrorMessage('');

    const bookingId = generateOrderRef();
    setSubmittedBookingId(bookingId);

    const { url: whatsappUrl } = getWhatsAppUrl(bookingId);
    openDirectWhatsAppChat(whatsappUrl);

    try {
      await fetch(apiUrl('/api/bookings'), {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: bookingId,
          bookingType: 'whatsapp_order',
          customerName: customerName.trim(),
          userRole: hasBookedTradeService ? 'plumber_electrician' : 'customer',
          plumberPhone: normalizedPhone,
          plumberName: hasBookedTradeService ? `${bookedServiceLabel} Booked with Material` : '',
          deliveryAddress,
          deliveryFee: computedDeliveryFee,
          notes: hasBookedTradeService
            ? `[Booked With: ${bookedServiceLabel} — Free Delivery] ${notes || textListInput}`.trim()
            : (notes || textListInput).trim(),
          totalPrice: estimatedItemsSubtotal + computedDeliveryFee,
          status: 'new',
        }),
      });
    } catch {
      // Non-blocking save fallback
    } finally {
      onBookingCreated();
      setOrderSuccess(true);
      setIsSubmittingOrder(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-sm overflow-y-auto p-2 sm:p-4 md:p-6 flex items-start sm:items-center justify-center min-h-screen">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-4 sm:p-6 text-slate-900 shadow-2xl relative my-auto sm:my-8 max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 bg-slate-100 p-1.5 rounded-lg transition"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {orderSuccess ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-200">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-black text-slate-900">Redirecting to WhatsApp Chat!</h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              Your text material order details have been formatted for WhatsApp (
              <strong className="text-emerald-700 font-mono">{getWhatsAppUrl().targetNumber}</strong>).
            </p>

            {expressPincode && (
              <div className="max-w-md mx-auto bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-2 rounded-xl text-xs font-extrabold">
                ⚡ Express delivery available at {expressPincode}
              </div>
            )}

            <div className="pt-2 space-y-2 max-w-sm mx-auto">
              <a
                href={getWhatsAppUrl().url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-3 px-4 rounded-xl text-xs transition shadow-lg flex items-center justify-center gap-2"
              >
                📱 Open WhatsApp Chat ({getWhatsAppUrl().targetNumber})
              </a>

              <button
                type="button"
                onClick={() => {
                  setOrderSuccess(false);
                  onClose();
                }}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-4 rounded-xl text-xs transition"
              >
                Done &amp; Return to Store
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Modal Title */}
            <div className="flex items-center gap-3 pr-8">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center border border-emerald-200 shrink-0">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest block">
                  Quick Text Material Order
                </span>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
                  Text Material List to Cart &amp; WhatsApp
                </h2>
              </div>
            </div>

            {/* TEXT MATERIAL LIST -> ADD TO CART */}
            <div className="bg-amber-50/40 border border-amber-200 rounded-2xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-amber-600" />
                    <span>Add Materials to Cart via Text</span>
                  </h3>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Format: <strong className="text-slate-900">Size Product Name Quantity</strong> (auto-corrects spelling &amp; sizes). Unlisted items are tagged{' '}
                    <strong className="text-rose-700">Not Found</strong>.
                  </p>
                </div>
              </div>

              <textarea
                rows={4}
                value={textListInput}
                onChange={(e) => setTextListInput(e.target.value)}
                placeholder={'Format: [Size] [Product Name] [Quantity]\n1/2" cpvc elbo 10\n6a ankor swich 4\n20w tube light 2\n1 inch brass valv 1'}
                className="w-full bg-white border border-slate-300 rounded-xl p-3 text-xs font-mono text-slate-900 focus:outline-none focus:border-amber-500 placeholder:text-slate-400"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-slate-500">
                  Example: <code className="bg-white px-1.5 py-0.5 rounded border">3/4&quot; cpvc elbo 5</code> (Size first, Name middle, Qty last)
                </span>
                <button
                  type="button"
                  onClick={handleParseTextList}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-xs transition cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Auto-Correct &amp; Check Catalog
                </button>
              </div>

              {parsedTextItems.length > 0 && (() => {
                const textFound = parsedTextItems
                  .map((entry, idx) => ({ entry, idx }))
                  .filter((x) => Boolean(x.entry.matchedProduct));
                const textNotFound = parsedTextItems
                  .map((entry, idx) => ({ entry, idx }))
                  .filter((x) => !x.entry.matchedProduct);

                return (
                  <div className="space-y-3 pt-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl p-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                        <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                          Found: {textFound.length}
                        </span>
                        <span className="text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded">
                          Not Found: {textNotFound.length}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {textFound.length > 0 && (
                          <button
                            type="button"
                            onClick={() => handleAddAllTextItemsToCart(true)}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-black px-3 py-1.5 rounded-lg flex items-center gap-1 transition cursor-pointer"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" /> Add All Found
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleAddAllTextItemsToCart(false)}
                          className="bg-slate-900 hover:bg-slate-800 text-amber-400 text-[11px] font-black px-3 py-1.5 rounded-lg flex items-center gap-1 transition cursor-pointer"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" /> Add All to Cart ({parsedTextItems.length})
                        </button>
                      </div>
                    </div>

                    <div className="overflow-x-auto border border-slate-200 rounded-xl max-h-60 overflow-y-auto bg-white">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200 text-[11px]">
                          <tr>
                            <th className="py-2 px-2">Sl</th>
                            <th className="py-2 px-2">Size</th>
                            <th className="py-2 px-2.5">Material &amp; Status</th>
                            <th className="py-2 px-2 text-center">Qty</th>
                            <th className="py-2 px-2.5 text-right">Price</th>
                            <th className="py-2 px-2.5 text-right">Cart</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {parsedTextItems.map((entry, idx) => {
                            const isAdded = Boolean(addedTextIndices[idx]);
                            const matched = entry.matchedProduct;
                            return (
                              <tr key={idx} className={matched ? 'hover:bg-emerald-50/30' : 'bg-rose-50/30'}>
                                <td className="py-2 px-2 font-mono font-bold text-slate-600">{idx + 1}</td>
                                <td className="py-2 px-2 font-mono font-bold text-amber-700 whitespace-nowrap">
                                  {entry.size}
                                </td>
                                <td className="py-2 px-2.5">
                                  <div className="font-bold text-slate-900">{entry.item}</div>
                                  {entry.wasAutoCorrected && (
                                    <div className="text-[10px] text-amber-700 font-semibold">
                                      Auto-corrected from: <span className="italic">&ldquo;{entry.originalText}&rdquo;</span>
                                    </div>
                                  )}
                                  {matched ? (
                                    <div className="text-[10px] text-emerald-700 font-semibold">
                                      Matched: {matched.name}
                                    </div>
                                  ) : (
                                    <span className="inline-block mt-0.5 text-[10px] font-black text-rose-700 bg-rose-100 border border-rose-200 px-1.5 py-0.5 rounded">
                                      Not Found in Catalog
                                    </span>
                                  )}
                                </td>
                                <td className="py-2 px-2 text-center font-mono font-bold">{entry.quantity}</td>
                                <td className="py-2 px-2.5 text-right font-mono font-bold">
                                  {matched && matched.price > 0 ? (
                                    <span className="text-emerald-700">₹{(matched.price * entry.quantity).toFixed(2)}</span>
                                  ) : (
                                    <span className="text-rose-700 text-[11px]">Not Found</span>
                                  )}
                                </td>
                                <td className="py-2 px-2.5 text-right">
                                  <button
                                    type="button"
                                    onClick={() => handleAddTextItemToCart(entry, idx)}
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                                      isAdded
                                        ? 'bg-emerald-600 text-white'
                                        : matched
                                        ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                                        : 'bg-rose-600 hover:bg-rose-500 text-white'
                                    }`}
                                  >
                                    {isAdded ? (
                                      <>
                                        <Check className="w-3 h-3" /> Added
                                      </>
                                    ) : matched ? (
                                      <>
                                        <Plus className="w-3 h-3" /> Add
                                      </>
                                    ) : (
                                      <>
                                        <Plus className="w-3 h-3" /> Add Not Found
                                      </>
                                    )}
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })()}
            </div>

            {errorMessage && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-lg text-xs flex items-center gap-2 animate-shake">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span className="font-semibold">{errorMessage}</span>
              </div>
            )}

            {/* CONTACT DETAILS (NAME & PHONE NUMBER) + FREE DELIVERY OPTION */}
            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-amber-500 placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Phone Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    placeholder="Enter 10-digit mobile number"
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    className="w-full bg-white border border-slate-300 text-slate-900 font-mono font-bold text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-amber-500 placeholder:text-slate-400 placeholder:font-sans placeholder:font-normal"
                  />
                </div>
              </div>

              {/* Book with Electrician or Plumber along with material -> FREE Delivery */}
              <div
                className={`p-3 rounded-xl border space-y-2 transition ${
                  hasBookedTradeService
                    ? 'bg-emerald-50 border-emerald-300'
                    : 'bg-rose-50 border-rose-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-black text-slate-900 block">
                      Book with Electrician or Plumber along with Material?
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        hasBookedTradeService ? 'text-emerald-800' : 'text-rose-800'
                      }`}
                    >
                      We provide delivery at free of cost for every delivery when booked with an Electrician or Plumber along with material.
                    </span>
                  </div>
                  {hasBookedTradeService && (
                    <span className="text-[10px] font-black bg-emerald-600 text-white px-2 py-0.5 rounded-md shrink-0">
                      FREE DELIVERY (₹0)
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setBookedWithService('electrician')}
                    className={`py-2 px-2 rounded-lg text-[11px] font-bold border transition flex items-center justify-center gap-1 cursor-pointer ${
                      bookedWithService === 'electrician'
                        ? 'bg-emerald-600 text-white border-emerald-500 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Electrician</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookedWithService('plumber')}
                    className={`py-2 px-2 rounded-lg text-[11px] font-bold border transition flex items-center justify-center gap-1 cursor-pointer ${
                      bookedWithService === 'plumber'
                        ? 'bg-emerald-600 text-white border-emerald-500 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <Wrench className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Plumber</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookedWithService('none')}
                    className={`py-2 px-2 rounded-lg text-[11px] font-bold border transition flex items-center justify-center gap-1 cursor-pointer ${
                      bookedWithService === 'none'
                        ? 'bg-rose-100 text-rose-900 border-rose-300 shadow-xs'
                        : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <span className="truncate">Material Only</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Additional Notes */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Additional Instructions or Part Requirements
              </label>
              <input
                type="text"
                placeholder="e.g. Need Astral CPVC brand, urgent express delivery"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-white border border-slate-300 text-slate-900 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-amber-500 placeholder:text-slate-400"
              />
            </div>

            {/* Delivery Address */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">Delivery Address / Jobsite Location</label>
                <button
                  type="button"
                  onClick={handleGetCurrentLocation}
                  disabled={isLocating}
                  className="text-[11px] text-amber-700 hover:text-amber-800 bg-amber-50 hover:bg-amber-100 px-2.5 py-1 rounded-lg border border-amber-200 flex items-center gap-1 font-bold transition cursor-pointer"
                >
                  <Navigation className={`w-3 h-3 ${isLocating ? 'animate-spin' : ''}`} />
                  {isLocating ? 'Locating...' : '📍 Use Current Location'}
                </button>
              </div>
              <input
                type="text"
                placeholder="Enter jobsite address or click Use Current Location"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                className="w-full bg-white border border-slate-300 text-slate-900 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-amber-500 placeholder:text-slate-400"
              />
              {expressPincode && (
                <div className="mt-2 bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5">
                  <span>⚡ Express delivery available at {expressPincode}</span>
                </div>
              )}
            </div>

            {/* Delivery Fee Status Summary */}
            <div
              className={`rounded-xl px-3.5 py-2.5 border flex flex-wrap items-center justify-between gap-2 text-xs ${
                !isMaterialOnlyUnder499
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              <span className="font-bold">Delivery Fee:</span>
              {hasBookedTradeService ? (
                <span className="font-black text-emerald-700">
                  FREE ({bookedServiceLabel} Booked with Material — ₹0)
                </span>
              ) : !isMaterialOnlyUnder499 ? (
                <span className="font-black text-emerald-700">
                  FREE (Order ₹{freeDeliveryThreshold}+)
                </span>
              ) : (
                <div className="text-right">
                  <span className="font-black text-rose-800 block">
                    Delivery charges apply after delivery
                  </span>
                  <span className="text-[11px] font-bold text-emerald-700 block">
                    Book Electrician/Plumber for FREE Delivery
                  </span>
                </div>
              )}
            </div>

            {/* ACTION BUTTONS WITH DIRECT WHATSAPP ORDER */}
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmitTextOrder}
                disabled={isSubmittingOrder}
                className="flex-[1.5] bg-emerald-600 hover:bg-emerald-500 text-white font-black py-3 rounded-xl text-xs sm:text-sm transition shadow-md flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isSubmittingOrder ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Opening WhatsApp...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" /> Order via WhatsApp (8332869926)
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
