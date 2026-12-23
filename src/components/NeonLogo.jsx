import React from 'react';

export function NeonGlobeIcon({ size = 24, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="18" cy="18" r="15.5" fill="#2B8AE8" stroke="#7A1032" strokeWidth="2.4" />
      <path
        d="M11 8.5c2.2 1.2 4.5 2.1 5.1 4.4.4 1.6-1.2 2.8-1.4 4.3-.2 1.7 1.8 2.6 2.1 4.3.3 1.5-1.1 3-2.5 3.6-2.5 1.1-5.8-1.1-6.9-4.1-1.3-3.6-.1-8.7 3.6-12.5Z"
        fill="#4AC36D"
      />
      <path
        d="M23.5 10.5c2.6 1.8 4.4 5.1 4.1 8.5-.2 2.3-1.4 4.8-3.4 6-1.2.7-2.4-.5-2.6-1.7-.3-1.9 1-3.3.5-5.1-.5-1.6-2.3-2.3-2.6-4-.3-1.6 1.6-4.1 4-3.7Z"
        fill="#4AC36D"
      />
      <ellipse cx="13" cy="11.5" rx="3" ry="1.6" transform="rotate(-30 13 11.5)" fill="#8FD1FF" opacity="0.55" />
    </svg>
  );
}

export default function NeonLogo({ size = 'md', showBadge = true, className = '' }) {
  const sizes = {
    sm: { wrap: 'px-3 py-1.5 rounded-xl', word: 'text-[17px]', globe: 17, sub: 'text-[7.5px] tracking-[0.22em]' },
    md: { wrap: 'px-4 py-2 rounded-2xl', word: 'text-[22px]', globe: 21, sub: 'text-[8.5px] tracking-[0.24em]' },
    lg: { wrap: 'px-5 py-2.5 rounded-2xl', word: 'text-[28px]', globe: 27, sub: 'text-[10px] tracking-[0.26em]' },
  };
  const s = sizes[size] || sizes.md;

  const content = (
    <span className="inline-flex flex-col items-center leading-none select-none">
      <span className={`font-display font-bold text-maroon inline-flex items-center gap-[1px] leading-none ${s.word}`}>
        <span>N</span>
        <span>E</span>
        <NeonGlobeIcon size={s.globe} className="-mx-[1px]" />
        <span>N</span>
      </span>
      <span className={`font-sans font-extrabold text-maroon uppercase mt-[2px] ${s.sub}`}>
        UNIVERSE
      </span>
    </span>
  );

  if (!showBadge) {
    return <span className={`inline-flex items-center ${className}`}>{content}</span>;
  }

  return (
    <span
      className={`inline-flex items-center justify-center bg-gold-bright border border-[#EAB81C] shadow-[0_3px_10px_rgba(234,184,28,0.28)] ${s.wrap} ${className}`}
    >
      {content}
    </span>
  );
}
