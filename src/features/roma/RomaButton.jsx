import React from 'react';
import { Sparkles } from 'lucide-react';
import { ROMA_POSES } from './romaData';
import './roma.css';

export default function RomaButton({ onClick, open = false }) {
  if (open) return null;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Ask Roma, your maths buddy"
      className="roma-fab-bob no-print fixed right-3.5 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] lg:right-6 lg:bottom-6 z-40 group flex items-center gap-2 pl-1.5 pr-3.5 py-1.5 min-h-[54px] rounded-full bg-maroon hover:bg-maroon-hover text-white border-2 border-gold shadow-[0_10px_28px_rgba(122,16,50,0.34)] transition-transform cursor-pointer select-none focus:outline-none focus:ring-4 focus:ring-gold/50"
    >
      <span className="relative w-10 h-10 rounded-full bg-cream overflow-hidden border-2 border-gold-bright shrink-0">
        <img
          src={ROMA_POSES.idle}
          alt=""
          width="40"
          height="40"
          draggable="false"
          className="w-full h-full object-cover object-top scale-125 translate-y-1"
        />
      </span>
      <span className="flex flex-col items-start leading-tight pr-0.5">
        <span className="font-display font-bold text-sm flex items-center gap-1">
          Ask Roma <Sparkles size={12} className="text-gold-bright" />
        </span>
        <span className="text-[10px] font-semibold text-white/80">
          Maths buddy
        </span>
      </span>
    </button>
  );
}
