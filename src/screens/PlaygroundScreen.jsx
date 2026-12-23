import React, { useState } from 'react';
import {
  Coins,
  Gamepad2,
  Hourglass,
  Bell,
  BellRing,
  Sparkles,
  Rocket,
  Trophy,
  Eye,
  Zap,
  RotateCcw,
} from 'lucide-react';
import ClassDropdown from '../components/ClassDropdown';
import Modal from '../components/Modal';
import { PLAYGROUND_GAMES, CLASS_META } from '../data/mockData';

const CATEGORY_FILTERS = [
  { id: 'all', label: 'All Games' },
  { id: 'playable', label: 'Play Now' },
  { id: 'coming_soon', label: 'Coming Soon' },
];

function makeRunnerProblem(classId, round) {
  const max = Math.min(20, 6 + classId * 2);
  const a = ((round * 7 + classId * 3) % max) + 2;
  const b = ((round * 5 + 3) % Math.max(4, Math.floor(max / 2))) + 2;
  const isMult = classId >= 3 && round % 2 === 1;
  const correct = isMult ? a * b : a + b;
  const expr = isMult ? `${a} × ${b}` : `${a} + ${b}`;
  const set = new Set([correct, correct + 2, Math.max(1, correct - 3), correct + (isMult ? a : 5)]);
  const options = Array.from(set).slice(0, 4).sort((x, y) => x - y);
  return { expr, correct, options };
}

