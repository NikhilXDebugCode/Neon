import React from 'react';

/**
 * NEON Universe — 8 cohesive 3D Pixar-style superhero avatars
 * (4 boys + 4 girls matching the supplied reference aesthetic).
 */
export const AVATAR_CATALOG = [
  // 4 Boys
  { id: 'boy-aarav', name: 'Aarav', role: 'Thunderbolt', group: 'boys', image: '/avatars/boy-aarav.jpg', bg: '#E94E9A' },
  { id: 'boy-vivaan', name: 'Vivaan', role: 'Genius Hero', group: 'boys', image: '/avatars/boy-vivaan.jpg', bg: '#82D4DC' },
  { id: 'boy-rohan', name: 'Rohan', role: 'Star Striker', group: 'boys', image: '/avatars/boy-rohan.jpg', bg: '#9333EA' },
  { id: 'boy-kabir', name: 'Kabir', role: 'Crimson Ace', group: 'boys', image: '/avatars/boy-kabir.jpg', bg: '#FBCFE8' },

  // 4 Girls
  { id: 'girl-diya', name: 'Diya', role: 'Nova Star', group: 'girls', image: '/avatars/girl-diya.jpg', bg: '#22B8E8' },
  { id: 'girl-ananya', name: 'Ananya', role: 'Logic Hero', group: 'girls', image: '/avatars/girl-ananya.jpg', bg: '#FDE047' },
  { id: 'girl-meera', name: 'Meera', role: 'Orbit Knight', group: 'girls', image: '/avatars/girl-meera.jpg', bg: '#6EE7B7' },
  { id: 'girl-isha', name: 'Isha', role: 'Flash Spark', group: 'girls', image: '/avatars/girl-isha.jpg', bg: '#C4B5FD' },
];

// Graceful fallback mapping for any previously saved localStorage avatar IDs
const LEGACY_ID_MAP = {
  'hero-boy': 'boy-aarav',
  'junior-coder': 'boy-vivaan',
  'astro-kid': 'boy-rohan',
  'senior-boy': 'boy-kabir',
  'senior-champ': 'boy-kabir',
  'junior-robot': 'boy-rohan',
  'panda-mascot': 'boy-aarav',
  'explorer-girl': 'girl-diya',
  'super-girl': 'girl-ananya',
  'junior-artist': 'girl-meera',
  'senior-girl': 'girl-isha',
  'senior-sci': 'girl-ananya',
};

export function resolveAvatar(avatarId = 'boy-aarav') {
  const mappedId = LEGACY_ID_MAP[avatarId] || avatarId;
  return AVATAR_CATALOG.find((a) => a.id === mappedId) || AVATAR_CATALOG[0];
}

export function AvatarSvg({ avatarId = 'boy-aarav', className = 'w-full h-full' }) {
  const avatar = resolveAvatar(avatarId);

  return (
    <img
      src={avatar.image}
      alt={avatar.name}
      loading="lazy"
      decoding="async"
      draggable="false"
      className={`object-cover object-top select-none ${className}`}
      style={{ backgroundColor: avatar.bg }}
    />
  );
}
