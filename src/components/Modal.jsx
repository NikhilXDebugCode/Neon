import React, { useEffect } from 'react';
import { X, CheckCircle2, AlertCircle, Info } from 'lucide-react';

// Reference-counted body scroll lock prevents stacked modals from leaving
// document.body.style.overflow stuck at 'hidden' on Android WebView/TWA.
let openModalCount = 0;

export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg',
  footer = null,
  hideHeader = false,
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    openModalCount += 1;
    if (openModalCount === 1) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKey);
      openModalCount = Math.max(0, openModalCount - 1);
      if (openModalCount === 0) {
        document.body.style.overflow = '';
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#231117]/50 backdrop-blur-[2px] animate-pop-in"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        className={`w-full ${maxWidth} max-h-[85dvh] bg-surface border border-border-warm rounded-3xl shadow-[0_24px_60px_rgba(38,14,22,0.28)] flex flex-col overflow-hidden`}
      >
        {!hideHeader && (
          <div className="flex items-start justify-between gap-3 px-5 sm:px-6 pt-5 pb-3.5 border-b border-border-warm/80 bg-cream-soft shrink-0">
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-bold text-ink leading-snug">
                {title}
              </h2>
              {subtitle && (
                <p className="text-xs sm:text-sm text-ink-muted mt-0.5">{subtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="w-9 h-9 rounded-full bg-white border border-border-warm text-ink-secondary hover:text-maroon hover:bg-maroon-soft transition-colors flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        )}
        <div
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y warm-scroll px-5 sm:px-6 py-4"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {children}
        </div>
        {footer && (
          <div className="px-5 sm:px-6 py-3.5 border-t border-border-warm/80 bg-cream-soft flex flex-wrap items-center justify-end gap-2.5 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  icon = null,
}) {
  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-md" hideHeader>
      <div className="text-center py-3">
        {icon && (
          <div className="mx-auto mb-4 w-14 h-14 rounded-2xl bg-rose-soft text-rose-danger flex items-center justify-center">
            {icon}
          </div>
        )}
        <h3 className="font-display text-xl font-bold text-ink">{title}</h3>
        <p className="text-sm text-ink-secondary mt-2 leading-relaxed">{message}</p>
        <div className="mt-6 flex flex-col-reverse sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-2xl border border-border-warm bg-white text-ink font-semibold text-sm hover:bg-cream transition-colors cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`flex-1 py-3 px-4 rounded-2xl font-semibold text-sm transition-colors cursor-pointer ${
              variant === 'danger'
                ? 'bg-rose-danger text-white hover:bg-[#ad1e2d]'
                : 'bg-maroon text-white hover:bg-maroon-hover'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function Toast({ toast, onDismiss }) {
  if (!toast) return null;
  const styles = {
    success: { bg: 'bg-emerald text-white', Icon: CheckCircle2 },
    error: { bg: 'bg-rose-danger text-white', Icon: AlertCircle },
    info: { bg: 'bg-maroon text-white', Icon: Info },
  };
  const { bg, Icon } = styles[toast.type] || styles.info;

  return (
    <div className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 w-full max-w-md pointer-events-none">
      <div
        className={`pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-lg ${bg} animate-pop-in`}
      >
        <Icon size={18} className="shrink-0" />
        <span className="text-sm font-semibold flex-1">{toast.message}</span>
        <button
          type="button"
          onClick={onDismiss}
          className="opacity-80 hover:opacity-100 cursor-pointer"
          aria-label="Dismiss notification"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