export default function PlaygroundScreen({
  student,
  onChangeExploringClass,
  onEarnCoins,
  showToast,
}) {
  const [catFilter, setCatFilter] = useState('all');
  const [notifiedIds, setNotifiedIds] = useState({});
  const [runnerOpen, setRunnerOpen] = useState(false);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(1450);
  const [lives, setLives] = useState(3);
  const [feedback, setFeedback] = useState(null);
  const [gameOver, setGameOver] = useState(false);

  const isExploring = student.exploringClass !== student.enrolledClass;

  const visibleGames = PLAYGROUND_GAMES.filter((g) => {
    const classMatch = student.exploringClass >= g.minClass && student.exploringClass <= g.maxClass;
    const catMatch = catFilter === 'all' || g.status === catFilter;
    return classMatch && catMatch;
  });

  const handleNotify = (game) => {
    setNotifiedIds((prev) => {
      const next = !prev[game.id];
      showToast?.(
        next ? `Reminder saved for ${game.title} (local preview).` : `Reminder removed for ${game.title}.`,
        'info'
      );
      return { ...prev, [game.id]: next };
    });
  };

  const launchRunner = () => {
    setRound(0);
    setScore(0);
    setLives(3);
    setFeedback(null);
    setGameOver(false);
    setRunnerOpen(true);
  };

  const problem = makeRunnerProblem(student.exploringClass, round);

  const handleAnswerRunner = (val) => {
    if (gameOver || feedback) return;
    if (val === problem.correct) {
      const nextScore = score + 100 + student.exploringClass * 10;
      setScore(nextScore);
      setFeedback('right');
      setTimeout(() => {
        setFeedback(null);
        if (round + 1 >= 5) {
          setGameOver(true);
          const earned = 35;
          onEarnCoins?.(earned);
          if (nextScore > bestScore) setBestScore(nextScore);
          showToast?.(`Mission complete! +${earned} NEON coins earned.`, 'success');
        } else {
          setRound((r) => r + 1);
        }
      }, 450);
    } else {
      const nextLives = lives - 1;
      setLives(nextLives);
      setFeedback('wrong');
      setTimeout(() => {
        setFeedback(null);
        if (nextLives <= 0) {
          setGameOver(true);
          if (score > 0) {
            onEarnCoins?.(10);
            showToast?.('Nice try! +10 participation coins earned.', 'info');
          }
        } else {
          setRound((r) => r + 1);
        }
      }, 500);
    }
  };

  return (
    <div className="space-y-5">
      {/* Playful Playground Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-soft border border-gold/50 text-gold-ink text-[11px] font-extrabold mb-2">
            <Sparkles size={13} /> MATH PLAYGROUND
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-maroon leading-tight">
            Play, Learn & Earn Coins!
          </h1>
          <p className="text-xs sm:text-sm text-ink-secondary mt-1">
            Play and learn maths rules! Games adapt automatically to your selected class.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gold-soft border border-gold/65 shadow-xs">
            <span className="w-6 h-6 rounded-full bg-gold-bright text-maroon-deep flex items-center justify-center">
              <Coins size={14} />
            </span>
            <span className="font-display text-base font-bold text-ink tabular-nums">
              {student.coins} <span className="text-xs font-sans font-bold text-gold-ink">coins</span>
            </span>
          </div>
          <ClassDropdown
            selectedClass={student.exploringClass}
            enrolledClass={student.enrolledClass}
            onChange={onChangeExploringClass}
          />
        </div>
      </div>

      {/* Exploring vs Enrolled Notice */}
      {isExploring && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-sky-soft border border-sky-border/80">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-sky font-semibold">
            <Eye size={17} />
            <span>
              Viewing <strong>Class {student.exploringClass}</strong> · {student.name}'s class is{' '}
              <strong>{student.enrolledClass}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => onChangeExploringClass(student.enrolledClass)}
            className="px-3.5 py-1.5 rounded-full bg-sky text-white text-xs font-bold cursor-pointer"
          >
            Class {student.enrolledClass}
          </button>
        </div>
      )}

      {/* Horizontal Class Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar touch-pan-xy pb-1">
        {CLASS_META.map((cls) => {
          const active = cls.id === student.exploringClass;
          const isEnrolled = cls.id === student.enrolledClass;
          return (
            <button
              key={cls.id}
              type="button"
              onClick={() => onChangeExploringClass(cls.id)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                active
                  ? 'bg-maroon text-white ring-2 ring-gold ring-offset-2 ring-offset-cream shadow-sm'
                  : isEnrolled
                    ? 'bg-sky-soft border border-sky-border text-sky hover:bg-[#dcebff]'
                    : 'bg-surface border border-border-warm text-ink-secondary hover:border-maroon/40'
              }`}
            >
              <span>Class {cls.id}</span>
              {isEnrolled && !active && (
                <span className="w-1.5 h-1.5 rounded-full bg-sky" />
              )}
            </button>
          );
        })}
      </div>

      {/* Category Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2">
          {CATEGORY_FILTERS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCatFilter(c.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                catFilter === c.id
                  ? 'bg-maroon-soft text-maroon border border-maroon/25'
                  : 'bg-surface text-ink-muted border border-border-warm hover:text-ink'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <span className="text-xs font-semibold text-ink-muted">
          Showing {visibleGames.length} game{visibleGames.length === 1 ? '' : 's'} for Class {student.exploringClass}
        </span>
      </div>

      {/* Colorful Illustrated Playground Game Cards Grid */}
      {visibleGames.length === 0 ? (
        <div className="neon-card p-8 text-center bg-surface">
          <Gamepad2 size={36} className="mx-auto text-ink-muted mb-2" />
          <p className="font-display font-bold text-lg text-ink">No games match this filter</p>
          <button
            type="button"
            onClick={() => setCatFilter('all')}
            className="mt-3 px-4 py-2 rounded-xl bg-maroon text-white text-xs font-bold cursor-pointer"
          >
            Show All Games
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visibleGames.map((game) => {
            const isPlayable = game.status === 'playable';
            const isNotified = Boolean(notifiedIds[game.id]);

            return (
              <article
                key={game.id}
                className={`rounded-3xl overflow-hidden bg-gradient-to-br ${game.cardGradient} text-white shadow-[0_12px_28px_rgba(38,14,22,0.16)] flex flex-col transition-transform duration-200 hover:-translate-y-1`}
              >
                {/* Large Illustrated Artwork Header */}
                <div className="relative aspect-[16/9] overflow-hidden bg-black/20">
                  <img
                    src={game.image}
                    alt={game.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />

                  {/* Badges (flex layout prevents overlap on 320px phones) */}
                  <div className="absolute top-2.5 sm:top-3 inset-x-2.5 sm:inset-x-3 flex flex-wrap items-start justify-between gap-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2.5 sm:px-3 py-1 rounded-full bg-black/45 backdrop-blur-xs border border-white/25 text-white text-[10px] sm:text-[11px] font-extrabold">
                        {game.category}
                      </span>
                      <span className="px-2 sm:px-2.5 py-1 rounded-full bg-white/90 text-ink text-[10px] sm:text-[11px] font-extrabold">
                        {game.playersCount}
                      </span>
                    </div>

                    {isPlayable ? (
                      <span className="px-2.5 sm:px-3 py-1 rounded-full bg-gold-bright text-maroon-deep text-[10px] sm:text-[11px] font-extrabold shadow-sm inline-flex items-center gap-1 shrink-0">
                        <Zap size={12} fill="currentColor" /> Playable
                      </span>
                    ) : (
                      <span className="px-2.5 sm:px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-white text-[10px] sm:text-[11px] font-extrabold inline-flex items-center gap-1 border border-white/25 shrink-0">
                        <Hourglass size={12} /> Coming Soon
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Copy & CTA */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                      <h2 className="font-display text-lg min-[360px]:text-xl sm:text-2xl font-bold leading-tight">
                        {game.title}
                      </h2>
                      <span className="text-[11px] font-bold text-white/80 shrink-0">
                        {game.skillTag}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-white/85 mt-1.5 leading-relaxed">
                      {game.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {isPlayable ? (
                      <button
                        type="button"
                        onClick={launchRunner}
                        className="flex-1 py-3 px-5 rounded-2xl bg-gold-bright hover:bg-[#ffdc63] text-maroon-deep font-display font-bold text-base shadow-[0_6px_16px_rgba(247,198,46,0.35)] flex items-center justify-center gap-2 transition-all cursor-pointer"
                      >
                        <Rocket size={18} /> Play Now!
                      </button>
                    ) : (
                      <>
                        <div className="flex-1 py-3 px-4 rounded-2xl bg-white/15 border border-white/20 text-white/90 font-display font-semibold text-sm flex items-center justify-center gap-2">
                          <Hourglass size={16} /> Coming soon
                        </div>
                        <button
                          type="button"
                          onClick={() => handleNotify(game)}
                          className={`py-3 px-4 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                            isNotified
                              ? 'bg-gold-bright text-maroon-deep'
                              : 'bg-white text-ink hover:bg-cream'
                          }`}
                        >
                          {isNotified ? <BellRing size={15} /> : <Bell size={15} />}
                          {isNotified ? 'Saved' : 'Notify Me'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Coin Milestones & High Score Strip */}
      <section className="neon-card p-5 bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="w-12 h-12 rounded-2xl bg-sky-soft text-sky flex items-center justify-center shrink-0">
            <Trophy size={24} />
          </span>
          <div>
            <p className="font-display font-bold text-lg text-ink">
              Neon Runner Best Score: <span className="text-maroon tabular-nums">{bestScore.toLocaleString()}</span> pts
            </p>
            <p className="text-xs text-ink-muted">
              Only real NEON Universe games are listed. Neon Runner includes a playable demo sprint above!
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={launchRunner}
          className="px-5 py-2.5 rounded-2xl bg-maroon hover:bg-maroon-hover text-white text-xs sm:text-sm font-bold cursor-pointer shrink-0"
        >
          Launch Quick Sprint
        </button>
      </section>

      {/* Playable Mini-Game Modal: Neon Runner Math Sprint */}
      <Modal
        open={runnerOpen}
        onClose={() => setRunnerOpen(false)}
        title="Neon Runner · Math Sprint"
        subtitle={`Class ${student.exploringClass} adaptive speed round (playable demo)`}
        maxWidth="max-w-lg"
      >
        {!gameOver ? (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
              <span className="px-3 py-1.5 rounded-full bg-sky-soft text-sky tabular-nums">
                Gate {round + 1} / 5
              </span>
              <span className="px-3 py-1.5 rounded-full bg-gold-soft text-gold-ink tabular-nums">
                Score: {score}
              </span>
              <span className="px-3 py-1.5 rounded-full bg-rose-soft text-rose-danger">
                {'❤️'.repeat(Math.max(0, lives))}
              </span>
            </div>

            <div className={`relative rounded-3xl p-8 text-center text-white bg-gradient-to-br from-[#1D4F91] to-[#122D59] overflow-hidden transition-all ${
              feedback === 'right' ? 'ring-4 ring-emerald' : feedback === 'wrong' ? 'ring-4 ring-rose-danger' : ''
            }`}>
              <p className="text-xs font-bold uppercase tracking-widest text-gold-bright mb-2">
                Choose the right gate to boost!
              </p>
              <p className="font-display text-4xl sm:text-5xl font-bold tracking-wide">
                {problem.expr} = ?
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {problem.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleAnswerRunner(opt)}
                  className="py-4 rounded-2xl bg-cream-soft border-2 border-border-warm hover:border-maroon hover:bg-maroon hover:text-white font-display text-2xl font-bold text-ink transition-all cursor-pointer tabular-nums"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center space-y-4 py-3">
            <div className="mx-auto w-16 h-16 rounded-3xl bg-gold-bright text-maroon-deep flex items-center justify-center shadow-md">
              <Rocket size={32} />
            </div>
            <h3 className="font-display text-2xl font-bold text-ink">
              {lives > 0 ? 'Stellar Run! 🎉' : 'Run Complete!'}
            </h3>
            <p className="text-sm text-ink-secondary">
              Final Score: <strong className="text-maroon tabular-nums">{score}</strong> pts · Coins awarded to {student.name}!
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={launchRunner}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-maroon text-white text-sm font-bold hover:bg-maroon-hover cursor-pointer"
              >
                <RotateCcw size={15} /> Play Again
              </button>
              <button
                type="button"
                onClick={() => setRunnerOpen(false)}
                className="px-5 py-2.5 rounded-2xl border border-border-warm bg-white text-sm font-bold text-ink cursor-pointer"
              >
                Back to Playground
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
