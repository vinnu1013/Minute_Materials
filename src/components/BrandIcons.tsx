import React, { useId } from 'react';

interface IconProps {
  className?: string;
}

/**
 * Official WhatsApp speech-bubble + handset glyph (white/currentColor)
 */
export const WhatsAppGlyph: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.968 0 1.758.459 3.474 1.332 4.988L2 22l5.188-1.361a9.927 9.927 0 0 0 4.841 1.258h.004c5.515 0 9.967-4.453 9.967-9.968A9.907 9.907 0 0 0 19.08 4.918 9.905 9.905 0 0 0 12.031 2zm5.822 14.129c-.246.693-1.434 1.326-1.989 1.41-.509.076-1.152.108-1.859-.117-.429-.136-.979-.318-1.685-.623-2.966-1.281-4.903-4.267-5.051-4.465-.148-.197-1.206-1.605-1.206-3.061 0-1.456.763-2.172 1.034-2.468.271-.296.591-.37.788-.37.197 0 .394.002.567.01.182.009.426-.069.667.509.246.592.838 2.048.912 2.196.074.148.123.321.025.518-.099.198-.148.321-.296.494-.148.173-.311.386-.444.518-.148.148-.302.309-.13.605.173.296.766 1.264 1.645 2.047 1.131 1.008 2.084 1.321 2.38 1.469.296.148.469.123.642-.074.173-.197.739-.863.936-1.159.197-.296.394-.247.665-.148.271.099 1.725.814 2.021.962.296.148.493.222.567.345.074.124.074.716-.172 1.409z" />
  </svg>
);

/**
 * Authentic WhatsApp rounded square badge (#25D366 + white glyph)
 */
export const WhatsAppBadgeIcon: React.FC<IconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <rect width="48" height="48" rx="11" fill="#25D366" />
    <path
      fill="#FFFFFF"
      d="M24.05 9.5c-7.98 0-14.45 6.47-14.45 14.45 0 2.55.67 5.04 1.93 7.23L9.5 38.5l7.52-1.97a14.4 14.4 0 0 0 7.02 1.82h.01c7.98 0 14.45-6.47 14.45-14.45 0-3.86-1.5-7.49-4.23-10.22A14.36 14.36 0 0 0 24.05 9.5zm8.44 20.49c-.36 1-2.08 1.92-2.88 2.04-.74.11-1.67.16-2.7-.17-.62-.2-1.42-.46-2.44-.9-4.3-1.86-7.11-6.19-7.32-6.47-.22-.29-1.75-2.33-1.75-4.44 0-2.11 1.11-3.15 1.5-3.58.39-.43.86-.54 1.14-.54.29 0 .57 0 .82.01.26.01.62-.1.97.74.36.86 1.22 2.97 1.32 3.18.11.22.18.47.04.75-.14.29-.22.47-.43.72-.22.25-.45.56-.64.75-.22.21-.44.45-.19.88.25.43 1.11 1.83 2.38 2.97 1.64 1.46 3.02 1.91 3.45 2.13.43.21.68.18.93-.11.25-.29 1.07-1.25 1.36-1.68.29-.43.57-.36.96-.21.39.14 2.5 1.18 2.93 1.39.43.22.72.32.82.5.11.18.11 1.04-.25 2.04z"
    />
  </svg>
);

/**
 * Authentic Instagram multi-stop radial gradient badge + camera glyph
 */
export const InstagramBadgeIcon: React.FC<IconProps> = ({ className = 'w-9 h-9' }) => {
  const gradId = useId();
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={gradId} cx="30%" cy="107%" r="150%">
          <stop offset="0%" stopColor="#fdf497" />
          <stop offset="5%" stopColor="#fdf497" />
          <stop offset="45%" stopColor="#fd5949" />
          <stop offset="60%" stopColor="#d6249f" />
          <stop offset="90%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect width="48" height="48" rx="11" fill={`url(#${gradId})`} />
      <rect
        x="11.5"
        y="11.5"
        width="25"
        height="25"
        rx="7"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.8"
      />
      <circle
        cx="24"
        cy="24"
        r="5.8"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.8"
      />
      <circle cx="31.2" cy="16.8" r="1.7" fill="#FFFFFF" />
    </svg>
  );
};

