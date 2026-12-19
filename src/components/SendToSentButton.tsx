import React from 'react';
import { Check, Loader2, Send } from 'lucide-react';

export type SendStatus = 'idle' | 'sending' | 'sent';

interface SendToSentButtonProps {
  status: SendStatus;
  idleLabel: string;
  sendingLabel?: string;
  sentLabel?: string;
  type?: 'submit' | 'button';
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}

/**
 * Animated submit button that transitions smoothly from:
 * idle (Send icon) -> sending (paper-plane launch + spinner) -> sent (emerald tick pop).
 */
export const SendToSentButton: React.FC<SendToSentButtonProps> = ({
  status,
  idleLabel,
  sendingLabel = 'Sending...',
  sentLabel = 'Sent!',
  type = 'submit',
  disabled = false,
  onClick,
  className = '',
}) => {
  const isSent = status === 'sent';
  const isSending = status === 'sending';

  const baseTone = isSent
    ? 'bg-emerald-600 text-white border-emerald-500 shadow-emerald-600/25'
    : 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-600';

  return (
    <button
      type={type}
      disabled={disabled || isSending}
      onClick={onClick}
      className={`btn-squeeze relative overflow-hidden inline-flex items-center justify-center gap-2 font-black rounded-xl border transition-all duration-200 shadow-md cursor-pointer disabled:opacity-75 ${baseTone} ${className}`}
    >
      {isSent ? (
        <>
          <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-white text-emerald-700 animate-tick-pop shrink-0">
            <Check className="w-3 h-3 stroke-[3.5]" aria-hidden="true" />
          </span>
          <span className="animate-view-enter whitespace-nowrap">{sentLabel}</span>
        </>
      ) : isSending ? (
        <>
          <span className="relative inline-flex items-center justify-center w-4 h-4 shrink-0">
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            <Send
              className="w-3 h-3 absolute inset-0 m-auto animate-plane-launch"
              aria-hidden="true"
            />
          </span>
          <span className="whitespace-nowrap">{sendingLabel}</span>
        </>
      ) : (
        <>
          <Send className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          <span className="whitespace-nowrap">{idleLabel}</span>
        </>
      )}
    </button>
  );
};
