import React from 'react';
import { Check } from 'lucide-react';
import { AvatarSvg } from './AvatarArt';

export default function AvatarCircle({
  avatarId = 'hero-boy',
  customPhoto = null,
  size = 'md',
  ring = 'none',
  selected = false,
  className = '',
  alt = 'Student avatar',
}) {
  const sizeMap = {
    xs: 'w-8 h-8',
    sm: 'w-10 h-10',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24',
    '2xl': 'w-32 h-32 sm:w-36 sm:h-36',
  };

  const ringMap = {
    none: 'border border-border-warm',
    gold: 'ring-4 ring-gold border-2 border-white shadow-[0_8px_20px_rgba(247,198,46,0.3)]',
    maroon: 'ring-3 ring-maroon border-2 border-white',
    soft: 'ring-2 ring-gold/70 border-2 border-white shadow-sm',
  };

  return (
    <div className={`relative inline-flex shrink-0 ${sizeMap[size] || sizeMap.md} ${className}`}>
      <div
        className={`w-full h-full rounded-full overflow-hidden bg-cream-soft ${ringMap[ring] || ringMap.none}`}
      >
        {customPhoto?.dataUrl ? (
          <img
            src={customPhoto.dataUrl}
            alt={alt}
            className="w-full h-full object-cover"
            style={{
              transform: `scale(${customPhoto.zoom || 1}) translate(${customPhoto.x || 0}%, ${customPhoto.y || 0}%)`,
            }}
          />
        ) : (
          <AvatarSvg avatarId={avatarId} className="w-full h-full" />
        )}
      </div>
      {selected && (
        <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-maroon border-2 border-white text-white flex items-center justify-center shadow-sm">
          <Check size={13} strokeWidth={3} />
        </span>
      )}
    </div>
  );
}