/**
 * Authentic Phone Call app icon badge (#007AFF blue + white handset glyph)
 */
export const CallBadgeIcon: React.FC<IconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <rect width="48" height="48" rx="11" fill="#007AFF" />
    <path
      fill="#FFFFFF"
      d="M34.62 29.88c-1.76-.15-3.48-.53-5.11-1.14a2.12 2.12 0 0 0-2.16.47l-2.72 2.73a21.9 21.9 0 0 1-8.57-8.57l2.73-2.72a2.12 2.12 0 0 0 .47-2.16 17.56 17.56 0 0 1-1.14-5.11A2.14 2.14 0 0 0 16 11.45h-4.1A2.15 2.15 0 0 0 9.75 13.6c0 12.51 10.14 22.65 22.65 22.65a2.15 2.15 0 0 0 2.15-2.15V32a2.14 2.14 0 0 0-1.93-2.12z"
    />
  </svg>
);

/**
 * Official Google Gmail 5-color 'M' logo on crisp white badge
 */
export const GmailBadgeIcon: React.FC<IconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="10.5" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
    <g transform="translate(6, 10.5) scale(0.409)">
      <path fill="#4285F4" d="M6 66h14V32L0 17v43c0 3.32 2.69 6 6 6" />
      <path fill="#34A853" d="M68 66h14c3.32 0 6-2.69 6-6V17L68 32" />
      <path fill="#FBBC04" d="M68 6v26L88 17V9c0-7.42-8.47-11.65-14.4-7.2" />
      <path fill="#EA4335" d="M20 32V6l24 18L68 6v26L44 50" />
      <path fill="#C5221F" d="M0 9v8l20 15V6L14.4 1.8C8.46-2.65 0 1.58 0 9" />
    </g>
  </svg>
);

/**
 * Cute dancing anime chibi character with WhatsApp badge to attract taps
 */
