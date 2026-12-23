import React, { useState, useEffect } from 'react';
import {
  Timer,
  Play,
  Lock,
  CheckCircle2,
  Clock,
  HelpCircle,
  Eye,
  Coins,
  ArrowRight,
  SkipForward,
  Trophy,
  RotateCcw,
  BookOpen,
} from 'lucide-react';
import ClassDropdown from '../components/ClassDropdown';
import Modal from '../components/Modal';
import { TESTS_BY_CLASS, QUIZ_QUESTIONS } from '../data/mockData';

const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'available', label: 'Available' },
  { id: 'completed', label: 'Completed' },
  { id: 'upcoming', label: 'Upcoming / Locked' },
];

const GUIDE_STEPS = [
  { num: 1, title: 'Choose your class', desc: 'Use the Select Class dropdown for Classes 1–10.' },
  { num: 2, title: 'Open an available test', desc: 'Free starter tests open anytime with instant results.' },
  { num: 3, title: 'Read instructions', desc: 'Check question count, timer, and coin rewards.' },
  { num: 4, title: 'Start & answer', desc: 'Pick an option, revisit, or skip tricky questions.' },
  { num: 5, title: 'Submit anytime', desc: 'Review your accuracy before finalizing.' },
  { num: 6, title: 'View results', desc: 'Instant right/wrong breakdown + Report Card update.' },
];

