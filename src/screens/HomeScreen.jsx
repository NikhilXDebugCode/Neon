import React, { useState } from 'react';
import {
  Coins,
  Flame,
  BookOpen,
  ClipboardCheck,
  Share2,
  Download,
  Bell,
  Play,
  Gamepad2,
  FlaskConical,
  Bookmark,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Copy,
  FileText,
  Lightbulb,
} from 'lucide-react';
import AvatarCircle from '../components/AvatarCircle';
import ClassDropdown from '../components/ClassDropdown';
import Modal from '../components/Modal';
import { HOME_RESOURCES, NOTIFICATIONS } from '../data/mockData';

const EXPLORE_ICONS = {
  gamepad: Gamepad2,
  flask: FlaskConical,
  book: BookOpen,
  bookmark: Bookmark,
};

export default function HomeScreen({
  student,
  onNavigate,
  onChangeExploringClass,
  onEarnCoins,
  onMarkLessonComplete,
  showToast,
}) {
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [videoLang, setVideoLang] = useState('English');
  const [videoWatched, setVideoWatched] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState(NOTIFICATIONS);
  const [downloadsOpen, setDownloadsOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [resourceModal, setResourceModal] = useState(null);
  const [brainChoice, setBrainChoice] = useState(null);
  const [brainClaimed, setBrainClaimed] = useState(false);

  const unreadCount = notifications.filter((n) => n.unread).length;
  const lessonsPct = student.totalLessons
    ? Math.min(100, Math.round((student.lessonsCompleted / student.totalLessons) * 100))
    : 0;
  const testsPct = student.totalTests
    ? Math.min(100, Math.round((student.testsCompleted / student.totalTests) * 100))
    : 0;

  const isExploring = student.exploringClass !== student.enrolledClass;

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    showToast?.('All notifications marked as read.', 'info');
  };

  const handleCopyShare = () => {
    navigator.clipboard?.writeText('https://neon-universe-demo.example/join?ref=NIKHIL3').catch(() => {});
    showToast?.('Invite link copied (demo link).', 'success');
  };

  const handleWatchComplete = () => {
    if (!videoWatched) {
      setVideoWatched(true);
      onMarkLessonComplete?.();
      onEarnCoins?.(HOME_RESOURCES.todaysVideo.coinsReward);
      showToast?.(`Awesome! +${HOME_RESOURCES.todaysVideo.coinsReward} coins earned for watching.`, 'success');
    }
    setVideoModalOpen(false);
  };

  const handleExploreClick = (card) => {
    if (card.action === 'playground') {
      onNavigate('playground');
      return;
    }
    setResourceModal({
      title: card.title,
      tag: card.title.toUpperCase(),
      desc: card.desc,
      body:
        card.action === 'lab'
          ? 'Explore interactive number lines, area builders, and fraction pizza slices tailored for Classes 1–10. (Demo preview — launch a mini activity right from your courses.)'
          : card.action === 'comics'
            ? 'Read illustrated superhero maths comics where every NCERT chapter unfolds like an adventure! Chapter 1 comics are always free.'
            : 'Pocket-sized visual formula sheets covering tables, shapes, geometry theorems, and Vedic shortcuts for quick revision before tests.',
    });
  };

  const handleBrainAnswer = (idx) => {
    setBrainChoice(idx);
    if (idx === HOME_RESOURCES.brainByte.correctIndex && !brainClaimed) {
      setBrainClaimed(true);
      onEarnCoins?.(10);
      showToast?.('Correct Brain Byte! +10 coins added.', 'success');
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Aligned Top Header (Avatar + Class selector LEFT | Actions RIGHT) */}
      <header className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 pb-1">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            aria-label="Open profile menu"
            className="rounded-full hover:scale-105 transition-transform cursor-pointer shrink-0"
          >
            <AvatarCircle
              avatarId={student.avatarId}
              customPhoto={student.customPhoto}
              size="md"
              ring="soft"
              alt={student.name}
              className="sm:w-16 sm:h-16"
            />
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2.5 min-w-0">
            <ClassDropdown
              selectedClass={student.exploringClass}
              enrolledClass={student.enrolledClass}
              onChange={onChangeExploringClass}
              compact
              align="left"
            />
            {isExploring && (
              <button
                type="button"
                onClick={() => onChangeExploringClass(student.enrolledClass)}
                className="text-[11px] font-bold text-sky hover:underline text-left sm:text-center cursor-pointer whitespace-nowrap"
              >
                Back to Class {student.enrolledClass}
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
          <button
            type="button"
            onClick={() => onNavigate('playground')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-full bg-gold-soft border border-gold/55 text-gold-ink text-xs font-extrabold hover:brightness-95 transition cursor-pointer"
          >
            <Coins size={15} className="text-[#C88B00]" />
            <span className="tabular-nums">{student.coins}</span>
          </button>

          <button
            type="button"
            onClick={() => setShareOpen(true)}
            aria-label="Share NEON Universe"
            className="w-10 h-10 min-[360px]:w-11 min-[360px]:h-11 rounded-full bg-surface border border-border-warm text-ink-secondary hover:text-maroon hover:border-maroon/35 flex items-center justify-center shadow-xs transition-colors cursor-pointer"
          >
            <Share2 size={17} />
          </button>

          <button
            type="button"
            onClick={() => setDownloadsOpen(true)}
            aria-label="Downloads and offline resources"
            className="w-10 h-10 min-[360px]:w-11 min-[360px]:h-11 rounded-full bg-surface border border-border-warm text-ink-secondary hover:text-maroon hover:border-maroon/35 flex items-center justify-center shadow-xs transition-colors cursor-pointer"
          >
            <Download size={17} />
          </button>

          <button
            type="button"
            onClick={() => setNotifOpen(true)}
            aria-label="Notifications"
            className="relative w-10 h-10 min-[360px]:w-11 min-[360px]:h-11 rounded-full bg-surface border border-border-warm text-ink-secondary hover:text-maroon hover:border-maroon/35 flex items-center justify-center shadow-xs transition-colors cursor-pointer"
          >
            <Bell size={17} />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-danger text-white text-[9px] font-bold flex items-center justify-center border-2 border-surface">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Welcome Greeting + Hero Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-maroon via-[#8B173D] to-[#5E0A26] text-white p-5 sm:p-7 shadow-[0_14px_34px_rgba(122,16,50,0.22)]">
        <div className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-gold/20 blur-2xl" />
        <div className="pointer-events-none absolute right-10 -bottom-16 w-44 h-44 rounded-full bg-sky/20 blur-2xl" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs border border-white/20 text-gold-bright text-xs font-bold mb-3">
              <Sparkles size={13} />
              <span>
                Class {student.exploringClass} Learning Hub
                {isExploring ? ` (Exploring)` : ''}
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight">
              Welcome back, <span className="text-gold-bright">{student.name}</span>!
            </h1>
            <p className="text-sm sm:text-base text-white/85 mt-2 leading-relaxed">
              {student.hasActivity
                ? `You're on a ${student.streakDays}-day streak. Finish today's quick story lesson or test to keep growing!`
                : 'Your math adventure starts right here. Watch a free story lesson or try a starter quiz!'}
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-5">
              <button
                type="button"
                onClick={() => onNavigate('course')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gold-bright hover:bg-[#ffdc63] text-maroon-deep font-display font-bold text-sm sm:text-base shadow-[0_6px_16px_rgba(247,198,46,0.35)] transition-all cursor-pointer"
              >
                Continue Learning <ArrowRight size={17} />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('report')}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/12 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                View Report Card
              </button>
            </div>
          </div>

          {/* Right compact streak visual */}
          <div className="hidden md:flex flex-col items-center justify-center shrink-0 w-44 rounded-3xl bg-white/12 border border-white/20 backdrop-blur-sm p-4 text-center">
            <span className="w-12 h-12 rounded-2xl bg-gold-bright text-maroon-deep flex items-center justify-center mb-2 shadow-sm">
              <Flame size={26} />
            </span>
            <p className="font-display text-3xl font-bold tabular-nums leading-none">
              {student.streakDays}
            </p>
            <p className="text-xs font-semibold text-white/85 mt-1">Day Learning Streak</p>
            <p className="text-[10px] text-gold-bright mt-1.5 font-bold uppercase tracking-wider">
              Demo Data
            </p>
          </div>
        </div>
      </section>

      {/* Your Learning Journey (4 colorful achievement cards + progress bar) */}
      <section className="neon-card p-5 sm:p-6 bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-ink">
              Your Learning Journey
            </h2>
            <p className="text-xs text-ink-muted">
              Track your coins, streak, lessons, and tests at a glance (sample preview values).
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="inline-flex items-center gap-1 text-xs font-bold text-maroon hover:underline cursor-pointer"
          >
            Full Analytics <ArrowRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {[
            {
              label: 'NEON Coins',
              value: student.coins,
              sub: 'Next badge: 500',
              Icon: Coins,
              bg: 'bg-gold-soft',
              iconBg: 'bg-gold-bright text-maroon-deep',
              barColor: 'bg-[#D99B00]',
              pct: Math.min(100, Math.round((student.coins / 500) * 100)),
            },
            {
              label: 'Learning Streak',
              value: `${student.streakDays}d`,
              sub: 'Keep going daily!',
              Icon: Flame,
              bg: 'bg-[#FFF0E6]',
              iconBg: 'bg-[#E55E1C] text-white',
              barColor: 'bg-[#E55E1C]',
              pct: Math.min(100, Math.round((student.streakDays / 7) * 100)),
            },
            {
              label: 'Lessons Done',
              value: `${student.lessonsCompleted}/${student.totalLessons}`,
              sub: `${lessonsPct}% complete`,
              Icon: BookOpen,
              bg: 'bg-sky-soft',
              iconBg: 'bg-sky text-white',
              barColor: 'bg-sky',
              pct: lessonsPct,
            },
            {
              label: 'Tests Done',
              value: `${student.testsCompleted}/${student.totalTests}`,
              sub: `${testsPct}% complete`,
              Icon: ClipboardCheck,
              bg: 'bg-emerald-soft',
              iconBg: 'bg-emerald text-white',
              barColor: 'bg-emerald',
              pct: testsPct,
            },
          ].map(({ label, value, sub, Icon, bg, iconBg, barColor, pct }) => (
            <div key={label} className={`rounded-2xl p-3 sm:p-4 border border-black/5 min-w-0 ${bg}`}>
              <div className="flex items-center justify-between gap-1.5 sm:gap-2 mb-2.5 sm:mb-3">
                <span className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shadow-xs shrink-0 ${iconBg}`}>
                  <Icon size={18} />
                </span>
                <span className="font-display text-lg min-[380px]:text-2xl sm:text-[26px] font-bold text-ink tabular-nums leading-none truncate">
                  {value}
                </span>
              </div>
              <p className="text-[11.5px] sm:text-xs font-extrabold text-ink truncate">{label}</p>
              <p className="text-[10.5px] sm:text-[11px] text-ink-secondary mt-0.5 truncate">{sub}</p>
              <div className="h-1.5 rounded-full bg-white/80 overflow-hidden mt-2.5">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Main Split: Today's Video Spotlight + Brain Byte Trivia */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Today's Video Spotlight */}
        <section className="lg:col-span-7 neon-card overflow-hidden bg-surface flex flex-col">
          <div className="flex items-center justify-between gap-2 px-4 sm:px-5 pt-4 pb-3">
            <div className="inline-flex items-center gap-2 min-w-0 flex-1">
              <span className="px-2.5 py-1 rounded-full bg-gold-soft text-gold-ink text-[11px] font-extrabold shrink-0">
                ● Today’s Video
              </span>
              <span className="text-xs font-bold text-ink-secondary truncate">
                {HOME_RESOURCES.todaysVideo.title}
              </span>
            </div>
            {videoWatched && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald shrink-0">
                <CheckCircle2 size={14} /> Watched
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setVideoModalOpen(true)}
            className="relative mx-4 mb-4 rounded-2xl overflow-hidden bg-gradient-to-br from-[#1C3B6E] via-[#3A1E4D] to-[#7A1032] aspect-[16/9] sm:aspect-[2/1] flex items-center justify-center group cursor-pointer text-left"
          >
            <img
              src="/images/game-neon-runner.jpg"
              alt="Story lesson preview"
              className="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:scale-105 transition-transform duration-500"
            />
            <div className="relative z-10 flex flex-col items-center text-center px-6">
              <span className="w-16 h-16 rounded-full bg-gold-bright text-maroon-deep flex items-center justify-center shadow-[0_8px_24px_rgba(247,198,46,0.45)] group-hover:scale-110 transition-transform mb-3">
                <Play size={28} fill="currentColor" className="ml-1" />
              </span>
              <p className="font-display text-lg sm:text-2xl font-bold text-white leading-snug">
                {HOME_RESOURCES.todaysVideo.title}
              </p>
              <p className="text-xs sm:text-sm text-white/85 mt-1">
                {HOME_RESOURCES.todaysVideo.subtitle} · English & हिंदी
              </p>
            </div>
            <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/45 text-gold-bright text-[11px] font-bold backdrop-blur-xs">
              +{HOME_RESOURCES.todaysVideo.coinsReward} coins
            </span>
          </button>
        </section>

        {/* Interactive Brain Bytes Trivia */}
        <section className="lg:col-span-5 neon-card p-5 bg-surface flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-soft text-purple text-[11px] font-extrabold">
                <Lightbulb size={13} /> Brain Byte of the Day
              </span>
              <span className="text-[11px] font-bold text-gold-ink bg-gold-soft px-2 py-0.5 rounded-full">
                +10 coins
              </span>
            </div>
            <h3 className="font-display text-base sm:text-lg font-bold text-ink leading-snug">
              {HOME_RESOURCES.brainByte.question}
            </h3>

            <div className="space-y-2 mt-4">
              {HOME_RESOURCES.brainByte.options.map((opt, idx) => {
                const isChosen = brainChoice === idx;
                const isCorrect = idx === HOME_RESOURCES.brainByte.correctIndex;
                let style = 'bg-cream-soft border-border-warm text-ink hover:border-maroon/40';
                if (brainChoice !== null) {
                  if (isCorrect) style = 'bg-emerald-soft border-emerald text-emerald';
                  else if (isChosen) style = 'bg-rose-soft border-rose-danger text-rose-danger';
                  else style = 'bg-cream-soft border-border-warm text-ink-muted opacity-70';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleBrainAnswer(idx)}
                    className={`w-full px-4 py-2.5 rounded-xl border text-left text-sm font-bold transition-all cursor-pointer flex items-center justify-between ${style}`}
                  >
                    <span>{opt}</span>
                    {brainChoice !== null && isCorrect && <CheckCircle2 size={16} />}
                  </button>
                );
              })}
            </div>
          </div>

          {brainChoice !== null ? (
            <div className="mt-4 p-3 rounded-xl bg-cream border border-border-warm text-xs text-ink-secondary leading-relaxed">
              <strong className="text-maroon">
                {brainChoice === HOME_RESOURCES.brainByte.correctIndex ? 'Spot on! ' : 'Good try! '}
              </strong>
              {HOME_RESOURCES.brainByte.fact}
            </div>
          ) : (
            <p className="mt-4 text-[11px] text-ink-muted">
              Tap an answer above to check immediately and earn bonus demo coins.
            </p>
          )}
        </section>
      </div>

      {/* Explore Quick Grid */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg sm:text-xl font-bold text-ink">Explore Universe</h2>
          <button
            type="button"
            onClick={() => onNavigate('playground')}
            className="text-xs font-bold text-maroon hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            Open Playground <ArrowRight size={14} />
          </button>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {HOME_RESOURCES.exploreCards.map((card) => {
            const Icon = EXPLORE_ICONS[card.icon] || BookOpen;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleExploreClick(card)}
                className="neon-card neon-card-interactive p-4 text-left bg-surface cursor-pointer flex flex-col justify-between"
              >
                <span className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-3 ${card.bg} ${card.iconColor}`}>
                  <Icon size={22} />
                </span>
                <div>
                  <p className="font-display font-bold text-sm sm:text-base text-ink leading-tight">
                    {card.title}
                  </p>
                  <p className="text-[11px] sm:text-xs text-ink-muted mt-1">{card.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Free For You Strip */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg sm:text-xl font-bold text-ink">Free For You</h2>
          <span className="text-xs font-semibold text-ink-muted">E-books, comics & labs</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {HOME_RESOURCES.freeItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                setResourceModal({
                  title: item.title,
                  tag: item.tag,
                  desc: item.desc,
                  body: `Previewing "${item.title}" (${item.pages}). In the full app, this opens directly in the interactive reader/lab.`,
                })
              }
              className={`rounded-3xl p-5 text-left text-white bg-gradient-to-br ${item.tint} shadow-[0_8px_22px_rgba(38,14,22,0.14)] hover:-translate-y-0.5 transition-transform cursor-pointer flex flex-col justify-between min-h-[146px]`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-[10px] font-extrabold tracking-wider">
                  {item.tag}
                </span>
                <span className="text-[11px] text-white/80 font-semibold">{item.pages}</span>
              </div>
              <div className="mt-4">
                <p className="font-display text-lg font-bold leading-snug">{item.title}</p>
                <p className="text-xs text-white/85 mt-1">{item.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Video Preview Modal */}
      <Modal
        open={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
        title={HOME_RESOURCES.todaysVideo.title}
        subtitle={`Chapter: ${HOME_RESOURCES.todaysVideo.chapter} · ${HOME_RESOURCES.todaysVideo.subtitle}`}
        maxWidth="max-w-xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setVideoModalOpen(false)}
              className="px-4 py-2.5 rounded-2xl border border-border-warm bg-white text-sm font-semibold text-ink cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleWatchComplete}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-maroon text-white text-sm font-bold hover:bg-maroon-hover cursor-pointer"
            >
              <CheckCircle2 size={16} />
              {videoWatched ? 'Watched ✓' : `Mark Watched (+${HOME_RESOURCES.todaysVideo.coinsReward} coins)`}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#19335E] to-[#7A1032] aspect-video flex flex-col items-center justify-center p-6 text-center text-white">
            <Play size={44} className="text-gold-bright mb-2" />
            <p className="font-display text-lg font-bold">Simulated Video Player ({videoLang})</p>
            <p className="text-xs text-white/80 mt-1 max-w-sm">
              Frontend prototype preview — real streaming video lessons connect here in production.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-ink-muted mr-1">Audio Language:</span>
            {HOME_RESOURCES.todaysVideo.languages.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setVideoLang(l)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  videoLang === l
                    ? 'bg-maroon text-white'
                    : 'bg-cream border border-border-warm text-ink-secondary'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
          <p className="text-sm text-ink-secondary leading-relaxed">
            {HOME_RESOURCES.todaysVideo.summary}
          </p>
        </div>
      </Modal>

      {/* Notifications Modal */}
      <Modal
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        title="Notifications"
        subtitle={`${unreadCount} unread alert${unreadCount === 1 ? '' : 's'}`}
        footer={
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="px-4 py-2.5 rounded-2xl bg-maroon text-white text-sm font-bold hover:bg-maroon-hover cursor-pointer"
          >
            Mark all as read
          </button>
        }
      >
        <div className="space-y-2.5">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-3.5 rounded-2xl border ${
                n.unread
                  ? 'bg-maroon-soft/45 border-maroon/20'
                  : 'bg-cream-soft border-border-warm'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-bold text-ink">{n.title}</p>
                <span className="text-[11px] text-ink-muted shrink-0">{n.time}</span>
              </div>
              <p className="text-xs text-ink-secondary mt-1">{n.body}</p>
            </div>
          ))}
        </div>
      </Modal>

      {/* Downloads Modal */}
      <Modal
        open={downloadsOpen}
        onClose={() => setDownloadsOpen(false)}
        title="Offline Downloads"
        subtitle="Saved worksheets and formula sheets for quick revision."
      >
        <div className="space-y-2.5">
          {[
            { name: 'Brahmastra Vedic Maths e-Book', size: '6.4 MB · PDF' },
            { name: `Class ${student.enrolledClass} Formula Book`, size: '2.1 MB · PDF' },
            { name: 'Chapter 1 Comic: Furry Cat', size: '4.8 MB · Comic' },
          ].map((doc) => (
            <div
              key={doc.name}
              className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-cream-soft border border-border-warm"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-xl bg-sky-soft text-sky flex items-center justify-center shrink-0">
                  <FileText size={18} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-ink truncate">{doc.name}</p>
                  <p className="text-[11px] text-ink-muted">{doc.size}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => showToast?.(`Simulated download for "${doc.name}".`, 'success')}
                className="px-3 py-1.5 rounded-xl bg-white border border-border-warm text-xs font-bold text-maroon hover:bg-maroon-soft cursor-pointer shrink-0"
              >
                Open
              </button>
            </div>
          ))}
        </div>
      </Modal>

      {/* Share Modal */}
      <Modal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        title="Share NEON Universe"
        subtitle="Invite classmates to explore comics, games, and quizzes together."
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-gold-soft/75 border border-gold/50 text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-gold-ink">
              Demo Referral Code
            </p>
            <p className="font-display text-2xl font-bold text-maroon tracking-wider mt-1">
              NEON-{student.name.toUpperCase()}26
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyShare}
            className="w-full py-3 rounded-2xl bg-maroon text-white font-bold text-sm hover:bg-maroon-hover flex items-center justify-center gap-2 cursor-pointer"
          >
            <Copy size={16} /> Copy Invite Link
          </button>
        </div>
      </Modal>

      {/* Explore / Free Resource Modal */}
      <Modal
        open={Boolean(resourceModal)}
        onClose={() => setResourceModal(null)}
        title={resourceModal?.title}
        subtitle={resourceModal?.tag}
        maxWidth="max-w-md"
        footer={
          <button
            type="button"
            onClick={() => {
              setResourceModal(null);
              onNavigate('course');
            }}
            className="px-5 py-2.5 rounded-2xl bg-maroon text-white text-sm font-bold hover:bg-maroon-hover cursor-pointer"
          >
            Go to My Course
          </button>
        }
      >
        <p className="text-sm text-ink-secondary leading-relaxed">{resourceModal?.body}</p>
      </Modal>
    </div>
  );
}
