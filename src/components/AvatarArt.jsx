import React from 'react';

/**
 * 12 cohesive, charming illustrated avatars for NEON Universe
 * Grouped across Kids (1-4), Junior (5-7), and Senior (8-10).
 */
export const AVATAR_CATALOG = [
  { id: 'hero-boy', name: 'Aarav', role: 'Hero Scholar', group: 'kids', bg: '#DCEEFF', skin: '#E7B08A', hair: '#2A1D1B', shirt: '#7A1032', accent: '#FFD342', style: 'hero', gender: 'boy' },
  { id: 'explorer-girl', name: 'Diya', role: 'Star Explorer', group: 'kids', bg: '#FFEAD8', skin: '#E2A67E', hair: '#2C1B18', shirt: '#1E8899', accent: '#FFD342', style: 'puffs', gender: 'girl', glasses: true },
  { id: 'astro-kid', name: 'Rohan', role: 'Space Cadet', group: 'kids', bg: '#ECE5FF', skin: '#F0BE98', hair: '#3B2820', shirt: '#F8FAFC', accent: '#2563EB', style: 'astro', gender: 'boy' },
  { id: 'panda-mascot', name: 'Coco', role: 'Quiz Mascot', group: 'kids', bg: '#FAF0DC', skin: '#D96B43', hair: '#4A1F14', shirt: '#7A1032', accent: '#FFD342', style: 'panda', gender: 'mascot' },

  { id: 'junior-coder', name: 'Vivaan', role: 'Math Whiz', group: 'junior', bg: '#FFF5CC', skin: '#D99B72', hair: '#1E1A1A', shirt: '#EAB308', accent: '#FFFFFF', style: 'wavy', gender: 'boy', glasses: true },
  { id: 'super-girl', name: 'Ananya', role: 'Logic Hero', group: 'junior', bg: '#FCE4EC', skin: '#E6AE86', hair: '#2B1A1E', shirt: '#8E1740', accent: '#FFD342', style: 'supergirl', gender: 'girl' },
  { id: 'junior-artist', name: 'Meera', role: 'Creative Mind', group: 'junior', bg: '#E3F7F0', skin: '#DF9F75', hair: '#231618', shirt: '#6B42B8', accent: '#F7C62E', style: 'bun', gender: 'girl' },
  { id: 'junior-robot', name: 'Bolt', role: 'Puzzle Bot', group: 'junior', bg: '#E1F0FF', skin: '#E2E8F0', hair: '#1E6FD6', shirt: '#1D4F91', accent: '#FFD342', style: 'robot', gender: 'mascot' },

  { id: 'senior-girl', name: 'Isha', role: 'Olympiad Pro', group: 'senior', bg: '#E0F7EE', skin: '#E0A37B', hair: '#24171A', shirt: '#7A1032', accent: '#FDF6EC', style: 'headphones', gender: 'girl' },
  { id: 'senior-boy', name: 'Kabir', role: 'Captain Nova', group: 'senior', bg: '#E3F0FD', skin: '#CE926A', hair: '#1A1618', shirt: '#1E4E8C', accent: '#F7C62E', style: 'modern', gender: 'boy' },
  { id: 'senior-sci', name: 'Priya', role: 'Lab Genius', group: 'senior', bg: '#F2EAFE', skin: '#E5AA84', hair: '#2A1D20', shirt: '#4B2E83', accent: '#38BDF8', style: 'pony', gender: 'girl', glasses: true },
  { id: 'senior-champ', name: 'Arjun', role: 'Ace Strategist', group: 'senior', bg: '#FFF0DF', skin: '#D7986E', hair: '#241B19', shirt: '#9A213F', accent: '#FFD342', style: 'cap', gender: 'boy' },
];