export const WhatsAppDancingAnimeIcon: React.FC<IconProps> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    {/* Sparkle accents */}
    <g className="animate-anime-sparkle" style={{ transformOrigin: '10px 14px' }}>
      <path fill="#FDE047" d="M10 8l1.4 3.4L15 12.8l-3.6 1.4L10 17.6l-1.4-3.4L5 12.8l3.6-1.4z" />
    </g>
    <g className="animate-anime-sparkle-delay" style={{ transformOrigin: '54px 12px' }}>
      <path fill="#6EE7B7" d="M54 7l1.2 2.8 2.8 1.2-2.8 1.2L54 15l-1.2-2.8L50 11l2.8-1.2z" />
    </g>

    {/* Ground shadow synced with bounce */}
    <ellipse cx="28" cy="59" rx="13" ry="2.8" fill="rgba(0,0,0,0.28)" />

    {/* Dancing Chibi Body Group */}
    <g className="animate-anime-dance-body" style={{ transformOrigin: '28px 54px' }}>
      {/* Left Leg */}
      <g className="animate-anime-leg-l" style={{ transformOrigin: '24px 48px' }}>
        <rect x="20" y="47" width="6" height="9" rx="3" fill="#1E293B" />
        <ellipse cx="22.5" cy="56" rx="4" ry="2.3" fill="#F59E0B" />
      </g>
      {/* Right Leg */}
      <g className="animate-anime-leg-r" style={{ transformOrigin: '32px 48px' }}>
        <rect x="30" y="47" width="6" height="9" rx="3" fill="#1E293B" />
        <ellipse cx="33.5" cy="56" rx="4" ry="2.3" fill="#F59E0B" />
      </g>

      {/* Torso / Builder Vest */}
      <rect x="19" y="34" width="18" height="15" rx="6" fill="#25D366" stroke="#ECFDF5" strokeWidth="1.2" />
      <path d="M24 34v15M32 34v15" stroke="#065F46" strokeWidth="1.5" opacity="0.45" />

      {/* Left Waving Arm */}
      <g className="animate-anime-wave-l" style={{ transformOrigin: '19px 37px' }}>
        <path d="M19 37C13 33 10 27 11 22" stroke="#FDE68A" strokeWidth="4.5" strokeLinecap="round" fill="none" />
        <circle cx="11" cy="21" r="2.8" fill="#FDE68A" />
      </g>

      {/* Right Waving Arm (pointing to WhatsApp emblem) */}
      <g className="animate-anime-wave-r" style={{ transformOrigin: '37px 37px' }}>
        <path d="M37 37C42 33 45 29 46 25" stroke="#FDE68A" strokeWidth="4.5" strokeLinecap="round" fill="none" />
        <circle cx="46.5" cy="24" r="2.8" fill="#FDE68A" />
      </g>

      {/* Anime Head */}
      <g className="animate-anime-head" style={{ transformOrigin: '28px 30px' }}>
        {/* Hair Back */}
        <circle cx="28" cy="22" r="12.5" fill="#1E293B" />
        {/* Face */}
        <ellipse cx="28" cy="24" rx="10.8" ry="9.6" fill="#FEF3C7" />
        {/* Anime Hair Bangs */}
        <path
          d="M17.5 21c2-5.5 6.5-8 10.5-8s8.5 2.5 10.5 8c-2-2-4.5-2.8-6.5-1.2-1.8-1.8-4.2-1.8-6 0-2-1.6-4.5-.8-8.5 1.2z"
          fill="#0F172A"
        />
        {/* Safety Helmet / Cap */}
        <path d="M16.5 18c0-6.2 5.2-10.5 11.5-10.5S39.5 11.8 39.5 18z" fill="#FBBF24" stroke="#FEF3C7" strokeWidth="1" />
        <path d="M14.5 18.2h27" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />

        {/* Big Expressive Anime Eyes */}
        <ellipse cx="23.5" cy="24.2" rx="2.1" ry="2.6" fill="#0F172A" />
        <ellipse cx="32.5" cy="24.2" rx="2.1" ry="2.6" fill="#0F172A" />
        <circle cx="24.2" cy="23.2" r="0.9" fill="#FFFFFF" />
        <circle cx="33.2" cy="23.2" r="0.9" fill="#FFFFFF" />

        {/* Rosy Anime Cheeks */}
        <ellipse cx="20.2" cy="26.8" rx="2" ry="1.1" fill="#FB7185" opacity="0.6" />
        <ellipse cx="35.8" cy="26.8" rx="2" ry="1.1" fill="#FB7185" opacity="0.6" />

        {/* Happy Smile */}
        <path d="M25.2 27.6c1.5 1.8 4.1 1.8 5.6 0" stroke="#9A3412" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      </g>
    </g>

    {/* Floating WhatsApp Badge Emblem */}
    <g className="animate-anime-badge" style={{ transformOrigin: '50px 44px' }}>
      <circle cx="50" cy="44" r="11" fill="#25D366" stroke="#FFFFFF" strokeWidth="2" />
      <path
        fill="#FFFFFF"
        d="M50 37.8c-3.42 0-6.2 2.78-6.2 6.2 0 1.09.29 2.16.83 3.1l-.87 3.19 3.22-.85a6.16 6.16 0 0 0 3.01.78h.01c3.42 0 6.2-2.78 6.2-6.2a6.18 6.18 0 0 0-6.2-6.22zm3.62 8.79c-.15.43-.89.82-1.24.88-.32.05-.72.07-1.16-.07-.27-.09-.61-.2-1.05-.39-1.84-.8-3.05-2.65-3.14-2.78-.09-.12-.75-1-.75-1.9 0-.9.48-1.35.64-1.54.17-.18.37-.23.49-.23h.35c.11 0 .27-.04.42.32.15.37.52 1.27.57 1.36.05.09.08.2.01.32-.06.12-.09.2-.18.31-.09.11-.19.24-.27.32-.09.09-.19.19-.08.38.11.18.48.79 1.02 1.27.7.63 1.29.82 1.48.91.18.09.29.08.4-.05.11-.12.46-.54.58-.72.12-.18.25-.15.41-.09.17.06 1.07.51 1.26.6.18.09.31.14.35.21.05.08.05.45-.1.88z"
      />
    </g>
  </svg>
);

