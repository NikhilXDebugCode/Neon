import React, { useState } from 'react';
import {
  Phone,
  Mail,
  ArrowRight,
  Sparkles,
  BookOpen,
  Gamepad2,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import NeonLogo from '../components/NeonLogo';
import AvatarCircle from '../components/AvatarCircle';

export default function LoginScreen({ students, onLoginSuccess, onStartFreshProfile }) {
  const [mode, setMode] = useState('phone'); // 'phone' | 'email'
  const [identifier, setIdentifier] = useState('+91 98765 43210');
  const [step, setStep] = useState('input'); // 'input' | 'otp'
  const [otp, setOtp] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');

  const handleSendOtp = (e) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError(mode === 'phone' ? 'Please enter a mobile number.' : 'Please enter an email address.');
      return;
    }
    setError('');
    setStep('otp');
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (otp.trim().length < 4) {
      setError('Enter any 4-digit demo OTP (or tap Fill Demo OTP).');
      return;
    }
    setError('');
    onLoginSuccess(students[0].id);
  };

  return (
    <div className="min-h-[100dvh] bg-cream flex items-center justify-center px-4 sm:px-6 lg:px-10 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] relative overflow-x-clip">
      {/* Subtle decorative warm blobs */}
      <div className="pointer-events-none fixed -top-24 -left-24 w-72 h-72 rounded-full bg-gold-soft/80 blur-3xl" />
      <div className="pointer-events-none fixed -bottom-24 -right-24 w-80 h-80 rounded-full bg-maroon-soft/75 blur-3xl" />

      <div className="relative w-full max-w-5xl grid lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Left Brand Showcase */}
        <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
          <div className="inline-flex flex-col items-center lg:items-start gap-3">
            <NeonLogo size="lg" />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-soft border border-gold/50 text-gold-ink text-xs font-bold">
              <Sparkles size={13} /> Frontend Prototype · Demonstration Data
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-ink leading-[1.12]">
            Making Maths a{' '}
            <span className="text-maroon">Superpower</span> for{' '}
            <span className="whitespace-nowrap">Classes 1–10</span>
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary max-w-lg mx-auto lg:mx-0 leading-relaxed">
            Story-based lessons, superhero comics, hands-on Concept Labs,
            playable math games, and a clear parent-friendly Report Card — all in one
            joyful learning universe.
          </p>

          {/* Compact playful feature strip */}
          <div className="hidden sm:grid grid-cols-3 gap-3 max-w-lg mx-auto lg:mx-0">
            {[
              { Icon: BookOpen, title: 'Comics & Videos', desc: 'EN & हिंदी', tint: 'bg-maroon-soft text-maroon' },
              { Icon: Gamepad2, title: 'Playground', desc: '4 Math Worlds', tint: 'bg-sky-soft text-sky' },
              { Icon: ShieldCheck, title: 'Parent Insights', desc: 'Live Charts', tint: 'bg-emerald-soft text-emerald' },
            ].map(({ Icon, title, desc, tint }) => (
              <div key={title} className="neon-card p-3.5 text-left">
                <span className={`w-9 h-9 rounded-xl inline-flex items-center justify-center mb-2 ${tint}`}>
                  <Icon size={18} />
                </span>
                <p className="font-bold text-xs text-ink">{title}</p>
                <p className="text-[11px] text-ink-muted">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Login Card */}
        <div className="lg:col-span-6 w-full max-w-md mx-auto">
          <div className="neon-card p-6 sm:p-8 bg-surface">
            <div className="mb-5">
              <h2 className="font-display text-2xl font-bold text-ink">
                {step === 'input' ? 'Welcome Back!' : 'Verify Demo OTP'}
              </h2>
              <p className="text-sm text-ink-muted mt-1">
                {step === 'input'
                  ? 'Sign in with a parent phone or email, or jump into a demo profile below.'
                  : `We simulated a 4-digit OTP sent to ${identifier}`}
              </p>
            </div>

            {step === 'input' ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                {/* Mode toggle */}
                <div className="grid grid-cols-2 p-1 rounded-2xl bg-cream border border-border-warm">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('phone');
                      setIdentifier('+91 98765 43210');
                      setError('');
                    }}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      mode === 'phone'
                        ? 'bg-maroon text-white shadow-sm'
                        : 'text-ink-secondary hover:text-maroon'
                    }`}
                  >
                    <Phone size={15} /> Phone
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('email');
                      setIdentifier('sharma.family@example.com');
                      setError('');
                    }}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      mode === 'email'
                        ? 'bg-maroon text-white shadow-sm'
                        : 'text-ink-secondary hover:text-maroon'
                    }`}
                  >
                    <Mail size={15} /> Email
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink-secondary mb-1.5">
                    {mode === 'phone' ? 'Parent Mobile Number' : 'Parent Email Address'}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-maroon">
                      {mode === 'phone' ? <Phone size={17} /> : <Mail size={17} />}
                    </span>
                    <input
                      type={mode === 'phone' ? 'tel' : 'email'}
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder={mode === 'phone' ? '+91 98765 43210' : 'you@example.com'}
                      className="w-full pl-10 pr-4 py-3 rounded-2xl bg-maroon-soft/35 border border-border-warm focus:border-maroon focus:ring-2 focus:ring-maroon/15 outline-none text-base sm:text-sm font-semibold text-ink transition-all"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs font-medium text-ink-secondary cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="w-4 h-4 accent-maroon rounded cursor-pointer"
                  />
                  Keep me signed in on this device (local preview)
                </label>

                {error && <p className="text-xs font-semibold text-rose-danger">{error}</p>}

                <button
                  type="submit"
                  className="w-full py-3.5 px-5 rounded-2xl bg-maroon hover:bg-maroon-hover text-white font-display font-semibold text-base shadow-[0_8px_20px_rgba(122,16,50,0.25)] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  Send Demo OTP <ArrowRight size={18} />
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-ink-secondary">Enter 4-Digit OTP</label>
                    <button
                      type="button"
                      onClick={() => setOtp('1234')}
                      className="text-xs font-bold text-sky hover:underline cursor-pointer"
                    >
                      Fill Demo OTP (1234)
                    </button>
                  </div>
                  <input
                    type="text"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="• • • •"
                    className="w-full py-3.5 px-3 text-center tracking-[0.35em] sm:tracking-[0.6em] font-display text-xl sm:text-2xl font-bold rounded-2xl bg-maroon-soft/35 border border-border-warm focus:border-maroon focus:ring-2 focus:ring-maroon/15 outline-none text-maroon"
                  />
                </div>
                {error && <p className="text-xs font-semibold text-rose-danger">{error}</p>}
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setStep('input');
                      setError('');
                    }}
                    className="px-4 py-3 rounded-2xl border border-border-warm bg-white text-sm font-semibold text-ink hover:bg-cream cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 px-5 rounded-2xl bg-maroon hover:bg-maroon-hover text-white font-display font-semibold text-base shadow-[0_8px_20px_rgba(122,16,50,0.25)] transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 size={18} /> Verify & Enter
                  </button>
                </div>
              </form>
            )}

            {/* Quick Demo Profile Selector */}
            <div className="mt-6 pt-5 border-t border-border-warm">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-ink-muted mb-3">
                Quick Demo Access
              </p>
              <div className="space-y-2">
                {students.map((stu) => (
                  <button
                    key={stu.id}
                    type="button"
                    onClick={() => onLoginSuccess(stu.id)}
                    className="w-full flex items-center gap-3 p-2.5 rounded-2xl border border-border-warm bg-cream-soft hover:border-maroon/40 hover:bg-maroon-soft/30 transition-all text-left cursor-pointer group"
                  >
                    <AvatarCircle
                      avatarId={stu.avatarId}
                      customPhoto={stu.customPhoto}
                      size="sm"
                      ring="soft"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-ink truncate">
                        {stu.fullName}{' '}
                        <span className="text-xs font-semibold text-maroon">
                          · Class {stu.enrolledClass}
                        </span>
                      </p>
                      <p className="text-[11px] text-ink-muted">
                        {stu.hasActivity
                          ? `${stu.coins} coins · ${stu.streakDays}-day streak`
                          : 'New profile · Great for empty states'}
                      </p>
                    </div>
                    <ArrowRight
                      size={16}
                      className="text-ink-muted group-hover:text-maroon group-hover:translate-x-0.5 transition-all shrink-0"
                    />
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onStartFreshProfile}
                className="w-full mt-3 py-2.5 px-4 rounded-2xl border-2 border-dashed border-maroon/35 text-maroon text-xs sm:text-sm font-bold hover:bg-maroon-soft/40 transition-colors cursor-pointer"
              >
                + Create Profile & Choose Avatar
              </button>
            </div>
          </div>

          <p className="text-[11px] text-ink-muted text-center mt-4 px-2">
            No backend or real authentication is connected. All profiles and metrics use local mock data.
          </p>
        </div>
      </div>
    </div>
  );
}
