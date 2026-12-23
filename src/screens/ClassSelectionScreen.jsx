import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  Binoculars,
  Check,
  Info,
  BookOpen,
  Pencil,
  Globe,
  BookMarked,
  FlaskConical,
  Compass,
  Calculator,
  TrendingUp,
  Atom,
  Trophy,
  Sparkles,
} from 'lucide-react';
import NeonLogo from '../components/NeonLogo';
import AvatarCircle from '../components/AvatarCircle';
import { CLASS_META } from '../data/mockData';

const CLASS_ICONS = {
  books: BookOpen,
  pencil: Pencil,
  globe: Globe,
  bookOpen: BookMarked,
  flask: FlaskConical,
  compass: Compass,
  calculator: Calculator,
  chart: TrendingUp,
  atom: Atom,
  trophy: Trophy,
};

export default function ClassSelectionScreen({
  student,
  onBack,
  onConfirm,
}) {
  const [selectedClass, setSelectedClass] = useState(
    student?.exploringClass || student?.enrolledClass || 3
  );
  const [enrolledClass, setEnrolledClass] = useState(student?.enrolledClass || 3);
  const [alsoUpdateEnrolled, setAlsoUpdateEnrolled] = useState(false);

  const handleConfirm = () => {
    onConfirm({
      exploringClass: selectedClass,
      enrolledClass: alsoUpdateEnrolled ? selectedClass : enrolledClass,
    });
  };

  return (
    <div className="min-h-[100dvh] bg-cream pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(2.5rem,env(safe-area-inset-bottom))] px-4 sm:px-6 flex flex-col items-center overflow-x-clip">
      <div className="w-full max-w-4xl">
        {/* Header bar */}
        <div className="flex items-center justify-between mb-5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="w-10 h-10 rounded-full bg-white border border-border-warm text-ink hover:text-maroon hover:border-maroon/40 flex items-center justify-center shadow-sm transition-colors cursor-pointer"
          >
            <ArrowLeft size={19} />
          </button>
          <NeonLogo size="sm" />
          <AvatarCircle
            avatarId={student?.avatarId}
            customPhoto={student?.customPhoto}
            size="sm"
            ring="soft"
            alt={student?.name}
          />
        </div>

        {/* Heading */}
        <div className="text-center mb-6">
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-ink">
            What grade are you in?
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary mt-1.5 max-w-lg mx-auto">
            Choose your class to explore learning content, games and activities.
          </p>
        </div>

        {/* Enrolled vs Currently Exploring Split Banner */}
        <div className="neon-card p-3 sm:p-4 bg-surface mb-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-sky-soft border border-sky-border/80">
            <span className="w-10 h-10 rounded-xl bg-white text-sky flex items-center justify-center shrink-0 shadow-xs">
              <GraduationCap size={21} />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-sky">
                Enrolled Class
              </p>
              <p className="font-display text-base sm:text-lg font-bold text-ink">
                Class {alsoUpdateEnrolled ? selectedClass : enrolledClass}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-gold-soft border border-gold/60">
            <span className="w-10 h-10 rounded-xl bg-white text-gold-ink flex items-center justify-center shrink-0 shadow-xs">
              <Binoculars size={20} />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-gold-ink">
                Currently Exploring
              </p>
              <p className="font-display text-base sm:text-lg font-bold text-ink">
                Class {selectedClass}
              </p>
            </div>
          </div>
        </div>

        {/* Classes 1–10 Responsive Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-4 mb-5">
          {CLASS_META.map((cls) => {
            const Icon = CLASS_ICONS[cls.icon] || BookOpen;
            const isSelected = selectedClass === cls.id;
            const isEnrolled = (alsoUpdateEnrolled ? selectedClass : enrolledClass) === cls.id;

            return (
              <button
                key={cls.id}
                type="button"
                onClick={() => setSelectedClass(cls.id)}
                aria-pressed={isSelected}
                style={!isSelected ? { backgroundColor: cls.tint } : undefined}
                className={`relative h-full rounded-3xl p-3 sm:p-5 text-left transition-all cursor-pointer flex flex-col justify-between min-h-[144px] sm:min-h-[156px] ${
                  isSelected
                    ? 'bg-maroon text-white ring-3 ring-gold shadow-[0_12px_28px_rgba(122,16,50,0.3)] -translate-y-0.5'
                    : isEnrolled
                      ? 'border-2 border-sky shadow-sm hover:-translate-y-0.5'
                      : 'border border-border-warm/90 hover:border-maroon/40 hover:-translate-y-0.5 shadow-xs'
                }`}
              >
                {/* Top row: Icon & Checkmark */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span
                    style={!isSelected ? { backgroundColor: cls.iconBg, color: cls.iconColor } : undefined}
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-white/18 text-gold-bright' : ''
                    }`}
                  >
                    <Icon size={22} strokeWidth={2.2} />
                  </span>

                  {isSelected && (
                    <span className="w-6 h-6 rounded-full bg-gold-bright text-maroon-deep flex items-center justify-center shrink-0 shadow-sm">
                      <Check size={14} strokeWidth={3.2} />
                    </span>
                  )}
                </div>

                {/* Title & badges */}
                <div>
                  <p
                    className={`font-display text-lg sm:text-xl font-bold leading-tight ${
                      isSelected ? 'text-white' : 'text-ink'
                    }`}
                  >
                    {cls.label}
                  </p>
                  <p
                    className={`text-[11px] leading-snug mt-1 ${
                      isSelected ? 'text-white/80' : 'text-ink-muted'
                    }`}
                  >
                    {cls.focus}
                  </p>

                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {isEnrolled && !isSelected && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky text-white">
                        Enrolled Class
                      </span>
                    )}
                    {isSelected && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-gold-bright text-maroon-deep">
                        {isEnrolled ? 'Enrolled & Exploring' : 'Currently Exploring'}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Toggle option: Just exploring vs update enrolled */}
        <div className="neon-card p-4 bg-gold-soft/75 border-gold/55 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Info size={18} className="text-gold-ink shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-ink-secondary leading-snug">
              Exploring lets you preview courses, games, and tests for{' '}
              <strong className="text-ink">Class {selectedClass}</strong> without changing your enrolled grade.
            </p>
          </div>
          {selectedClass !== enrolledClass && (
            <label className="inline-flex items-center gap-2 shrink-0 px-3 py-2 rounded-xl bg-white border border-gold/60 text-xs font-bold text-ink cursor-pointer select-none">
              <input
                type="checkbox"
                checked={alsoUpdateEnrolled}
                onChange={(e) => setAlsoUpdateEnrolled(e.target.checked)}
                className="accent-maroon w-4 h-4 cursor-pointer"
              />
              Set as enrolled class
            </label>
          )}
        </div>

        {/* Confirm CTA */}
        <button
          type="button"
          onClick={handleConfirm}
          className="w-full py-4 px-6 rounded-full bg-maroon hover:bg-maroon-hover text-white font-display font-bold text-lg shadow-[0_10px_26px_rgba(122,16,50,0.3)] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
        >
          <Sparkles size={18} className="text-gold-bright" />
          Confirm Class {selectedClass}
          <ArrowRight size={20} />
        </button>

        {/* Quick enrolled reset button */}
        {selectedClass !== student?.enrolledClass && (
          <div className="text-center mt-3">
            <button
              type="button"
              onClick={() => {
                setEnrolledClass(student.enrolledClass);
                setSelectedClass(student.enrolledClass);
                setAlsoUpdateEnrolled(false);
              }}
              className="text-xs font-bold text-sky hover:underline cursor-pointer"
            >
              Reset back to enrolled Class {student.enrolledClass}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
