import React from 'react';
import {
  Home,
  Gamepad2,
  BookOpen,
  ClipboardCheck,
  BarChart3,
  GraduationCap,
  UserCircle,
  LogOut,
  Coins,
  Sparkles,
} from 'lucide-react';
import NeonLogo from './NeonLogo';
import AvatarCircle from './AvatarCircle';

const PRIMARY_NAV = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'playground', label: 'Playground', Icon: Gamepad2 },
  { id: 'course', label: 'My Course', Icon: BookOpen, centerHighlight: true },
  { id: 'test', label: 'Test', Icon: ClipboardCheck },
  { id: 'report', label: 'Report', fullLabel: 'Report Card', Icon: BarChart3 },
];

export default function AppShell({
  activeScreen,
  onNavigate,
  student,
  onLogoutClick,
  floatingAction = null,
  children,
}) {
  return (
    <div className="min-h-[100dvh] bg-cream flex flex-col lg:flex-row">
      {/* Desktop Sidebar (lg+) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[260px] lg:shrink-0 lg:sticky lg:top-0 lg:h-[100dvh] bg-surface border-r border-border-warm px-4 py-5 no-print">
        <div className="flex items-center justify-between px-2 mb-6">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="cursor-pointer hover:opacity-95 transition-opacity"
            aria-label="NEON Universe Home"
          >
            <NeonLogo size="sm" />
          </button>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-gold-soft text-gold-ink border border-gold/40">
            <Sparkles size={10} /> Demo
          </span>
        </div>

        {/* Student Mini Profile Card */}
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="w-full flex items-center gap-3 p-3 rounded-2xl bg-cream-soft border border-border-warm hover:border-maroon/35 hover:bg-maroon-soft/35 transition-all text-left mb-5 cursor-pointer"
        >
          <AvatarCircle
            avatarId={student.avatarId}
            customPhoto={student.customPhoto}
            size="md"
            ring="soft"
            alt={student.name}
          />
          <div className="min-w-0 flex-1">
            <p className="font-display font-bold text-ink text-sm truncate">
              {student.name}
            </p>
            <p className="text-[11px] font-semibold text-ink-muted">
              Class {student.enrolledClass}
              {student.exploringClass !== student.enrolledClass && (
                <span className="text-sky"> · Exploring {student.exploringClass}</span>
              )}
            </p>
            <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-gold-ink bg-gold-soft px-2 py-0.5 rounded-full">
              <Coins size={11} className="text-[#C98E00]" />
              <span className="tabular-nums">{student.coins} coins</span>
            </div>
          </div>
        </button>

        {/* Main Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto warm-scroll" aria-label="Main navigation">
          <p className="px-3 mb-2 text-[10px] font-extrabold uppercase tracking-widest text-ink-muted">
            Learn & Play
          </p>
          {PRIMARY_NAV.map(({ id, label, fullLabel, Icon }) => {
            const active = activeScreen === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-maroon text-white shadow-[0_6px_16px_rgba(122,16,50,0.22)]'
                    : 'text-ink-secondary hover:bg-cream hover:text-maroon'
                }`}
              >
                <Icon
                  size={19}
                  className={active ? 'text-gold-bright' : 'text-ink-muted'}
                  strokeWidth={active ? 2.4 : 2}
                />
                <span>{fullLabel || label}</span>
                {id === 'playground' && !active && (
                  <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-gold-soft text-gold-ink">
                    NEW
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-5">
            <p className="px-3 mb-2 text-[10px] font-extrabold uppercase tracking-widest text-ink-muted">
              Account
            </p>
            <button
              type="button"
              onClick={() => onNavigate('class-select')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all cursor-pointer ${
                activeScreen === 'class-select'
                  ? 'bg-maroon text-white'
                  : 'text-ink-secondary hover:bg-cream hover:text-maroon'
              }`}
            >
              <GraduationCap
                size={18}
                className={activeScreen === 'class-select' ? 'text-gold-bright' : 'text-ink-muted'}
              />
              <span>Switch Class (1–10)</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all cursor-pointer ${
                activeScreen === 'profile'
                  ? 'bg-maroon text-white'
                  : 'text-ink-secondary hover:bg-cream hover:text-maroon'
              }`}
            >
              <UserCircle
                size={18}
                className={activeScreen === 'profile' ? 'text-gold-bright' : 'text-ink-muted'}
              />
              <span>Profile & Account</span>
            </button>
          </div>
        </nav>

        {/* Logout at bottom */}
        <div className="pt-4 mt-4 border-t border-border-warm">
          <button
            type="button"
            onClick={onLogoutClick}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold text-rose-danger hover:bg-rose-soft transition-colors cursor-pointer"
          >
            <LogOut size={18} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <main className="flex-1 w-full max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 pt-[max(1rem,env(safe-area-inset-top))] sm:pt-6 pb-[calc(6.5rem+env(safe-area-inset-bottom))] lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile & Tablet Bottom Navigation (< lg) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-surface/97 backdrop-blur-md border-t border-border-warm px-1.5 min-[360px]:px-2 pt-1.5 pb-safe shadow-[0_-6px_24px_rgba(88,22,44,0.08)] no-print select-none"
      >
        <div className="max-w-lg mx-auto grid grid-cols-5 items-end gap-0.5 min-[360px]:gap-1">
          {PRIMARY_NAV.map(({ id, label, Icon, centerHighlight }) => {
            const active = activeScreen === id;
            if (centerHighlight) {
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavigate(id)}
                  className="flex flex-col items-center justify-end -mt-5 min-h-[48px] cursor-pointer group focus:outline-none"
                >
                  <span
                    className={`w-13 h-13 rounded-2xl flex items-center justify-center border-4 border-surface transition-transform duration-150 shadow-[0_6px_16px_rgba(122,16,50,0.24)] ${
                      active
                        ? 'bg-gold-bright text-maroon-deep scale-105'
                        : 'bg-maroon text-white group-hover:bg-maroon-hover'
                    }`}
                  >
                    <Icon size={22} strokeWidth={2.3} />
                  </span>
                  <span
                    className={`text-[9.5px] min-[360px]:text-[10.5px] font-bold mt-1 leading-tight whitespace-nowrap ${
                      active ? 'text-maroon' : 'text-ink-muted'
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            }
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className="flex flex-col items-center justify-center min-h-[48px] py-1 px-0.5 rounded-xl transition-colors cursor-pointer focus:outline-none"
              >
                <span
                  className={`p-1.5 rounded-xl transition-colors ${
                    active ? 'bg-maroon-soft text-maroon' : 'text-ink-muted'
                  }`}
                >
                  <Icon size={20} strokeWidth={active ? 2.5 : 2} />
                </span>
                <span
                  className={`text-[9.5px] min-[360px]:text-[10.5px] font-bold mt-0.5 leading-tight whitespace-nowrap ${
                    active ? 'text-maroon' : 'text-ink-muted'
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {floatingAction}
    </div>
  );
}
