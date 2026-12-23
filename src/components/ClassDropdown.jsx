import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, GraduationCap, Compass } from 'lucide-react';
import { CLASS_META } from '../data/mockData';

export default function ClassDropdown({
  selectedClass,
  enrolledClass,
  onChange,
  compact = false,
  labelPrefix = 'Class',
  showEnrolledPill = true,
  align = 'right',
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const isExploring = enrolledClass && selectedClass !== enrolledClass;

  return (
    <div ref={wrapRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`inline-flex items-center gap-1.5 sm:gap-2 min-h-[44px] rounded-full border font-semibold transition-all cursor-pointer whitespace-nowrap ${
          compact ? 'px-3 sm:px-3.5 py-2 text-xs sm:text-sm' : 'px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm'
        } ${
          isExploring
            ? 'bg-sky-soft border-sky-border text-sky hover:bg-[#dcebff]'
            : 'bg-white border-border-warm text-ink hover:border-maroon/40 hover:bg-cream-soft shadow-[0_2px_8px_rgba(88,22,44,0.05)]'
        }`}
      >
        {isExploring ? (
          <Compass size={15} className="text-sky shrink-0" />
        ) : (
          <GraduationCap size={15} className="text-maroon shrink-0" />
        )}
        <span>
          {labelPrefix} {selectedClass}
        </span>
        {showEnrolledPill && !compact && !isExploring && enrolledClass && (
          <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-soft text-sky border border-sky-border/70">
            Enrolled
          </span>
        )}
        <ChevronDown
          size={15}
          className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className={`absolute ${
            align === 'left' ? 'left-0' : 'right-0'
          } mt-2 w-64 max-w-[calc(100vw-2rem)] max-h-[min(20rem,60dvh)] overflow-y-auto overscroll-contain touch-pan-y warm-scroll bg-white border border-border-warm rounded-2xl shadow-[0_18px_40px_rgba(38,14,22,0.2)] p-2 z-50 animate-pop-in`}
        >
          <div className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-muted flex items-center justify-between">
            <span>Select Class (1–10)</span>
            {enrolledClass && (
              <span className="text-sky normal-case tracking-normal font-semibold">
                Enrolled: {enrolledClass}
              </span>
            )}
          </div>
          <div className="space-y-1 mt-1">
            {CLASS_META.map((cls) => {
              const active = cls.id === selectedClass;
              const isEnrolled = cls.id === enrolledClass;
              return (
                <button
                  key={cls.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(cls.id);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-maroon text-white'
                      : isEnrolled
                        ? 'bg-sky-soft/70 text-ink hover:bg-sky-soft'
                        : 'text-ink hover:bg-cream'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold">{cls.label}</span>
                      {isEnrolled && (
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                            active ? 'bg-gold text-maroon-deep' : 'bg-sky text-white'
                          }`}
                        >
                          Enrolled
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-[11px] truncate ${
                        active ? 'text-white/80' : 'text-ink-muted'
                      }`}
                    >
                      {cls.focus}
                    </p>
                  </div>
                  {active && <Check size={16} className="text-gold shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
