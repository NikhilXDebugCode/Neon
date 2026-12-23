import React, { useState } from 'react';
import {
  User,
  BarChart3,
  Bookmark,
  Award,
  Gift,
  Share2,
  ShieldCheck,
  Package,
  Receipt,
  HelpCircle,
  Settings,
  LogOut,
  ChevronRight,
  GraduationCap,
  Coins,
  Flame,
  Copy,
  Check,
  ChevronDown,
  Trash2,
  RotateCcw,
} from 'lucide-react';
import AvatarCircle from '../components/AvatarCircle';
import Modal from '../components/Modal';
import {
  SAVED_QUESTIONS,
  CERTIFICATES,
  ORDERS_HISTORY,
  FAQS,
} from '../data/mockData';

export default function ProfileMenuScreen({
  students,
  activeStudent,
  onSwitchStudent,
  onNavigate,
  onLogoutClick,
  onResetDemo,
  showToast,
}) {
  const [activeModal, setActiveModal] = useState(null); // 'saved' | 'certs' | 'refer' | 'share' | 'validity' | 'orders' | 'help' | 'settings'
  const [savedItems, setSavedItems] = useState(SAVED_QUESTIONS);
  const [openFaq, setOpenFaq] = useState(0);
  const [settings, setSettings] = useState({
    language: 'English',
    notifications: true,
    soundEffects: true,
    parentPinLock: false,
  });

  const studentItems = [
    { id: 'my-profile', label: 'My Profile', desc: 'Avatar, photo upload & name', Icon: User, tint: 'bg-maroon-soft text-maroon', action: () => onNavigate('avatar-edit') },
    { id: 'report-card', label: 'Report Card', desc: 'Charts, accuracy & chapter progress', Icon: BarChart3, tint: 'bg-sky-soft text-sky', action: () => onNavigate('report') },
    { id: 'saved', label: 'Saved Questions', desc: `${savedItems.length} bookmarked questions`, Icon: Bookmark, tint: 'bg-gold-soft text-gold-ink', action: () => setActiveModal('saved') },
    { id: 'certs', label: 'Certificates', desc: `${CERTIFICATES.length} unlocked badges`, Icon: Award, tint: 'bg-purple-soft text-purple', action: () => setActiveModal('certs') },
    { id: 'refer', label: 'Refer a Friend', desc: 'Share your referral code', Icon: Gift, tint: 'bg-emerald-soft text-emerald', action: () => setActiveModal('refer') },
    { id: 'share', label: 'Share App', desc: 'Invite parents & classmates', Icon: Share2, tint: 'bg-[#FFF0E6] text-[#C2591C]', action: () => setActiveModal('share') },
  ];

  const parentItems = [
    { id: 'validity', label: 'Courses & Validity', desc: activeStudent.planName, Icon: ShieldCheck, tint: 'bg-emerald-soft text-emerald', action: () => setActiveModal('validity') },
    { id: 'package', label: 'Class Package', desc: `Browse plans for Class ${activeStudent.enrolledClass}`, Icon: Package, tint: 'bg-gold-soft text-gold-ink', action: () => onNavigate('course') },
    { id: 'orders', label: 'Orders', desc: `${ORDERS_HISTORY.length} demo order records`, Icon: Receipt, tint: 'bg-sky-soft text-sky', action: () => setActiveModal('orders') },
    { id: 'help', label: 'Help & Support', desc: 'FAQs, test guide & contact', Icon: HelpCircle, tint: 'bg-purple-soft text-purple', action: () => setActiveModal('help') },
    { id: 'settings', label: 'Settings', desc: 'Language, sound & parent controls', Icon: Settings, tint: 'bg-maroon-soft text-maroon', action: () => setActiveModal('settings') },
  ];

  const copyCode = (text, msg) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    showToast?.(msg, 'success');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Title */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
            Profile & Account
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-0.5">
            Student learning tools and parent account controls, clearly organized.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('class-select')}
          className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-surface border border-border-warm text-xs font-bold text-maroon hover:bg-maroon-soft transition-colors cursor-pointer"
        >
          <GraduationCap size={16} /> Switch Class
        </button>
      </div>

      {/* Large Student Profile Hero Card */}
      <section className="neon-card p-5 sm:p-6 bg-surface">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <AvatarCircle
            avatarId={activeStudent.avatarId}
            customPhoto={activeStudent.customPhoto}
            size="xl"
            ring="gold"
            selected
            alt={activeStudent.fullName}
          />
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-2xl font-bold text-ink">
                {activeStudent.fullName || activeStudent.name}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-sky-soft text-sky border border-sky-border/70 text-[11px] font-bold">
                Enrolled: Class {activeStudent.enrolledClass}
              </span>
              {activeStudent.exploringClass !== activeStudent.enrolledClass && (
                <span className="px-2.5 py-0.5 rounded-full bg-gold-soft text-gold-ink text-[11px] font-bold">
                  Exploring: Class {activeStudent.exploringClass}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-ink-muted mt-1">
              Parent: {activeStudent.parentName} · {activeStudent.phone}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 mt-3">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gold-soft text-gold-ink text-xs font-extrabold">
                <Coins size={14} className="text-[#C88B00]" />
                {activeStudent.coins} coins
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFF0E6] text-[#C2591C] text-xs font-extrabold">
                <Flame size={14} />
                {activeStudent.streakDays}-day streak
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('avatar-edit')}
            className="px-4 py-2.5 rounded-2xl bg-maroon hover:bg-maroon-hover text-white text-sm font-bold shadow-sm transition-colors cursor-pointer shrink-0"
          >
            Edit Avatar & Name
          </button>
        </div>

        {/* Switch Child Profile Strip */}
        <div className="mt-6 pt-5 border-t border-border-warm">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-ink-muted mb-3">
            Switch Student Profile
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {students.map((stu) => {
              const active = stu.id === activeStudent.id;
              return (
                <button
                  key={stu.id}
                  type="button"
                  onClick={() => onSwitchStudent(stu.id)}
                  className={`flex items-center gap-3 p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-maroon-soft/60 border-maroon ring-2 ring-gold/70'
                      : 'bg-cream-soft border-border-warm hover:border-maroon/35'
                  }`}
                >
                  <AvatarCircle
                    avatarId={stu.avatarId}
                    customPhoto={stu.customPhoto}
                    size="sm"
                    ring={active ? 'maroon' : 'none'}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-ink truncate">{stu.name}</p>
                    <p className="text-[11px] text-ink-muted">
                      Class {stu.enrolledClass}
                      {!stu.hasActivity && ' · New'}
                    </p>
                  </div>
                  {active && (
                    <span className="w-6 h-6 rounded-full bg-maroon text-white flex items-center justify-center shrink-0">
                      <Check size={13} strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Two-Column Split on Desktop: STUDENT & PARENT Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* STUDENT Menu Group */}
        <section className="neon-card p-4 sm:p-5 bg-surface">
          <div className="flex items-center justify-between px-2 mb-3">
            <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-maroon">
              Student
            </h3>
            <span className="text-[11px] text-ink-muted font-semibold">Learning & Rewards</span>
          </div>
          <div className="divide-y divide-border-warm/70">
            {studentItems.map(({ id, label, desc, Icon, tint, action }) => (
              <button
                key={id}
                type="button"
                onClick={action}
                className="w-full flex items-center gap-3.5 py-3 px-2 rounded-xl hover:bg-cream-soft transition-colors text-left cursor-pointer group"
              >
                <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tint}`}>
                  <Icon size={19} />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-ink">{label}</p>
                  <p className="text-[11px] text-ink-muted truncate">{desc}</p>
                </div>
                <ChevronRight
                  size={17}
                  className="text-ink-muted group-hover:text-maroon group-hover:translate-x-0.5 transition-all shrink-0"
                />
              </button>
            ))}
          </div>
        </section>

        {/* PARENT Menu Group */}
        <section className="neon-card p-4 sm:p-5 bg-surface">
          <div className="flex items-center justify-between px-2 mb-3">
            <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-sky">
              Parent
            </h3>
            <span className="text-[11px] text-ink-muted font-semibold">Plans & Controls</span>
          </div>
          <div className="divide-y divide-border-warm/70">
            {parentItems.map(({ id, label, desc, Icon, tint, action }) => (
              <button
                key={id}
                type="button"
                onClick={action}
                className="w-full flex items-center gap-3.5 py-3 px-2 rounded-xl hover:bg-cream-soft transition-colors text-left cursor-pointer group"
              >
                <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tint}`}>
                  <Icon size={19} />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-ink">{label}</p>
                  <p className="text-[11px] text-ink-muted truncate">{desc}</p>
                </div>
                <ChevronRight
                  size={17}
                  className="text-ink-muted group-hover:text-sky group-hover:translate-x-0.5 transition-all shrink-0"
                />
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Separated Log Out Action */}
      <section className="pt-2">
        <button
          type="button"
          onClick={onLogoutClick}
          className="w-full flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-2xl bg-rose-soft border border-rose-danger/25 text-rose-danger font-bold text-sm hover:bg-rose-danger hover:text-white transition-all cursor-pointer"
        >
          <LogOut size={18} />
          Log Out of NEON Universe
        </button>
        <p className="text-[11px] text-ink-muted text-center mt-2">
          NEON Universe Web Prototype v1.0 · Local mock session
        </p>
      </section>

      {/* Modals for every menu action */}
      <Modal
        open={activeModal === 'saved'}
        onClose={() => setActiveModal(null)}
        title="Saved Questions"
        subtitle="Bookmarked questions for quick revision before tests."
      >
        {savedItems.length === 0 ? (
          <p className="text-sm text-ink-muted text-center py-8">No saved questions yet.</p>
        ) : (
          <div className="space-y-3">
            {savedItems.map((q) => (
              <div key={q.id} className="p-4 rounded-2xl bg-cream-soft border border-border-warm">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="px-2 py-0.5 rounded-full bg-maroon-soft text-maroon text-[10px] font-bold">
                    {q.subject} · Class {q.classId}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSavedItems((prev) => prev.filter((item) => item.id !== q.id));
                      showToast?.('Question removed from saved list.', 'info');
                    }}
                    className="text-ink-muted hover:text-rose-danger cursor-pointer"
                    aria-label="Remove saved question"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <p className="text-sm font-bold text-ink">{q.prompt}</p>
                <p className="text-xs text-emerald font-semibold mt-2">Answer: {q.answer}</p>
              </div>
            ))}
          </div>
        )}
      </Modal>

      <Modal
        open={activeModal === 'certs'}
        onClose={() => setActiveModal(null)}
        title="Certificates & Badges"
        subtitle={`Achievements unlocked by ${activeStudent.name} (demo awards).`}
      >
        <div className="space-y-3">
          {CERTIFICATES.map((cert) => (
            <div
              key={cert.id}
              className={`p-5 rounded-2xl text-white bg-gradient-to-br ${cert.color} shadow-sm flex items-center justify-between gap-4`}
            >
              <div>
                <p className="text-[10px] uppercase tracking-widest font-bold text-white/80">
                  Issued {cert.issued}
                </p>
                <p className="font-display text-lg font-bold mt-0.5">{cert.title}</p>
                <p className="text-xs text-white/85 mt-1">{cert.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => showToast?.(`Preview ready for "${cert.title}".`, 'success')}
                className="px-3.5 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-bold shrink-0 cursor-pointer"
              >
                View
              </button>
            </div>
          ))}
        </div>
      </Modal>

      <Modal
        open={activeModal === 'refer' || activeModal === 'share'}
        onClose={() => setActiveModal(null)}
        title={activeModal === 'refer' ? 'Refer a Friend' : 'Share NEON Universe'}
        subtitle="Share a demo invite code with family or classmates."
        maxWidth="max-w-md"
      >
        <div className="space-y-4 text-center py-2">
          <div className="p-5 rounded-2xl bg-gold-soft border border-gold/60">
            <p className="text-xs font-bold uppercase tracking-wider text-gold-ink">
              Referral Code
            </p>
            <p className="font-display text-2xl font-bold text-maroon tracking-wider mt-1">
              NEON-{activeStudent.name.toUpperCase()}26
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              copyCode(`NEON-${activeStudent.name.toUpperCase()}26`, 'Referral code copied!')
            }
            className="w-full py-3 rounded-2xl bg-maroon text-white font-bold text-sm hover:bg-maroon-hover flex items-center justify-center gap-2 cursor-pointer"
          >
            <Copy size={16} /> Copy Code
          </button>
        </div>
      </Modal>

      <Modal
        open={activeModal === 'validity'}
        onClose={() => setActiveModal(null)}
        title="Courses & Validity"
        subtitle="Active enrolment status (demonstration data)."
        maxWidth="max-w-md"
      >
        <div className="p-4 rounded-2xl bg-emerald-soft border border-emerald/25 space-y-2">
          <span className="inline-flex px-2.5 py-0.5 rounded-full bg-emerald text-white text-[10px] font-bold">
            Active Plan
          </span>
          <p className="font-display text-xl font-bold text-ink">{activeStudent.planName}</p>
          <p className="text-xs text-ink-secondary">
            Valid until: <strong>{activeStudent.validUntil}</strong>
          </p>
          <p className="text-xs text-ink-secondary">
            Includes NCERT Comics, Video Lessons (EN & हिंदी), Concept Labs, Quizzes, and Mock Tests.
          </p>
        </div>
      </Modal>

      <Modal
        open={activeModal === 'orders'}
        onClose={() => setActiveModal(null)}
        title="Orders History"
        subtitle="Mock billing records for demonstration only."
      >
        <div className="space-y-3">
          {ORDERS_HISTORY.map((ord) => (
            <div key={ord.id} className="p-4 rounded-2xl bg-cream-soft border border-border-warm flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-ink">{ord.item}</p>
                <p className="text-xs text-ink-muted">
                  Order #{ord.id} · {ord.date} · {ord.method}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="font-display font-bold text-maroon">{ord.amount}</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    ord.status === 'Active'
                      ? 'bg-emerald-soft text-emerald'
                      : 'bg-cream-dark text-ink-muted'
                  }`}
                >
                  {ord.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Modal>

      <Modal
        open={activeModal === 'help'}
        onClose={() => setActiveModal(null)}
        title="Help & Support"
        subtitle="Frequently asked questions and quick guidance."
      >
        <div className="space-y-2.5">
          {FAQS.map((f, idx) => {
            const expanded = openFaq === idx;
            return (
              <div key={f.q} className="rounded-2xl border border-border-warm bg-cream-soft overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(expanded ? -1 : idx)}
                  className="w-full flex items-center justify-between gap-3 p-4 text-left text-sm font-bold text-ink cursor-pointer"
                >
                  <span>{f.q}</span>
                  <ChevronDown size={16} className={`shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                </button>
                {expanded && (
                  <p className="px-4 pb-4 text-xs sm:text-sm text-ink-secondary leading-relaxed">
                    {f.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </Modal>

      <Modal
        open={activeModal === 'settings'}
        onClose={() => setActiveModal(null)}
        title="Settings"
        subtitle="Local preferences stored only in your browser session."
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-cream-soft border border-border-warm">
            <div>
              <p className="text-sm font-bold text-ink">Lesson Language</p>
              <p className="text-[11px] text-ink-muted">Video audio & captions</p>
            </div>
            <select
              value={settings.language}
              onChange={(e) => setSettings((s) => ({ ...s, language: e.target.value }))}
              className="px-3 py-1.5 rounded-xl bg-white border border-border-warm text-xs font-bold text-ink cursor-pointer"
            >
              <option>English</option>
              <option>हिंदी (Hindi)</option>
              <option>Bilingual (EN + HI)</option>
            </select>
          </div>

          {[
            { key: 'notifications', title: 'Streak & Test Reminders', desc: 'Friendly daily nudges' },
            { key: 'soundEffects', title: 'Playground Sound Effects', desc: 'Celebration chimes in games' },
            { key: 'parentPinLock', title: 'Parent PIN Lock', desc: 'Confirm before exiting or buying' },
          ].map(({ key, title, desc }) => (
            <label
              key={key}
              className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-cream-soft border border-border-warm cursor-pointer"
            >
              <div>
                <p className="text-sm font-bold text-ink">{title}</p>
                <p className="text-[11px] text-ink-muted">{desc}</p>
              </div>
              <input
                type="checkbox"
                checked={settings[key]}
                onChange={(e) => setSettings((s) => ({ ...s, [key]: e.target.checked }))}
                className="w-5 h-5 accent-maroon cursor-pointer"
              />
            </label>
          ))}

          <button
            type="button"
            onClick={() => {
              onResetDemo?.();
              setActiveModal(null);
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl border border-border-warm bg-white text-xs font-bold text-ink-secondary hover:text-maroon hover:bg-maroon-soft/40 cursor-pointer"
          >
            <RotateCcw size={14} /> Reset Demo Data
          </button>
        </div>
      </Modal>
    </div>
  );
}