export default function TestScreen({
  student,
  onChangeExploringClass,
  onCompleteQuiz,
  onNavigate,
  showToast,
}) {
  const [filter, setFilter] = useState('all');
  const [guideOpen, setGuideOpen] = useState(false);
  const [introTest, setIntroTest] = useState(null);
  const [runnerTest, setRunnerTest] = useState(null);
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [submittedResult, setSubmittedResult] = useState(null);

  const classTests = TESTS_BY_CLASS[student.exploringClass] || [];
  const filteredTests = classTests.filter((t) => {
    if (filter === 'all') return true;
    if (filter === 'upcoming') return t.status === 'upcoming' || t.status === 'locked';
    return t.status === filter;
  });

  const isExploring = student.exploringClass !== student.enrolledClass;

  const activeQuestions = runnerTest
    ? QUIZ_QUESTIONS[runnerTest.quizKey] || QUIZ_QUESTIONS.general
    : [];

  useEffect(() => {
    if (!runnerTest || submittedResult) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [runnerTest, submittedResult]);

  const startTest = (test) => {
    setIntroTest(null);
    setRunnerTest(test);
    setQIndex(0);
    setAnswers({});
    setSecondsLeft(test.durationMins * 60);
    setSubmittedResult(null);
  };

  const handleSubmitTest = () => {
    let right = 0;
    let wrong = 0;
    let skipped = 0;
    activeQuestions.forEach((q, idx) => {
      if (answers[idx] === undefined) skipped += 1;
      else if (answers[idx] === q.correctIndex) right += 1;
      else wrong += 1;
    });
    const accuracy = Math.round((right / Math.max(1, activeQuestions.length)) * 100);
    const coins = Math.max(10, Math.round((right / Math.max(1, activeQuestions.length)) * (runnerTest?.coinsReward || 40)));
    const result = { right, wrong, skipped, total: activeQuestions.length, accuracy, coins };
    setSubmittedResult(result);
    onCompleteQuiz?.({ title: runnerTest.title, ...result });
    showToast?.(`Test submitted! ${accuracy}% accuracy · +${coins} coins earned.`, 'success');
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">Test & Assessment</h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-0.5">
            Test series for your class. The first test of every series is free.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-full bg-surface border border-border-warm text-xs sm:text-sm font-bold text-maroon hover:bg-maroon-soft transition-colors cursor-pointer"
          >
            <HelpCircle size={16} /> How to take a test
          </button>
          <ClassDropdown
            selectedClass={student.exploringClass}
            enrolledClass={student.enrolledClass}
            onChange={onChangeExploringClass}
          />
        </div>
      </div>

      {/* Exploring Banner */}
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

      {/* How to take a test quick collapsible banner */}
      <section className="neon-card p-4 sm:p-5 bg-gold-soft/55 border-gold/55 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-xl bg-gold-bright text-maroon-deep flex items-center justify-center shrink-0">
            <BookOpen size={20} />
          </span>
          <div>
            <p className="font-display font-bold text-base text-ink">First time taking a test?</p>
            <p className="text-xs text-ink-secondary">
              Choose class → Open a test → Read instructions → Answer or skip → Submit → View instant Report Card insights.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setGuideOpen(true)}
          className="px-4 py-2 rounded-xl bg-white border border-gold/70 text-xs font-bold text-maroon hover:bg-cream cursor-pointer shrink-0"
        >
          Read Step-by-Step Guide
        </button>
      </section>

      {/* Status Filter Pills (only when tests exist) */}
      {classTests.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar touch-pan-xy pb-1">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
                filter === f.id
                  ? 'bg-maroon text-white shadow-sm'
                  : 'bg-surface border border-border-warm text-ink-secondary hover:border-maroon/40'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}

      {/* Empty State OR Test Cards */}
      {classTests.length === 0 ? (
        <section className="neon-card p-8 sm:p-12 bg-surface text-center flex flex-col items-center">
          <div className="w-20 h-20 rounded-3xl bg-cream border border-border-warm flex items-center justify-center mb-4 text-maroon shadow-xs">
            <Timer size={40} strokeWidth={1.9} />
          </div>
          <h2 className="font-display text-2xl font-bold text-ink">
            No tests available for this class yet
          </h2>
          <p className="text-sm text-ink-secondary max-w-md mt-2 leading-relaxed">
            Test series for <strong>Class {student.exploringClass}</strong> haven't been published yet.
            We'll notify you as soon as tests open — no release date is confirmed yet.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
            <button
              type="button"
              onClick={() => onChangeExploringClass(3)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-maroon text-white text-sm font-bold hover:bg-maroon-hover cursor-pointer"
            >
              Try Sample Class 3 Tests <ArrowRight size={16} />
            </button>
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="px-5 py-3 rounded-2xl border border-border-warm bg-white text-sm font-bold text-ink hover:bg-cream cursor-pointer"
            >
              How to take a test
            </button>
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTests.map((t) => {
            const badge =
              t.status === 'available'
                ? { text: t.isFree ? 'Free · Available' : 'Available', cls: 'bg-emerald-soft text-emerald' }
                : t.status === 'completed'
                  ? { text: `Completed · ${t.bestScore}%`, cls: 'bg-sky-soft text-sky' }
                  : t.status === 'upcoming'
                    ? { text: 'Upcoming (TBA)', cls: 'bg-gold-soft text-gold-ink' }
                    : { text: 'Locked · Plan', cls: 'bg-cream-dark text-ink-muted' };

            return (
              <div key={t.id} className="neon-card p-5 bg-surface flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${badge.cls}`}>
                      {t.status === 'completed' && <CheckCircle2 size={12} />}
                      {t.status === 'locked' && <Lock size={12} />}
                      {t.status === 'upcoming' && <Clock size={12} />}
                      {badge.text}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-gold-ink bg-gold-soft px-2.5 py-0.5 rounded-full">
                      <Coins size={12} className="text-[#C88B00]" /> +{t.coinsReward}
                    </span>
                  </div>

                  <p className="text-[11px] font-bold uppercase tracking-wider text-maroon">
                    {t.series}
                  </p>
                  <h3 className="font-display text-lg font-bold text-ink mt-1 leading-snug">
                    {t.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-3 mt-3 text-xs font-semibold text-ink-secondary">
                    <span className="inline-flex items-center gap-1">
                      <Timer size={14} className="text-ink-muted" /> {t.durationMins} mins
                    </span>
                    <span>•</span>
                    <span>{t.questionsCount} questions</span>
                    <span>•</span>
                    <span>{t.difficulty}</span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-border-warm flex items-center justify-between gap-2">
                  <span className="text-[11px] text-ink-muted">
                    {t.status === 'completed'
                      ? `Last attempt: ${t.lastDate}`
                      : t.status === 'upcoming'
                        ? 'Release date not confirmed yet'
                        : t.status === 'locked'
                          ? 'Requires Super Pack'
                          : 'Ready to start now'}
                  </span>

                  {t.status === 'available' || t.status === 'completed' ? (
                    <button
                      type="button"
                      onClick={() => setIntroTest(t)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-maroon hover:bg-maroon-hover text-white text-xs sm:text-sm font-bold cursor-pointer shrink-0"
                    >
                      <Play size={14} fill="currentColor" />
                      {t.status === 'completed' ? 'Retake' : 'Start Test'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        t.status === 'locked'
                          ? onNavigate('course')
                          : showToast?.('No release date announced yet. We saved a local reminder!', 'info')
                      }
                      className="px-4 py-2 rounded-xl bg-cream border border-border-warm text-xs font-bold text-ink-secondary hover:text-maroon cursor-pointer shrink-0"
                    >
                      {t.status === 'locked' ? 'View Course' : 'Notify Me'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* How to Take a Test Guide Modal */}
      <Modal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        title="How to Take a Test"
        subtitle="A quick 6-step guide for students and parents."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {GUIDE_STEPS.map((st) => (
            <div key={st.num} className="p-3.5 rounded-2xl bg-cream-soft border border-border-warm flex gap-3">
              <span className="w-8 h-8 rounded-xl bg-maroon text-gold-bright font-display font-bold text-sm flex items-center justify-center shrink-0">
                {st.num}
              </span>
              <div>
                <p className="text-sm font-bold text-ink">{st.title}</p>
                <p className="text-xs text-ink-muted mt-0.5 leading-snug">{st.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Modal>

      {/* Pre-test Instructions Modal */}
      <Modal
        open={Boolean(introTest)}
        onClose={() => setIntroTest(null)}
        title={introTest?.title}
        subtitle={`${introTest?.series} · Class ${student.exploringClass}`}
        maxWidth="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setIntroTest(null)}
              className="px-4 py-2.5 rounded-2xl border border-border-warm bg-white text-sm font-semibold text-ink cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => startTest(introTest)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-maroon text-white text-sm font-bold hover:bg-maroon-hover cursor-pointer"
            >
              <Play size={15} fill="currentColor" /> Begin Now
            </button>
          </>
        }
      >
        <ul className="space-y-2.5 text-sm text-ink-secondary">
          <li>• Total Questions: <strong className="text-ink">{introTest?.questionsCount}</strong></li>
          <li>• Timer: <strong className="text-ink">{introTest?.durationMins} minutes</strong></li>
          <li>• Reward: <strong className="text-gold-ink">Up to +{introTest?.coinsReward} NEON coins</strong></li>
          <li>• You can skip any question and submit anytime.</li>
          <li className="text-xs text-ink-muted pt-1">
            Prototype note: submitting updates your live demo coins & test count!
          </li>
        </ul>
      </Modal>

      {/* Interactive Test Runner Modal */}
      <Modal
        open={Boolean(runnerTest)}
        onClose={() => setRunnerTest(null)}
        title={submittedResult ? 'Test Summary' : runnerTest?.title}
        subtitle={
          submittedResult
            ? 'Instant result breakdown (demo run)'
            : `Question ${qIndex + 1} of ${activeQuestions.length} · Time left: ${formatTime(secondsLeft)}`
        }
        maxWidth="max-w-xl"
      >
        {!submittedResult ? (
          <div className="space-y-5">
            {/* Progress & Palette */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                {activeQuestions.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setQIndex(idx)}
                    className={`w-8 h-8 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      idx === qIndex
                        ? 'bg-maroon text-white ring-2 ring-gold'
                        : answers[idx] !== undefined
                          ? 'bg-emerald-soft text-emerald border border-emerald/30'
                          : 'bg-cream border border-border-warm text-ink-muted'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gold-soft text-gold-ink text-xs font-extrabold tabular-nums">
                <Timer size={13} /> {formatTime(secondsLeft)}
              </span>
            </div>

            {/* Active Question */}
            {activeQuestions[qIndex] && (
              <div className="space-y-3">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-sky-soft text-sky text-[11px] font-bold">
                  {activeQuestions[qIndex].topic}
                </span>
                <p className="font-display text-lg font-bold text-ink leading-snug">
                  {activeQuestions[qIndex].prompt}
                </p>

                <div className="grid grid-cols-1 gap-2.5 pt-1">
                  {activeQuestions[qIndex].options.map((opt, oIdx) => {
                    const chosen = answers[qIndex] === oIdx;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [qIndex]: oIdx }))}
                        className={`w-full px-4 py-3 rounded-2xl border text-left text-sm font-bold transition-all cursor-pointer flex items-center gap-3 ${
                          chosen
                            ? 'bg-maroon text-white border-maroon shadow-sm'
                            : 'bg-cream-soft border-border-warm text-ink hover:border-maroon/40'
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-lg text-xs flex items-center justify-center font-extrabold ${
                            chosen ? 'bg-gold-bright text-maroon-deep' : 'bg-white border border-border-warm text-ink-secondary'
                          }`}
                        >
                          {String.fromCharCode(65 + oIdx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border-warm">
              <button
                type="button"
                disabled={qIndex === 0}
                onClick={() => setQIndex((i) => Math.max(0, i - 1))}
                className="px-4 py-2.5 rounded-xl border border-border-warm text-xs font-bold text-ink disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <div className="flex items-center gap-2">
                {qIndex < activeQuestions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setQIndex((i) => Math.min(activeQuestions.length - 1, i + 1))}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky text-white text-xs font-bold cursor-pointer"
                  >
                    {answers[qIndex] === undefined ? 'Skip' : 'Next'} <SkipForward size={14} />
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={handleSubmitTest}
                  className="px-5 py-2.5 rounded-xl bg-maroon hover:bg-maroon-hover text-white text-xs font-bold cursor-pointer"
                >
                  Submit Test
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center space-y-5 py-2">
            <div className="mx-auto w-16 h-16 rounded-3xl bg-gold-bright text-maroon-deep flex items-center justify-center shadow-md">
              <Trophy size={34} />
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-ink tabular-nums">
                {submittedResult.accuracy}% Accuracy
              </p>
              <p className="text-sm text-ink-secondary mt-1">
                You earned <strong className="text-gold-ink">+{submittedResult.coins} NEON coins</strong>!
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-2xl bg-emerald-soft text-emerald">
                <p className="font-display text-2xl font-bold tabular-nums">{submittedResult.right}</p>
                <p className="text-[11px] font-bold">Right</p>
              </div>
              <div className="p-3 rounded-2xl bg-rose-soft text-rose-danger">
                <p className="font-display text-2xl font-bold tabular-nums">{submittedResult.wrong}</p>
                <p className="text-[11px] font-bold">Wrong</p>
              </div>
              <div className="p-3 rounded-2xl bg-cream text-ink-secondary border border-border-warm">
                <p className="font-display text-2xl font-bold tabular-nums">{submittedResult.skipped}</p>
                <p className="text-[11px] font-bold">Skipped</p>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => startTest(runnerTest)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-border-warm bg-white text-xs font-bold text-ink cursor-pointer"
              >
                <RotateCcw size={14} /> Try Again
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunnerTest(null);
                  onNavigate('report');
                }}
                className="px-5 py-2.5 rounded-xl bg-maroon text-white text-xs font-bold hover:bg-maroon-hover cursor-pointer"
              >
                Open Report Card
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