export function AvatarSvg({ avatarId = 'hero-boy', className = 'w-full h-full' }) {
  const a = AVATAR_CATALOG.find((x) => x.id === avatarId) || AVATAR_CATALOG[0];

  if (a.style === 'panda') {
    return (
      <svg viewBox="0 0 120 120" className={className} role="img" aria-label={a.name}>
        <defs>
          <radialGradient id="g-panda-bg" cx="50%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#FFFDF5" />
            <stop offset="100%" stopColor={a.bg} />
          </radialGradient>
        </defs>
        <rect width="120" height="120" fill="url(#g-panda-bg)" />
        {/* Ears */}
        <circle cx="34" cy="36" r="14" fill="#B84B28" />
        <circle cx="34" cy="36" r="8" fill="#FCE9DA" />
        <circle cx="86" cy="36" r="14" fill="#B84B28" />
        <circle cx="86" cy="36" r="8" fill="#FCE9DA" />
        {/* Scarf/body */}
        <path d="M24 120c2-22 16-32 36-32s34 10 36 32H24Z" fill="#7A1032" />
        <path d="M35 90c8 7 42 7 50 0l3 10c-12 8-44 8-56 0l3-10Z" fill="#FFD342" />
        <circle cx="60" cy="103" r="5.5" fill="#7A1032" stroke="#FFF4CE" strokeWidth="1.5" />
        {/* Head */}
        <ellipse cx="60" cy="60" rx="33" ry="29" fill="#D96B43" />
        <ellipse cx="44" cy="66" rx="11" ry="9" fill="#FCE9DA" />
        <ellipse cx="76" cy="66" rx="11" ry="9" fill="#FCE9DA" />
        <ellipse cx="60" cy="70" rx="14" ry="11" fill="#FFF7EE" />
        {/* Eyes & glasses */}
        <circle cx="47" cy="57" r="4.5" fill="#26141A" />
        <circle cx="48.5" cy="55.5" r="1.6" fill="#FFFFFF" />
        <circle cx="73" cy="57" r="4.5" fill="#26141A" />
        <circle cx="74.5" cy="55.5" r="1.6" fill="#FFFFFF" />
        <circle cx="47" cy="57" r="10.5" fill="none" stroke="#4A1F14" strokeWidth="2.4" />
        <circle cx="73" cy="57" r="10.5" fill="none" stroke="#4A1F14" strokeWidth="2.4" />
        <path d="M57.5 57h5" stroke="#4A1F14" strokeWidth="2.4" />
        {/* Nose & smile */}
        <ellipse cx="60" cy="66" rx="4.5" ry="3.2" fill="#3B1D1A" />
        <path d="M54 73c3.5 3.5 8.5 3.5 12 0" stroke="#3B1D1A" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        {/* Cheeks */}
        <ellipse cx="38" cy="67" rx="4" ry="2.2" fill="#F29489" opacity="0.55" />
        <ellipse cx="82" cy="67" rx="4" ry="2.2" fill="#F29489" opacity="0.55" />
      </svg>
    );
  }

  if (a.style === 'robot') {
    return (
      <svg viewBox="0 0 120 120" className={className} role="img" aria-label={a.name}>
        <defs>
          <radialGradient id="g-bot-bg" cx="50%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#F5FAFF" />
            <stop offset="100%" stopColor={a.bg} />
          </radialGradient>
        </defs>
        <rect width="120" height="120" fill="url(#g-bot-bg)" />
        {/* Antenna */}
        <line x1="60" y1="18" x2="60" y2="30" stroke="#1E6FD6" strokeWidth="4" strokeLinecap="round" />
        <circle cx="60" cy="16" r="6" fill="#FFD342" stroke="#1D4F91" strokeWidth="2" />
        {/* Body */}
        <path d="M24 120c2-20 16-30 36-30s34 10 36 30H24Z" fill="#1D4F91" />
        <rect x="46" y="98" width="28" height="12" rx="6" fill="#FFD342" />
        <circle cx="54" cy="104" r="2.5" fill="#7A1032" />
        <circle cx="66" cy="104" r="2.5" fill="#189656" />
        {/* Side ears */}
        <rect x="19" y="48" width="10" height="22" rx="5" fill="#1E6FD6" />
        <rect x="91" y="48" width="10" height="22" rx="5" fill="#1E6FD6" />
        {/* Head */}
        <rect x="27" y="29" width="66" height="54" rx="22" fill="#F8FAFC" stroke="#1D4F91" strokeWidth="3" />
        <rect x="35" y="39" width="50" height="33" rx="14" fill="#162D52" />
        {/* Glowing eyes */}
        <circle cx="48" cy="54" r="6" fill="#38BDF8" />
        <circle cx="49.5" cy="52" r="2" fill="#E0F2FE" />
        <circle cx="72" cy="54" r="6" fill="#38BDF8" />
        <circle cx="73.5" cy="52" r="2" fill="#E0F2FE" />
        <path d="M52 64c4.5 4 11.5 4 16 0" stroke="#FFD342" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        {/* Forehead badge */}
        <circle cx="60" cy="34" r="3" fill="#FFD342" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label={a.name}>
      <defs>
        <radialGradient id={`bg-${a.id}`} cx="50%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="100%" stopColor={a.bg} />
        </radialGradient>
        <linearGradient id={`skin-${a.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={a.skin} />
          <stop offset="100%" stopColor={a.skin} stopOpacity="0.92" />
        </linearGradient>
      </defs>
      <rect width="120" height="120" fill={`url(#bg-${a.id})`} />
      {/* Subtle decorative halo */}
      <circle cx="60" cy="60" r="46" fill="#FFFFFF" opacity="0.28" />

      {/* Back hair for girl styles */}
      {a.style === 'puffs' && (
        <>
          <circle cx="29" cy="40" r="14" fill={a.hair} />
          <circle cx="91" cy="40" r="14" fill={a.hair} />
          <circle cx="38" cy="44" r="4" fill={a.accent} />
          <circle cx="82" cy="44" r="4" fill={a.accent} />
        </>
      )}
      {a.style === 'supergirl' && (
        <>
          <path d="M27 52c-2 22 4 38 14 44l6-12c-8-8-8-22-8-32H27Z" fill={a.hair} />
          <path d="M93 52c2 22-4 38-14 44l-6-12c8-8 8-22 8-32h12Z" fill={a.hair} />
        </>
      )}
      {a.style === 'bun' && <circle cx="60" cy="24" r="13" fill={a.hair} />}
      {a.style === 'pony' && <path d="M84 44c16 4 20 26 12 42-6-6-12-18-14-30l2-12Z" fill={a.hair} />}
      {a.style === 'headphones' && (
        <path d="M31 54c0-18 12-30 29-30s29 12 29 30" fill="none" stroke="#2D1B22" strokeWidth="6" />
      )}

      {/* Shoulders / outfit */}
      <path d="M20 120c2-21 18-32 40-32s38 11 40 32H20Z" fill={a.shirt} />
      {/* Neck */}
      <rect x="51" y="76" width="18" height="17" rx="8" fill={a.skin} />
      <path d="M51 82c4.5 3.5 13.5 3.5 18 0" fill="#B67652" opacity="0.28" />

      {/* Outfit details */}
      {a.style === 'hero' && (
        <>
          <path d="M48 89l12 15 12-15" fill="none" stroke="#FFD342" strokeWidth="3.5" strokeLinejoin="round" />
          <polygon points="60,101 62,106 67,106 63,109 64.5,114 60,111 55.5,114 57,109 53,106 58,106" fill="#FFD342" />
        </>
      )}
      {a.style === 'astro' && (
        <>
          <rect x="44" y="88" width="32" height="7" rx="3.5" fill="#CBD5E1" />
          <rect x="47" y="100" width="26" height="12" rx="4" fill="#1E6FD6" />
          <circle cx="54" cy="106" r="2.5" fill="#FFD342" />
          <circle cx="66" cy="106" r="2.5" fill="#F87171" />
        </>
      )}
      {a.style === 'modern' && (
        <>
          <path d="M47 90l13 28 13-28" fill="#FDF6EC" />
          <circle cx="43" cy="105" r="4" fill="#FFD342" />
        </>
      )}
      {a.style === 'headphones' && (
        <>
          <path d="M46 90c5 10 23 10 28 0" fill="none" stroke="#FDF6EC" strokeWidth="3" />
          <ellipse cx="44" cy="96" rx="7" ry="9" fill="#2D1B22" stroke="#FFD342" strokeWidth="1.5" />
          <ellipse cx="76" cy="96" rx="7" ry="9" fill="#2D1B22" stroke="#FFD342" strokeWidth="1.5" />
        </>
      )}
      {a.style === 'supergirl' && (
        <polygon points="60,96 63,103 70,103 64,108 66,115 60,110 54,115 56,108 50,103 57,103" fill="#FFD342" />
      )}
      {a.style === 'wavy' && <path d="M48 89l12 10 12-10" fill="#FFFFFF" />}
      {a.style === 'cap' && (
        <path d="M51 89h18l-4 14h-10l-4-14Z" fill="#FFD342" />
      )}

      {/* Astro helmet rim */}
      {a.style === 'astro' && (
        <circle cx="60" cy="57" r="35" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="3" />
      )}

      {/* Ears */}
      <circle cx="31" cy="58" r="7" fill={a.skin} />
      <circle cx="89" cy="58" r="7" fill={a.skin} />

      {/* Head */}
      <ellipse cx="60" cy="56" rx="28" ry="29" fill={`url(#skin-${a.id})`} />

      {/* Hair top */}
      {a.style === 'astro' ? (
        <path d="M35 51c2-16 14-23 25-23s22 6 25 22c-6-8-14-12-26-11-11 1-19 5-24 12Z" fill={a.hair} />
      ) : a.style === 'cap' ? (
        <>
          <path d="M32 49c0-18 12-26 28-26s28 8 28 26H32Z" fill="#7A1032" />
          <path d="M30 49c16-4 44-4 60 0l-6 4c-16-3-32-3-48 0l-6-4Z" fill="#FFD342" />
        </>
      ) : a.style === 'supergirl' ? (
        <>
          <path d="M31 53c0-20 12-30 29-30s29 10 29 30c-7-9-16-13-29-13s-22 4-29 13Z" fill={a.hair} />
          {/* Golden hero mask headband */}
          <path d="M33 42c16-5 38-5 54 0l-2 6c-15-4-35-4-50 0l-2-6Z" fill="#FFD342" />
          <circle cx="60" cy="40" r="4" fill="#7A1032" stroke="#FFD342" strokeWidth="1.5" />
        </>
      ) : (
        <path
          d={
            a.style === 'wavy' || a.style === 'modern'
              ? 'M31 52c0-21 13-30 29-30 14 0 27 8 29 27-6-8-12-13-24-13-11 0-17 4-22 9-4 3-9 5-12 7Z'
              : a.style === 'hero'
                ? 'M32 52c-2-20 12-31 28-30 15 1 28 9 28 29-7-10-16-13-28-12-12 1-21 5-28 13Z'
                : 'M31 54c0-20 12-30 29-30s29 10 29 30c-8-11-18-16-29-16s-21 5-29 16Z'
          }
          fill={a.hair}
        />
      )}

      {/* Girl hair clip */}
      {(a.style === 'bun' || a.style === 'headphones') && (
        <circle cx="40" cy="40" r="3.5" fill={a.accent} />
      )}

      {/* Eyebrows */}
      <path d="M44 50c3-2 7-2 10 0" stroke={a.hair} strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d="M66 50c3-2 7-2 10 0" stroke={a.hair} strokeWidth="2.4" strokeLinecap="round" fill="none" />

      {/* Eyes */}
      <ellipse cx="49" cy="57" rx="3.4" ry="4" fill="#231419" />
      <circle cx="50.2" cy="55.4" r="1.4" fill="#FFFFFF" />
      <ellipse cx="71" cy="57" rx="3.4" ry="4" fill="#231419" />
      <circle cx="72.2" cy="55.4" r="1.4" fill="#FFFFFF" />

      {/* Glasses */}
      {a.glasses && (
        <g stroke="#2C2026" strokeWidth="2.2" fill="rgba(255,255,255,0.18)">
          {a.gender === 'girl' ? (
            <>
              <circle cx="49" cy="57" r="9" />
              <circle cx="71" cy="57" r="9" />
              <path d="M58 57h4" fill="none" />
            </>
          ) : (
            <>
              <rect x="39" y="50" width="19" height="13" rx="4" />
              <rect x="62" y="50" width="19" height="13" rx="4" />
              <path d="M58 56h4" fill="none" />
            </>
          )}
        </g>
      )}

      {/* Blush cheeks */}
      <ellipse cx="41" cy="65" rx="4.5" ry="2.4" fill="#E87A7A" opacity="0.38" />
      <ellipse cx="79" cy="65" rx="4.5" ry="2.4" fill="#E87A7A" opacity="0.38" />

      {/* Nose */}
      <path d="M60 60v4c0 1.2-1.5 1.8-2.5 1.5" stroke="#B67652" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.7" />

      {/* Friendly smile */}
      <path d="M51 70c4.5 5 13.5 5 18 0" stroke="#7A1032" strokeWidth="2.6" strokeLinecap="round" fill="#FFFFFF" fillOpacity="0.9" />
      <path d="M51 70c4.5 5 13.5 5 18 0" stroke="#7A1032" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    </svg>
  );
}
