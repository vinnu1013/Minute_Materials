export const DIRECT_WHATSAPP_CHAT_NUMBER = '8332869926';

export function generateDirectWhatsAppChatUrl(_phoneNumber?: string, message?: string): string {
  const formattedNumber = `91${DIRECT_WHATSAPP_CHAT_NUMBER}`;
  const defaultText = 'Hi Minute Materials, I need urgent jobsite delivery support.';
  const encodedText = encodeURIComponent(message || defaultText);
  return `https://wa.me/${formattedNumber}?text=${encodedText}`;
}

export function openDirectWhatsAppChat(whatsappUrl: string): void {
  try {
    const link = document.createElement('a');
    link.href = whatsappUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch {
    // Anchor fallback only if DOM manipulation fails
  }
}
