import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, GraduationCap, Compass, X } from 'lucide-react';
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
    if (!open) return;
    const handleClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const isExploring = enrolledClass && selectedClass !== enrolledClass;

  return (
    <div ref={wrapRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`inline-flex items-center gap-1.5 sm:gap-2 min-h-[44px] rounded-full border font-semibold transition-colors cursor-pointer whitespace-nowrap ${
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
        <>
          {/* Mobile backdrop for clean bottom-sheet feel (prevents edge clipping anywhere) */}
          <div
            className="sm:hidden fixed inset-0 z-40 bg-[#231117]/40 backdrop-blur-[1px]"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />

          <div
            role="listbox"
            className={`fixed inset-x-3 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] max-h-[64dvh] sm:bottom-auto sm:inset-x-auto sm:absolute ${
              align === 'left' ? 'sm:left-0' : 'sm:right-0'
            } sm:mt-2 sm:w-72 sm:max-h-[22rem] overflow-y-auto overscroll-contain touch-pan-y warm-scroll bg-white border border-border-warm rounded-3xl sm:rounded-2xl shadow-[0_20px_50px_rgba(38,14,22,0.26)] p-3 sm:p-2 z-50 animate-pop-in`}
          >
            <div className="px-2 pb-2 mb-1 border-b border-border-warm/70 flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-maroon">
                  Select Class (1–10)
                </p>
                {enrolledClass && (
                  <p className="text-[11px] font-semibold text-sky">
                    Enrolled: Class {enrolledClass}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close class selector"
                className="sm:hidden w-8 h-8 rounded-full bg-cream text-ink-secondary flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* 2-col grid on mobile (zero clipping, all 10 fast to tap) / single list on tablet+ */}
            <div className="grid grid-cols-2 sm:grid-cols-1 gap-1.5 sm:gap-1 mt-1">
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
                    className={`w-full min-h-[48px] flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-maroon text-white ring-2 ring-gold/70'
                        : isEnrolled
                          ? 'bg-sky-soft/80 text-ink border border-sky-border/70 hover:bg-sky-soft'
                          : 'bg-cream-soft/60 sm:bg-transparent text-ink hover:bg-cream'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1">
                        <span className="text-xs sm:text-sm font-bold whitespace-nowrap">{cls.label}</span>
                        {isEnrolled && (
                          <span
                            className={`text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none ${
                              active ? 'bg-gold text-maroon-deep' : 'bg-sky text-white'
                            }`}
                          >
                            Enrolled
                          </span>
                        )}
                      </div>
                      <p
                        className={`hidden sm:block text-[11px] truncate ${
                          active ? 'text-white/80' : 'text-ink-muted'
                        }`}
                      >
                        {cls.focus}
                      </p>
                    </div>
                    {active && <Check size={15} className="text-gold shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
