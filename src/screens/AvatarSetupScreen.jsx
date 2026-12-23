import React, { useState, useRef } from 'react';
import {
  Camera,
  Upload,
  User,
  Check,
  ArrowRight,
  ArrowLeft,
  Trash2,
} from 'lucide-react';
import NeonLogo from '../components/NeonLogo';
import AvatarCircle from '../components/AvatarCircle';
import { AVATAR_CATALOG, AvatarSvg } from '../components/AvatarArt';
import PhotoCropModal from '../components/PhotoCropModal';

const GROUP_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'kids', label: 'Kids (1–4)' },
  { id: 'junior', label: 'Junior (5–7)' },
  { id: 'senior', label: 'Senior (8–10)' },
];

export default function AvatarSetupScreen({
  student,
  isEditing = false,
  onBack,
  onSave,
  showToast,
}) {
  const [name, setName] = useState(student?.name || '');
  const [avatarId, setAvatarId] = useState(student?.avatarId || 'hero-boy');
  const [customPhoto, setCustomPhoto] = useState(student?.customPhoto || null);
  const [filter, setFilter] = useState('all');
  const [cropSrc, setCropSrc] = useState(null);
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  const filteredAvatars =
    filter === 'all' ? AVATAR_CATALOG : AVATAR_CATALOG.filter((a) => a.group === filter);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast?.('Please choose an image file (PNG, JPG, or WebP).', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setCropSrc(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleContinue = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter the student name to continue.');
      return;
    }
    setError('');
    onSave({ name: trimmed, avatarId, customPhoto });
  };

  return (
    <div className="min-h-[100dvh] bg-cream flex flex-col items-center pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(2.5rem,env(safe-area-inset-bottom))] px-4 sm:px-6 relative overflow-x-clip">
      {/* Subtle decorative cream clouds behind hero avatar */}
      <div className="pointer-events-none fixed top-0 inset-x-0 h-72 bg-gradient-to-b from-cream-dark/55 to-transparent" />

      <div className="relative w-full max-w-2xl">
        {/* Top bar */}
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
          <div className="w-10" />
        </div>

        {/* Heading */}
        <div className="text-center mb-6">
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-ink">
            {isEditing ? 'Edit Student Profile' : 'Create Your Profile'}
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary mt-1.5 max-w-md mx-auto">
            Choose an avatar or upload your photo to get started on NEON Universe.
          </p>
        </div>

        {/* Hero Avatar Preview with soft cloud accents */}
        <div className="relative flex flex-col items-center mb-6">
          <div className="relative flex items-center justify-center">
            <div className="hidden sm:block absolute -left-24 top-1/2 -translate-y-1/2 w-24 h-12 rounded-full bg-white/80 shadow-sm" />
            <div className="hidden sm:block absolute -right-24 top-1/2 -translate-y-1/2 w-28 h-14 rounded-full bg-white/80 shadow-sm" />

            <div className="relative">
              <AvatarCircle
                avatarId={avatarId}
                customPhoto={customPhoto}
                size="2xl"
                ring="gold"
                alt={name || 'Selected avatar'}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                aria-label="Upload profile photo"
                title="Upload your photo"
                className="absolute bottom-1 right-1 w-11 h-11 rounded-full bg-maroon hover:bg-maroon-hover text-white border-3 border-white shadow-md flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
              >
                <Camera size={18} />
              </button>
            </div>
          </div>

          {customPhoto && (
            <button
              type="button"
              onClick={() => setCustomPhoto(null)}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-rose-danger hover:underline cursor-pointer"
            >
              <Trash2 size={13} /> Remove uploaded photo
            </button>
          )}
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Student Name Input Card */}
        <div className="neon-card p-4 sm:p-5 bg-surface mb-6 flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-2xl bg-maroon-soft text-maroon flex items-center justify-center shrink-0">
            <User size={21} />
          </span>
          <div className="flex-1 min-w-0">
            <label htmlFor="student-name-input" className="block text-xs font-bold text-ink-muted mb-1">
              Student Name
            </label>
            <input
              id="student-name-input"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="Enter student name"
              className="w-full px-3.5 py-2.5 rounded-xl bg-maroon-soft/45 border border-maroon/15 focus:border-maroon focus:ring-2 focus:ring-maroon/15 outline-none text-base font-bold text-ink placeholder:text-ink-muted/60"
            />
            {error && <p className="text-xs font-semibold text-rose-danger mt-1">{error}</p>}
          </div>
        </div>

        {/* Avatar Selection Section */}
        <div className="neon-card p-5 sm:p-6 bg-surface mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="font-display text-lg sm:text-xl font-bold text-ink">
              Choose Your Avatar
            </h2>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full border-2 border-maroon text-maroon text-xs sm:text-sm font-bold hover:bg-maroon-soft transition-colors cursor-pointer"
            >
              <Upload size={15} /> Upload Your Photo
            </button>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar touch-pan-xy pt-1 pb-3 mb-4 px-1">
            {GROUP_FILTERS.map((g) => {
              const active = filter === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setFilter(g.id)}
                  className={`min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                    active
                      ? 'bg-maroon text-white ring-2 ring-gold ring-offset-1 ring-offset-surface'
                      : 'bg-cream border border-border-warm text-ink-secondary hover:border-maroon/40'
                  }`}
                >
                  {g.label}
                </button>
              );
            })}
          </div>

          {/* 3-col mobile / 4-col tablet+ Avatar Grid */}
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 sm:gap-4">
            {filteredAvatars.map((avatar) => {
              const isSelected = !customPhoto && avatarId === avatar.id;
              return (
                <button
                  key={avatar.id}
                  type="button"
                  onClick={() => {
                    setAvatarId(avatar.id);
                    setCustomPhoto(null);
                  }}
                  aria-pressed={isSelected}
                  className={`relative group rounded-2xl p-1.5 transition-all cursor-pointer focus:outline-none ${
                    isSelected
                      ? 'ring-3 ring-gold bg-gold-soft/60 scale-[1.03] shadow-[0_8px_18px_rgba(247,198,46,0.28)]'
                      : 'bg-cream-soft border border-border-warm hover:border-maroon/35 hover:-translate-y-0.5'
                  }`}
                >
                  <div className="aspect-square rounded-xl overflow-hidden bg-white">
                    <AvatarSvg avatarId={avatar.id} className="w-full h-full" />
                  </div>
                  <div className="pt-1.5 pb-0.5 text-center">
                    <p className="text-[11px] sm:text-xs font-bold text-ink truncate">
                      {avatar.name}
                    </p>
                    <p className="text-[9.5px] sm:text-[10px] text-ink-muted truncate">
                      {avatar.role}
                    </p>
                  </div>
                  {isSelected && (
                    <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-maroon border-2 border-white text-white flex items-center justify-center shadow-sm">
                      <Check size={13} strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Continue / Save CTA */}
        <button
          type="button"
          onClick={handleContinue}
          className="w-full py-4 px-6 rounded-full bg-maroon hover:bg-maroon-hover text-white font-display font-bold text-lg shadow-[0_10px_24px_rgba(122,16,50,0.28)] transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {isEditing ? 'Save Profile Changes' : 'Continue'} <ArrowRight size={20} />
        </button>
      </div>

      {/* Circular Crop Modal */}
      <PhotoCropModal
        open={Boolean(cropSrc)}
        photoDataUrl={cropSrc}
        onClose={() => setCropSrc(null)}
        onSave={(cropped) => {
          setCustomPhoto(cropped);
          showToast?.('Profile photo updated with circular crop!', 'success');
        }}
      />
    </div>
  );
}
