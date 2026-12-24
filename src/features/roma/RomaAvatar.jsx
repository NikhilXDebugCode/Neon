import React from 'react';
import { ROMA_POSES, ROMA_STATE_LABELS } from './romaData';
import './roma.css';

const POSE_KEYS = ['idle', 'listening', 'thinking', 'talking', 'celebrating', 'encouraging'];

/**
 * Displays Roma with smooth CSS crossfade ONLY between emotional/activity poses.
 * No rapid mouth-swapping timer; honours prefers-reduced-motion via roma.css.
 */
export default function RomaAvatar({ state = 'idle', className = '' }) {
  const safeState = ROMA_POSES[state] ? state : 'idle';

  return (
    <div
      className={`relative flex items-end justify-center select-none ${className}`}
      aria-label={ROMA_STATE_LABELS[safeState] || 'Roma AI math buddy'}
    >
      {/* Subtle listening pulse ring */}
      {safeState === 'listening' && (
        <span
          aria-hidden="true"
          className="roma-listen-ring absolute bottom-4 w-24 h-24 rounded-full border-4 border-sky/60 pointer-events-none"
        />
      )}

      {/* Soft ground shadow */}
      <span
        aria-hidden="true"
        className="absolute bottom-1 w-20 h-3 rounded-full bg-maroon/15 blur-[3px]"
      />

      {/* Stacked transparent poses — smooth CSS crossfade only */}
      <div className={`relative w-full h-full roma-anim-${safeState}`}>
        {POSE_KEYS.map((key) => {
          const active = key === safeState;
          return (
            <img
              key={key}
              src={ROMA_POSES[key] || ROMA_POSES.idle}
              alt={active ? `Roma ${key}` : ''}
              aria-hidden={!active}
              width="420"
              height="500"
              draggable="false"
              className={`roma-pose-img absolute inset-0 w-full h-full object-contain object-bottom pointer-events-none ${
                active ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
