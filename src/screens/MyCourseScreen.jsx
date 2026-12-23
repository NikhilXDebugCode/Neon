import React, { useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  BookOpen,
  Trophy,
  Calculator,
  Sparkles,
  Lock,
  CheckCircle2,
  PlayCircle,
  FlaskConical,
  FileText,
  ShoppingBag,
  Eye,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react';
import ClassDropdown from '../components/ClassDropdown';
import NeonLogo from '../components/NeonLogo';
import Modal, { ConfirmDialog } from '../components/Modal';
import { getCoursesForClass, CLASS_META } from '../data/mockData';

const CATEGORIES = ['Academics', 'Olympiad', 'Mental & Vedic'];

const COURSE_ICONS = {
  books: BookOpen,
  trophy: Trophy,
  abacus: Calculator,
};

const HIGHLIGHT_ICONS = {
  comic: BookOpen,
  video: PlayCircle,
  quiz: CheckCircle2,
  lab: FlaskConical,
  notes: FileText,
};

export default function MyCourseScreen({
  student,
  onChangeExploringClass,
  showToast,
}) {
  const [activeCategory, setActiveCategory] = useState('Academics');
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState('super'); // 'super' | 'term' | 'regular'
  const [expandedChapterId, setExpandedChapterId] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [exitConfirmOpen, setExitConfirmOpen] = useState(false);
  const [previewChapter, setPreviewChapter] = useState(null);

  const courses = getCoursesForClass(student.exploringClass);
  const filteredCourses = courses.filter((c) => c.category === activeCategory);
  const activeCourse = courses.find((c) => c.id === selectedCourseId) || null;
  const isExploring = student.exploringClass !== student.enrolledClass;

  const getPlanDetails = (course) => {
    if (!course) return { price: 1999, label: '12 months', title: 'Super Pack' };
    if (selectedPlan === 'term') return { price: course.fromPrice, label: '3 months', title: 'Term Plan' };
    if (selectedPlan === 'regular') return { price: course.regularPrice, label: '12 months', title: 'Regular Plan' };
    return { price: course.superPrice, label: '12 months', title: `Super Pack · Class ${course.classId}` };
  };

  // --- COURSE DETAIL SUB-VIEW ---
  if (activeCourse) {
    const plan = getPlanDetails(activeCourse);
    const savings = Math.max(0, activeCourse.superOriginal - activeCourse.superPrice);

    return (
      <div className="space-y-5 max-w-4xl mx-auto">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedCourseId(null)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-surface border border-border-warm text-sm font-bold text-ink hover:text-maroon cursor-pointer"
          >
            <ArrowLeft size={17} /> Back
          </button>
          <span className="font-display text-base sm:text-lg font-bold text-ink truncate">
            {activeCourse.title}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-gold-soft text-gold-ink text-[11px] font-bold shrink-0">
            Demo View
          </span>
        </div>

        {/* Selectable Plan Cards: Super Pack / Term / Regular */}
        <section className="space-y-3">
          {/* Super Pack Highlighted Card */}
          <button
            type="button"
            onClick={() => setSelectedPlan('super')}
            className={`relative w-full text-left rounded-3xl p-4 sm:p-5 transition-colors duration-150 cursor-pointer ${
              selectedPlan === 'super'
                ? 'bg-gradient-to-br from-maroon to-[#580822] text-white ring-3 ring-gold shadow-[0_14px_30px_rgba(122,16,50,0.28)]'
                : 'bg-white border-2 border-border-warm text-ink hover:border-maroon/40 shadow-xs'
            }`}
          >
            <span className="absolute -top-2.5 right-4 sm:right-5 px-2.5 sm:px-3 py-1 rounded-full bg-gold-bright text-maroon-deep text-[10.5px] sm:text-[11px] font-extrabold shadow-xs">
              Best value
            </span>
            <div className="flex items-start justify-between gap-2.5 sm:gap-3">
              <div className="flex items-start gap-2.5 sm:gap-3.5 min-w-0">
                <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gold-bright text-maroon-deep flex items-center justify-center shrink-0">
                  <Sparkles size={20} />
                </span>
                <div className="min-w-0">
                  <p className={`font-display text-base min-[360px]:text-lg sm:text-xl font-bold leading-snug ${selectedPlan === 'super' ? 'text-white' : 'text-ink'}`}>
                    Super Pack · Class {activeCourse.classId}
                  </p>
                  <p className={`text-xs sm:text-sm mt-0.5 ${selectedPlan === 'super' ? 'text-white/85' : 'text-ink-muted'}`}>
                    Maths NCERT + Olympiad + Mental & Vedic + Olympiad tests
                  </p>
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 mt-3">
                    <span className={`font-display text-xl min-[360px]:text-2xl sm:text-3xl font-bold tabular-nums ${selectedPlan === 'super' ? 'text-white' : 'text-maroon'}`}>
                      ₹{activeCourse.superPrice.toLocaleString('en-IN')}
                    </span>
                    <span className={`text-xs line-through ${selectedPlan === 'super' ? 'text-white/60' : 'text-ink-muted'}`}>
                      Worth ₹{activeCourse.superOriginal.toLocaleString('en-IN')}
                    </span>
                    <span className={`text-xs font-semibold ${selectedPlan === 'super' ? 'text-white/80' : 'text-ink-secondary'}`}>
                      12 months
                    </span>
                  </div>
                  <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-bold ${
                    selectedPlan === 'super' ? 'bg-white/15 text-gold-bright' : 'bg-emerald-soft text-emerald'
                  }`}>
                    You save ₹{savings.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
              <span
                className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                  selectedPlan === 'super' ? 'border-gold-bright' : 'border-ink-muted/40'
                }`}
              >
                {selectedPlan === 'super' && <span className="w-3 h-3 rounded-full bg-gold-bright" />}
              </span>
            </div>
          </button>

          {/* Term & Regular Side-by-Side (stacks cleanly under 360px) */}
          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3">
            {[
              { id: 'term', name: 'Term', price: activeCourse.fromPrice, perDay: `₹${(activeCourse.fromPrice / 90).toFixed(1)}/day`, duration: '3 months' },
              { id: 'regular', name: 'Regular', price: activeCourse.regularPrice, perDay: `₹${(activeCourse.regularPrice / 365).toFixed(1)}/day`, duration: '12 months' },
            ].map((p) => {
              const active = selectedPlan === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPlan(p.id)}
                  className={`rounded-2xl p-4 text-left border transition-all cursor-pointer ${
                    active
                      ? 'bg-maroon-soft/60 border-maroon ring-2 ring-maroon/20'
                      : 'bg-surface border-border-warm hover:border-maroon/35'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display font-bold text-base text-ink">{p.name}</p>
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        active ? 'border-maroon' : 'border-ink-muted/40'
                      }`}
                    >
                      {active && <span className="w-2.5 h-2.5 rounded-full bg-maroon" />}
                    </span>
                  </div>
                  <p className="font-display text-xl sm:text-2xl font-bold text-maroon mt-1 tabular-nums">
                    ₹{p.price.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[11px] text-ink-secondary font-semibold mt-0.5">{p.perDay}</p>
                  <p className="text-[11px] text-ink-muted">{p.duration}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Illustrated Super Pack Promo Banner */}
        <section className="rounded-3xl overflow-hidden bg-gradient-to-r from-[#580822] via-maroon to-[#A5214C] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <NeonLogo size="sm" />
              <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-bold uppercase tracking-wider">
                Class {activeCourse.classId}
              </span>
            </div>
            <h2 className="font-display text-2xl font-bold text-gold-bright">
              Everything for your class in one pack
            </h2>
            <ul className="space-y-1 text-xs sm:text-sm text-white/90">
              <li>✓ NCERT, Olympiad and Vedic Maths courses</li>
              <li>✓ Comics, videos, Concept Labs and notes</li>
              <li>✓ Tests, quizzes and Playground games</li>
            </ul>
          </div>
          <div className="shrink-0 bg-white/12 border border-white/20 rounded-2xl p-4 text-center sm:w-44">
            <p className="text-[11px] font-bold text-gold-bright uppercase">Validity</p>
            <p className="font-display text-2xl font-bold mt-0.5">{plan.label}</p>
            <p className="text-[11px] text-white/80 mt-1">For {student.name} (Class {activeCourse.classId})</p>
          </div>
        </section>

        {/* Highlights */}
        <section className="neon-card p-5 bg-surface">
          <h3 className="font-display text-lg font-bold text-ink mb-3">Course Highlights</h3>
          <div className="divide-y divide-border-warm/70">
            {activeCourse.highlights.map((h) => {
              const Icon = HIGHLIGHT_ICONS[h.icon] || CheckCircle2;
              return (
                <div key={h.text} className="flex items-center gap-3 py-3">
                  <span className="w-9 h-9 rounded-xl bg-maroon-soft text-maroon flex items-center justify-center shrink-0">
                    <Icon size={18} />
                  </span>
                  <span className="text-sm font-semibold text-ink">{h.text}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Expandable Chapters List */}
        <section className="neon-card p-5 bg-surface">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="font-display text-lg font-bold text-ink">
              Chapters ({activeCourse.chapters.length})
            </h3>
            <span className="text-xs font-semibold text-ink-muted">Free chapters are marked</span>
          </div>

          <div className="space-y-2.5">
            {activeCourse.chapters.map((ch) => {
              const expanded = expandedChapterId === ch.id;
              return (
                <div
                  key={ch.id}
                  className="rounded-2xl border border-border-warm bg-cream-soft overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedChapterId(expanded ? null : ch.id)}
                    className="w-full flex items-center gap-3 p-3.5 sm:p-4 text-left cursor-pointer hover:bg-cream transition-colors"
                  >
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-display font-bold text-sm shrink-0 ${
                        ch.isFree ? 'bg-maroon text-white' : 'bg-white border border-border-warm text-ink-secondary'
                      }`}
                    >
                      {ch.number}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm sm:text-base text-ink truncate">
                        {ch.title}
                      </p>
                      <p className="text-[11px] text-ink-muted">
                        {ch.topics} topics · {ch.duration}
                      </p>
                    </div>
                    {ch.isFree ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-soft text-emerald text-[11px] font-bold shrink-0">
                        <UnlockBadge /> Free
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-cream-dark text-ink-muted text-[11px] font-bold shrink-0">
                        <Lock size={12} /> Locked
                      </span>
                    )}
                    <ChevronDown
                      size={16}
                      className={`text-ink-muted shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {expanded && (
                    <div className="px-4 pb-4 pt-1 border-t border-border-warm/70 bg-white space-y-3">
                      <div className="flex flex-wrap gap-2 pt-2">
                        {ch.items.map((item) => (
                          <span
                            key={item}
                            className="px-2.5 py-1 rounded-full bg-cream text-xs font-semibold text-ink-secondary border border-border-warm"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex-1 max-w-xs">
                          <div className="flex justify-between text-[11px] font-semibold text-ink-muted mb-1">
                            <span>Progress</span>
                            <span className="tabular-nums">{ch.progress}%</span>
                          </div>
                          <div className="h-2 rounded-full bg-cream-dark overflow-hidden">
                            <div
                              className="h-full rounded-full bg-maroon"
                              style={{ width: `${ch.progress}%` }}
                            />
                          </div>
                        </div>
                        {ch.isFree ? (
                          <button
                            type="button"
                            onClick={() => setPreviewChapter(ch)}
                            className="px-4 py-2 rounded-xl bg-emerald text-white text-xs font-bold hover:brightness-95 cursor-pointer"
                          >
                            Preview Free Lesson
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setCheckoutOpen(true)}
                            className="px-4 py-2 rounded-xl bg-maroon-soft text-maroon text-xs font-bold hover:bg-maroon hover:text-white transition-colors cursor-pointer"
                          >
                            Unlock with Plan
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom Sticky-feeling Purchase CTA */}
        <div className="neon-card p-4 bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="font-display text-2xl font-bold text-maroon tabular-nums leading-none">
              ₹{plan.price.toLocaleString('en-IN')}
            </p>
            <p className="text-xs font-semibold text-ink-muted mt-1">
              {plan.title} · {plan.label}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCheckoutOpen(true)}
            className="sm:w-auto w-full inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-maroon hover:bg-maroon-hover text-white font-display font-bold text-base shadow-[0_8px_20px_rgba(122,16,50,0.25)] transition-all cursor-pointer"
          >
            Buy now <ShoppingBag size={18} />
          </button>
        </div>

        {/* Simulated Checkout Modal (Demo Only) */}
        <Modal
          open={checkoutOpen}
          onClose={() => setExitConfirmOpen(true)}
          title="Demo Checkout Summary"
          subtitle="Frontend prototype — no real payment will be processed."
          maxWidth="max-w-md"
        >
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-cream-soft border border-border-warm">
              <p className="text-xs font-bold text-maroon uppercase tracking-wider">Selected Pack</p>
              <p className="font-display text-lg font-bold text-ink mt-1">{plan.title}</p>
              <p className="text-xs text-ink-muted">Validity: {plan.label} · Student: {student.name}</p>
              <div className="mt-3 pt-3 border-t border-border-warm flex items-center justify-between">
                <span className="text-sm font-semibold text-ink-secondary">Total Payable</span>
                <span className="font-display text-2xl font-bold text-maroon tabular-nums">
                  ₹{plan.price.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-ink-muted uppercase tracking-wider">
                Simulated Payment Options
              </p>
              {['UPI (BHIM / GPay / PhonePe)', 'Debit / Credit Card', 'Netbanking'].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setCheckoutOpen(false);
                    showToast?.(`Demo order placed using ${opt} (no charge).`, 'success');
                  }}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-2xl border border-border-warm bg-white hover:border-maroon/40 hover:bg-maroon-soft/30 text-sm font-bold text-ink cursor-pointer"
                >
                  <span>{opt}</span>
                  <ChevronRight size={16} className="text-ink-muted" />
                </button>
              ))}
            </div>

            <p className="text-[11px] text-ink-muted flex items-center justify-center gap-1.5">
              <ShieldCheck size={14} className="text-emerald" /> Safe frontend simulation only
            </p>
          </div>
        </Modal>

        {/* Exit Payment Confirmation Dialog (from recording 10-47-51!) */}
        <ConfirmDialog
          open={exitConfirmOpen}
          onClose={() => setExitConfirmOpen(false)}
          onConfirm={() => {
            setExitConfirmOpen(false);
            setCheckoutOpen(false);
          }}
          title="Are you sure you want to exit?"
          message="You will be taken back to the course details screen without placing a demo order."
          cancelLabel="Continue to payment"
          confirmLabel="Yes, exit"
          icon={<AlertTriangle size={28} />}
        />

        {/* Free Chapter Preview Modal */}
        <Modal
          open={Boolean(previewChapter)}
          onClose={() => setPreviewChapter(null)}
          title={previewChapter?.title}
          subtitle={`Chapter ${previewChapter?.number} · Free Starter Preview`}
          maxWidth="max-w-md"
        >
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-emerald-soft border border-emerald/25 text-sm text-ink-secondary">
              This chapter includes a superhero comic, concept video in English & हिंदी,
              interactive Concept Lab, and a practice quiz.
            </div>
            <p className="text-xs text-ink-muted">
              Frontend prototype note: full interactive lesson players connect here with your backend CMS.
            </p>
          </div>
        </Modal>
      </div>
    );
  }

  // --- MAIN MY COURSE LIST VIEW ---
  return (
    <div className="space-y-5">
      {/* Header Row with Class Indicator */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">My Course</h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-0.5">
            Structured Maths courses, comics, videos, and Olympiad prep for Classes 1–10.
          </p>
        </div>
        <ClassDropdown
          selectedClass={student.exploringClass}
          enrolledClass={student.enrolledClass}
          onChange={onChangeExploringClass}
          align="right"
        />
      </div>

      {/* Zero-Clipping Responsive Class Selection Grid (all 10 classes visible at once) */}
      <section
        aria-label="Select Class"
        className="neon-card p-3.5 sm:p-4 bg-surface"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <p className="text-xs font-extrabold uppercase tracking-wider text-maroon">
            Select Class
          </p>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1 text-sky">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-soft border border-sky" />
              Enrolled: {student.enrolledClass}
            </span>
            <span className="inline-flex items-center gap-1 text-maroon">
              <span className="w-2.5 h-2.5 rounded-full bg-maroon ring-1 ring-gold" />
              Viewing: {student.exploringClass}
            </span>
          </div>
        </div>
        <div className="grid grid-cols-5 sm:grid-cols-5 md:grid-cols-10 gap-1.5 sm:gap-2">
          {CLASS_META.map((cls) => {
            const active = cls.id === student.exploringClass;
            const isEnrolled = cls.id === student.enrolledClass;
            return (
              <button
                key={cls.id}
                type="button"
                onClick={() => onChangeExploringClass(cls.id)}
                aria-pressed={active}
                className={`min-h-[46px] rounded-xl px-1 py-1.5 flex flex-col items-center justify-center transition-colors cursor-pointer ${
                  active
                    ? 'bg-maroon text-white ring-2 ring-gold shadow-sm'
                    : isEnrolled
                      ? 'bg-sky-soft border border-sky text-sky hover:bg-[#dcebff]'
                      : 'bg-cream-soft border border-border-warm text-ink-secondary hover:border-maroon/40 hover:text-maroon'
                }`}
              >
                <span className={`text-[9.5px] font-bold leading-none ${active ? 'text-white/80' : 'text-ink-muted'}`}>
                  Class
                </span>
                <span className="font-display text-base font-bold leading-tight tabular-nums mt-0.5">
                  {cls.id}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Exploring vs Enrolled Banner */}
      {isExploring && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-sky-soft border border-sky-border/80">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-sky font-semibold">
            <Eye size={17} />
            <span>
              Viewing <strong>Class {student.exploringClass}</strong> · {student.name}'s enrolled class is{' '}
              <strong>{student.enrolledClass}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => onChangeExploringClass(student.enrolledClass)}
            className="px-3.5 py-1.5 rounded-full bg-sky text-white text-xs font-bold hover:brightness-95 cursor-pointer"
          >
            Class {student.enrolledClass}
          </button>
        </div>
      )}

      {/* Unclipped Category Tabs (all 3 fit cleanly side-by-side from 320px upward) */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2 w-full sm:max-w-xl p-1.5 rounded-2xl bg-surface border border-border-warm shadow-xs">
        {CATEGORIES.map((cat) => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`min-h-[44px] px-1.5 min-[380px]:px-3 sm:px-4 py-2 rounded-xl text-[11px] min-[380px]:text-xs sm:text-sm font-bold leading-tight text-center transition-colors duration-150 cursor-pointer ${
                active
                  ? 'bg-maroon text-white shadow-sm'
                  : 'text-ink-secondary hover:bg-cream hover:text-maroon'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Course Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {filteredCourses.map((course) => {
          const Icon = COURSE_ICONS[course.iconType] || BookOpen;
          return (
            <button
              key={course.id}
              type="button"
              onClick={() => {
                setSelectedCourseId(course.id);
                setSelectedPlan('super');
                setExpandedChapterId(course.chapters[0]?.id || null);
              }}
              className="neon-card neon-card-interactive p-5 bg-surface text-left cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <span className={`w-13 h-13 rounded-2xl flex items-center justify-center shrink-0 ${course.accentBg} ${course.accentText}`}>
                    <Icon size={26} />
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-cream border border-border-warm text-[11px] font-bold text-ink-secondary">
                    Class {course.classId}
                  </span>
                </div>

                <h2 className="font-display text-lg font-bold text-ink leading-snug group-hover:text-maroon transition-colors">
                  {course.title}
                </h2>
                <p className="text-xs text-ink-muted mt-1">{course.subtitle}</p>

                <div className="flex flex-wrap items-center gap-2 mt-3 text-[11px] font-semibold text-ink-secondary">
                  <span className="px-2 py-0.5 rounded-full bg-cream-soft border border-border-warm">
                    {course.chaptersCount} chapters
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-cream-soft border border-border-warm">
                    {course.topicsCount} topics
                  </span>
                </div>

                {course.progressPct > 0 && (
                  <div className="mt-4">
                    <div className="flex justify-between text-[11px] font-bold text-ink-secondary mb-1">
                      <span>Your Progress</span>
                      <span className="tabular-nums text-maroon">{course.progressPct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-cream-dark overflow-hidden">
                      <div
                        className="h-full rounded-full bg-maroon"
                        style={{ width: `${course.progressPct}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-border-warm flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-ink-muted font-medium">Starting from</p>
                  <p className="font-display text-lg font-bold text-maroon tabular-nums">
                    ₹{course.fromPrice}{' '}
                    <span className="text-xs font-sans font-semibold text-ink-muted">
                      · {course.duration}
                    </span>
                  </p>
                </div>
                <span className="w-9 h-9 rounded-full bg-maroon-soft text-maroon group-hover:bg-maroon group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                  <ChevronRight size={18} />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Super Pack Value Callout */}
      <section className="rounded-3xl p-5 sm:p-6 bg-gradient-to-r from-gold-soft via-[#FFEFA8] to-gold-soft border border-gold/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <span className="w-12 h-12 rounded-2xl bg-maroon text-gold-bright flex items-center justify-center shrink-0">
            <Sparkles size={24} />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold text-ink">
              Save over 50% with Super Pack · Class {student.exploringClass}
            </h3>
            <p className="text-xs sm:text-sm text-ink-secondary mt-0.5">
              Unlock Academics + Olympiad + Mental & Vedic Maths together in one annual pass.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setSelectedCourseId(courses[0].id);
            setSelectedPlan('super');
          }}
          className="px-5 py-3 rounded-2xl bg-maroon hover:bg-maroon-hover text-white font-display font-bold text-sm shrink-0 cursor-pointer"
        >
          View Super Pack
        </button>
      </section>
    </div>
  );
}

function UnlockBadge() {
  return <CheckCircle2 size={12} />;
}
