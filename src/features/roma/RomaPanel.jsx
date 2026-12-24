import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  X,
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  RotateCcw,
  Sparkles,
  ChevronRight,
  CheckCircle2,
  Square,
  GraduationCap,
  KeyRound,
  Lightbulb,
  BookOpenCheck,
} from 'lucide-react';
import RomaAvatar from './RomaAvatar';
import {
  ROMA_STATE_LABELS,
  getSuggestedPrompts,
  askRomaApi,
  readAccessCode,
  saveAccessCode,
} from './romaData';
import {
  speak,
  playCachedAudio,
  stopSpeaking,
  unlockAudio,
} from './speech';
import { useVoiceInput } from './useVoiceInput';

function makeWelcomeMessage(classId, studentName) {
  return {
    id: `welcome-${classId}`,
    role: 'roma',
    type: 'lesson',
    text: `Hi ${studentName || 'friend'}! I'm Roma, your AI maths teacher for Class ${classId}. Ask me any doubt or tap a prompt below!`,
    question: '',
    steps: [],
    revealedCount: 0,
    finalAnswer: '',
    finalSpeechText: '',
    finalSpeechSig: '',
    checkResults: {},
    chapterTitle: null,
  };
}

function normalizeCheckAnswer(val) {
  return String(val || '')
    .trim()
    .toLowerCase()
    .replace(/^₹\s*/, '')
    .replace(/^[a-z]\s*=\s*/, '')
    .replace(/\s+/g, '');
}

export default function RomaPanel({
  open,
  onClose,
  studentName = 'friend',
  defaultClass = 3,
}) {
  const safeDefault = Math.min(10, Math.max(1, Number(defaultClass) || 3));
  const [selectedClass, setSelectedClass] = useState(safeDefault);
  const [accessCode, setAccessCode] = useState(() => readAccessCode());
  const [needsCode, setNeedsCode] = useState(false);
  const [codeInput, setCodeInput] = useState(() => readAccessCode());
  const [messages, setMessages] = useState(() => [
    makeWelcomeMessage(safeDefault === 10 ? 9 : safeDefault, studentName),
  ]);
  const [input, setInput] = useState('');
  const [romaState, setRomaState] = useState('idle');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState(null); // { type: 'unavailable' | 'blocked', message: string }
  const [lastSpeech, setLastSpeech] = useState({ text: '', signature: '' });
  const [checkDrafts, setCheckDrafts] = useState({});
  const chatAbortRef = useRef(null);
  const scrollEndRef = useRef(null);

  useEffect(() => {
    if (open) {
      const nextCls = Math.min(10, Math.max(1, Number(defaultClass) || 3));
      setSelectedClass(nextCls);
    }
  }, [open, defaultClass]);

  const stopAllActivity = useCallback(() => {
    if (chatAbortRef.current) {
      try {
        chatAbortRef.current.abort();
      } catch {
        // ignore
      }
      chatAbortRef.current = null;
    }
    stopSpeaking();
    setIsSpeaking(false);
    setIsThinking(false);
  }, []);

  const handleTranscript = useCallback((text) => {
    setInput(text);
  }, []);

  const handleListeningChange = useCallback((listening) => {
    if (listening) {
      stopSpeaking();
      setIsSpeaking(false);
      setRomaState('listening');
    } else {
      setRomaState((prev) => (prev === 'listening' ? 'idle' : prev));
    }
  }, []);

  const voice = useVoiceInput({
    onTranscript: handleTranscript,
    onListeningChange: handleListeningChange,
  });

  // Stop speech, fetch & mic cleanly on close or unmount
  useEffect(() => {
    if (!open) {
      stopAllActivity();
      voice.stop();
      setRomaState('idle');
      setVoiceNotice(null);
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return () => {
      stopAllActivity();
    };
  }, [stopAllActivity]);

  // Escape closes panel
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // Lock background scroll while mobile sheet is open
  useEffect(() => {
    if (!open || window.innerWidth >= 1024) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isThinking, open]);

  const speakStep = useCallback(
    (text, signature = '', restState = 'idle') => {
      if (!text || !signature) return;
      setLastSpeech({ text, signature });
      setVoiceNotice(null);
      if (isMuted) {
        setIsSpeaking(false);
        setRomaState(restState);
        return;
      }
      speak(text, {
        signature,
        accessCode,
        muted: isMuted,
        onStart: () => {
          setVoiceNotice(null);
          setIsSpeaking(true);
          setRomaState('talking');
        },
        onEnd: () => {
          setIsSpeaking(false);
          setRomaState(restState);
        },
        onBlocked: (info) => {
          setIsSpeaking(false);
          setRomaState(restState);
          setVoiceNotice({ type: 'blocked', message: info?.message || 'Tap to play' });
        },
        onError: (info) => {
          setIsSpeaking(false);
          setRomaState(restState);
          setVoiceNotice({
            type: 'unavailable',
            message: info?.message || 'Voice unavailable. Tap to retry.',
          });
        },
      });
    },
    [accessCode, isMuted]
  );

  const handleToggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      if (next) {
        stopSpeaking();
        setIsSpeaking(false);
        setVoiceNotice(null);
        setRomaState((s) => (s === 'talking' ? 'idle' : s));
      }
      return next;
    });
  };

  const handleStop = () => {
    stopAllActivity();
    setVoiceNotice(null);
    setRomaState('idle');
  };

  const handleReplay = () => {
    unlockAudio();
    if (!lastSpeech.signature) return;
    setVoiceNotice(null);
    const playedFromCache = playCachedAudio(lastSpeech.signature, {
      onStart: () => {
        setVoiceNotice(null);
        setIsSpeaking(true);
        setRomaState('talking');
      },
      onEnd: () => {
        setIsSpeaking(false);
        setRomaState('idle');
      },
      onBlocked: (info) => {
        setIsSpeaking(false);
        setRomaState('idle');
        setVoiceNotice({ type: 'blocked', message: info?.message || 'Tap to play' });
      },
      onError: (info) => {
        setIsSpeaking(false);
        setRomaState('idle');
        setVoiceNotice({
          type: 'unavailable',
          message: info?.message || 'Voice unavailable. Tap to retry.',
        });
      },
    });
    if (!playedFromCache && lastSpeech.text) {
      speakStep(lastSpeech.text, lastSpeech.signature, 'idle');
    }
  };

  const handleSaveCode = (e) => {
    e.preventDefault();
    const trimmed = codeInput.trim();
    saveAccessCode(trimmed);
    setAccessCode(trimmed);
    setNeedsCode(false);
  };

  const runChatRequest = async ({ question, mode = 'lesson', stepContext = '', addUserBubble = true }) => {
    if (selectedClass === 10 || isThinking) return;
    const raw = String(question || '').trim();
    if (!raw) return;

    unlockAudio();
    voice.stop();
    voice.clearError();
    stopAllActivity();
    setVoiceNotice(null);
    if (addUserBubble) setInput('');

    if (addUserBubble) {
      setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: raw }]);
    }

    setIsThinking(true);
    setRomaState('thinking');

    const controller = new AbortController();
    chatAbortRef.current = controller;

    try {
      const data = await askRomaApi({
        question: raw,
        classId: selectedClass,
        mode,
        stepContext,
        accessCode,
        signal: controller.signal,
      });

      if (chatAbortRef.current !== controller) return;
      chatAbortRef.current = null;
      setIsThinking(false);
      setNeedsCode(false);

      const steps = Array.isArray(data.steps) ? data.steps : [];
      const initialReveal = mode === 'full' ? steps.length : Math.min(1, steps.length);
      const botMsg = {
        id: `r-${Date.now()}`,
        role: 'roma',
        type: data.type || 'lesson',
        question: raw,
        mode,
        text: data.type === 'clarify'
          ? 'Quick question so I can help you better:'
          : data.type === 'offtopic'
            ? ''
            : data.type === 'unknown'
              ? ''
              : mode === 'simpler'
                ? 'Let me explain that step even more simply:'
                : mode === 'full'
                  ? 'Here is the full worked solution:'
                  : '',
        steps,
        revealedCount: initialReveal,
        finalAnswer: data.finalAnswer || '',
        finalSpeechText: data.finalSpeechText || '',
        finalSpeechSig: data.finalSpeechSig || '',
        chapterTitle: data.chapterTitle || null,
        checkResults: {},
      };
      setMessages((prev) => [...prev, botMsg]);

      const firstStep = steps[0];
      if (mode === 'full' && data.finalSpeechText) {
        speakStep(data.finalSpeechText, data.finalSpeechSig, 'celebrating');
      } else if (firstStep?.speechText) {
        const restState =
          data.type === 'unknown' || data.type === 'offtopic' ? 'encouraging' : 'idle';
        speakStep(firstStep.speechText, firstStep.speechSig, restState);
      } else {
        setRomaState('idle');
      }
    } catch (err) {
      if (chatAbortRef.current === controller) chatAbortRef.current = null;
      if (err?.name === 'AbortError') return;
      setIsThinking(false);
      if (err?.status === 401) {
        setNeedsCode(true);
      }
      setRomaState('encouraging');
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'roma',
          type: 'error',
          text: err?.message || 'Roma had trouble connecting. Please try again.',
          steps: [],
          revealedCount: 0,
          finalAnswer: '',
          checkResults: {},
        },
      ]);
    }
  };

  const handleNextStep = (msgId) => {
    unlockAudio();
    let speechToPlay = null;
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== msgId) return m;
        const nextCount = Math.min(m.steps.length, m.revealedCount + 1);
        const step = m.steps[nextCount - 1];
        if (step?.speechText) {
          speechToPlay = {
            text: step.speechText,
            sig: step.speechSig,
            rest: nextCount === m.steps.length ? 'idle' : 'idle',
          };
        }
        return { ...m, revealedCount: nextCount };
      })
    );
    if (speechToPlay) {
      speakStep(speechToPlay.text, speechToPlay.sig, speechToPlay.rest);
    }
  };

  const handleShowFull = (msg) => {
    unlockAudio();
    if (!msg.steps?.length) return;
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, revealedCount: m.steps.length } : m))
    );
    if (msg.finalSpeechText) {
      speakStep(msg.finalSpeechText, msg.finalSpeechSig, 'idle');
    } else if (msg.steps[msg.steps.length - 1]?.speechText) {
      const last = msg.steps[msg.steps.length - 1];
      speakStep(last.speechText, last.speechSig, 'idle');
    }
  };

  const handleExplainSimpler = (msg, step) => {
    runChatRequest({
      question: msg.question,
      mode: 'simpler',
      stepContext: `${step.say} ${step.why || ''}`.trim(),
      addUserBubble: false,
    });
  };

  const handleCheckAnswer = (msgId, stepIdx, expectedAnswer) => {
    const key = `${msgId}-${stepIdx}`;
    const userVal = checkDrafts[key] || '';
    if (!userVal.trim()) return;
    const isCorrect =
      normalizeCheckAnswer(userVal) === normalizeCheckAnswer(expectedAnswer);

    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId
          ? {
              ...m,
              checkResults: {
                ...m.checkResults,
                [stepIdx]: { correct: isCorrect, tried: userVal.trim() },
              },
            }
          : m
      )
    );
    setRomaState(isCorrect ? 'celebrating' : 'encouraging');
  };

  const handleClassChange = (cls) => {
    setSelectedClass(cls);
    stopAllActivity();
    voice.stop();
    setRomaState(cls === 10 ? 'encouraging' : 'idle');
    if (cls !== 10) {
      setMessages((prev) => [
        ...prev,
        {
          id: `cls-${Date.now()}`,
          role: 'roma',
          type: 'lesson',
          text: `Switched to Class ${cls}! Ask me anything from Class ${cls} maths.`,
          steps: [],
          revealedCount: 0,
          finalAnswer: '',
          checkResults: {},
        },
      ]);
    }
  };

  if (!open) return null;

  const isClass10 = selectedClass === 10;
  const prompts = getSuggestedPrompts(isClass10 ? 9 : selectedClass);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center lg:justify-end lg:p-6 bg-[#231117]/50 lg:bg-transparent lg:pointer-events-none"
      role="dialog"
      aria-modal="true"
      aria-label="Ask Roma AI maths tutor"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="pointer-events-auto w-full lg:w-[410px] h-[90dvh] lg:h-[min(710px,calc(100dvh-3rem))] bg-cream border-t lg:border border-border-warm rounded-t-3xl lg:rounded-3xl shadow-[0_24px_60px_rgba(38,14,22,0.3)] flex flex-col overflow-hidden animate-pop-in">
        {/* Header with explicit AI label */}
        <header className="flex items-center justify-between gap-2 px-4 py-3 bg-maroon text-white shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-full bg-cream overflow-hidden border-2 border-gold-bright shrink-0">
              <img
                src="/roma/idle.webp"
                alt=""
                width="36"
                height="36"
                className="w-full h-full object-cover object-top scale-125 translate-y-1"
              />
            </span>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-base leading-tight flex items-center gap-1.5">
                Roma
                <span className="px-1.5 py-0.5 rounded-full bg-gold-bright text-maroon-deep text-[9px] font-extrabold uppercase tracking-wider leading-none">
                  AI
                </span>
              </h2>
              <p className="text-[11px] text-white/80 truncate">
                {isClass10 ? 'Class 10 coming soon' : 'AI Maths Tutor · Verified steps'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <label className="sr-only" htmlFor="roma-class-select">
              Select class for Roma
            </label>
            <select
              id="roma-class-select"
              value={selectedClass}
              onChange={(e) => handleClassChange(Number(e.target.value))}
              className="min-h-[34px] max-w-[84px] sm:max-w-none px-2 py-1 rounded-full bg-white/15 border border-white/25 text-white text-[11px] font-bold cursor-pointer focus:outline-none focus:ring-2 focus:ring-gold-bright"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((c) => (
                <option key={c} value={c} className="text-ink">
                  Class {c}
                </option>
              ))}
              <option value={10} className="text-ink">
                Class 10
              </option>
            </select>

            <button
              type="button"
              onClick={() => setNeedsCode((v) => !v)}
              aria-label="Demo access code"
              title="Demo access code"
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                accessCode ? 'bg-white/15 hover:bg-white/25' : 'bg-gold-bright text-maroon-deep'
              }`}
            >
              <KeyRound size={15} />
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={isMuted ? 'Unmute Roma voice' : 'Mute Roma voice'}
              title={isMuted ? 'Unmute' : 'Mute'}
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
            >
              {isMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Roma"
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </header>

        {/* Optional Demo Access Code Bar */}
        {needsCode && (
          <form
            onSubmit={handleSaveCode}
            className="flex items-center gap-2 px-4 py-2.5 bg-gold-soft border-b border-gold/60 shrink-0"
          >
            <input
              type="password"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="Enter demo access code"
              aria-label="Demo access code"
              className="flex-1 min-w-0 min-h-[38px] px-3 rounded-xl bg-white border border-gold/60 text-xs font-semibold text-ink outline-none focus:border-maroon"
            />
            <button
              type="submit"
              className="min-h-[38px] px-3.5 rounded-xl bg-maroon text-white text-xs font-bold cursor-pointer"
            >
              Save
            </button>
          </form>
        )}

        {/* Animated Roma Stage (crossfade only) */}
        <div className="relative flex items-center gap-3 px-4 py-2.5 bg-gradient-to-b from-gold-soft/75 to-cream border-b border-border-warm shrink-0">
          <RomaAvatar
            state={romaState}
            className="w-24 h-28 sm:w-28 sm:h-32 shrink-0"
          />

          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
                  romaState === 'listening'
                    ? 'bg-sky-soft text-sky border border-sky-border'
                    : romaState === 'celebrating'
                      ? 'bg-gold-bright text-maroon-deep'
                      : romaState === 'thinking'
                        ? 'bg-purple-soft text-purple'
                        : 'bg-white text-maroon border border-border-warm'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    romaState === 'listening'
                      ? 'bg-sky animate-pulse'
                      : romaState === 'talking'
                        ? 'bg-emerald animate-pulse'
                        : 'bg-gold'
                  }`}
                />
                {ROMA_STATE_LABELS[romaState] || 'Ready to help'}
              </span>
              {voiceNotice && !isMuted && (
                <button
                  type="button"
                  onClick={handleReplay}
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold cursor-pointer border transition-colors ${
                    voiceNotice.type === 'blocked'
                      ? 'bg-sky-soft text-sky border-sky-border hover:bg-sky/10'
                      : 'bg-rose-soft text-rose-danger border-rose-danger/30 hover:bg-rose-soft/80'
                  }`}
                >
                  {voiceNotice.message}
                </button>
              )}
            </div>

            <p className="text-xs text-ink-secondary leading-snug">
              {isClass10
                ? 'Class 10 board prep with Roma is coming soon!'
                : 'AI-generated explanations with math-verified steps. Always double-check with your teacher.'}
            </p>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleReplay}
                disabled={!lastSpeech.signature || isMuted}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-border-warm text-[11px] font-bold text-ink-secondary hover:text-maroon disabled:opacity-40 cursor-pointer"
              >
                <RotateCcw size={12} /> Replay
              </button>
              {(isSpeaking || isThinking) && (
                <button
                  type="button"
                  onClick={handleStop}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-soft text-rose-danger text-[11px] font-bold cursor-pointer"
                >
                  <Square size={10} fill="currentColor" /> Stop
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Main Content */}
        {isClass10 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-4">
            <span className="w-16 h-16 rounded-3xl bg-gold-soft border border-gold/60 text-maroon flex items-center justify-center">
              <GraduationCap size={32} />
            </span>
            <div>
              <h3 className="font-display text-xl font-bold text-ink">
                Class 10 Coming Soon!
              </h3>
              <p className="text-xs sm:text-sm text-ink-secondary mt-1.5 max-w-xs mx-auto leading-relaxed">
                Roma currently supports guided step-by-step maths for <strong>Classes 1–9</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleClassChange(9)}
              className="px-5 py-3 rounded-2xl bg-maroon hover:bg-maroon-hover text-white font-display font-bold text-sm cursor-pointer"
            >
              Switch to Class 9
            </button>
          </div>
        ) : (
          <>
            <div
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y warm-scroll px-4 py-3 space-y-3"
              style={{ WebkitOverflowScrolling: 'touch' }}
            >
              {messages.map((msg) => {
                const allRevealed =
                  msg.steps?.length > 0 && msg.revealedCount >= msg.steps.length;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-xs ${
                        msg.role === 'user'
                          ? 'bg-maroon text-white rounded-br-md'
                          : 'bg-surface border border-border-warm text-ink rounded-bl-md'
                      }`}
                    >
                      {msg.chapterTitle && (
                        <p className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-sky mb-1">
                          <BookOpenCheck size={11} /> {msg.chapterTitle}
                        </p>
                      )}
                      {msg.text && (
                        <p className={msg.role === 'user' ? 'font-medium' : 'font-semibold'}>
                          {msg.text}
                        </p>
                      )}

                      {/* Verified Step-by-Step Cards */}
                      {msg.steps?.length > 0 && (
                        <div className={`${msg.text ? 'mt-2.5 pt-2.5 border-t border-border-warm/80' : ''} space-y-2.5`}>
                          {msg.steps.slice(0, msg.revealedCount).map((step, idx) => {
                            const checkKey = `${msg.id}-${idx}`;
                            const result = msg.checkResults?.[idx];
                            return (
                              <div
                                key={idx}
                                className="rounded-xl p-2.5 bg-cream-soft border border-border-warm/80 space-y-1.5"
                              >
                                <div className="flex items-start gap-2">
                                  <span className="w-5 h-5 rounded-full bg-maroon text-gold-bright font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                                    {idx + 1}
                                  </span>
                                  <div className="min-w-0 flex-1">
                                    <p className="text-xs font-bold text-ink leading-snug">
                                      {step.say}
                                    </p>
                                    {step.why && (
                                      <p className="text-[11px] text-ink-secondary mt-0.5 leading-snug">
                                        {step.why}
                                      </p>
                                    )}
                                    {step.expr && step.value && (
                                      <p className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-border-warm font-display text-xs font-bold text-maroon tabular-nums">
                                        {step.expr.includes('=')
                                          ? `${step.expr} → ${step.value}`
                                          : `${step.expr} = ${step.value}`}
                                      </p>
                                    )}
                                  </div>
                                </div>

                                {/* Optional Step Check Question */}
                                {step.check && (
                                  <div className="mt-2 pt-2 border-t border-border-warm/60 space-y-1.5">
                                    <p className="text-[11px] font-bold text-sky flex items-center gap-1">
                                      <Lightbulb size={12} /> Quick check: {step.check.question}
                                    </p>
                                    <div className="flex items-center gap-1.5">
                                      <input
                                        type="text"
                                        value={checkDrafts[checkKey] || ''}
                                        onChange={(e) =>
                                          setCheckDrafts((prev) => ({
                                            ...prev,
                                            [checkKey]: e.target.value,
                                          }))
                                        }
                                        placeholder="Your answer"
                                        aria-label={step.check.question}
                                        className="flex-1 min-w-0 min-h-[34px] px-2.5 rounded-lg bg-white border border-border-warm text-xs font-semibold text-ink outline-none focus:border-maroon"
                                      />
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleCheckAnswer(msg.id, idx, step.check.answer)
                                        }
                                        className="min-h-[34px] px-3 rounded-lg bg-sky text-white text-[11px] font-bold cursor-pointer"
                                      >
                                        Check
                                      </button>
                                    </div>
                                    {result && (
                                      <p
                                        className={`text-[11px] font-bold ${
                                          result.correct ? 'text-emerald' : 'text-rose-danger'
                                        }`}
                                      >
                                        {result.correct
                                          ? 'Yay! Spot on!'
                                          : `Almost! Try checking again (hint: ${step.check.answer}).`}
                                      </p>
                                    )}
                                  </div>
                                )}

                                {msg.type === 'lesson' && msg.question && (
                                  <button
                                    type="button"
                                    onClick={() => handleExplainSimpler(msg, step)}
                                    disabled={isThinking}
                                    className="text-[10.5px] font-bold text-maroon hover:underline cursor-pointer disabled:opacity-50"
                                  >
                                    Explain simpler
                                  </button>
                                )}
                              </div>
                            );
                          })}

                          {/* Step Controls: Next & Show full solution */}
                          {!allRevealed && (
                            <div className="flex flex-wrap items-center gap-2 pt-0.5">
                              <button
                                type="button"
                                onClick={() => handleNextStep(msg.id)}
                                className="inline-flex items-center gap-1 min-h-[36px] px-3.5 py-1.5 rounded-xl bg-maroon text-white text-[11.5px] font-bold hover:bg-maroon-hover cursor-pointer"
                              >
                                Next ({msg.revealedCount + 1}/{msg.steps.length})
                                <ChevronRight size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleShowFull(msg)}
                                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-cream border border-border-warm text-[11.5px] font-bold text-ink-secondary hover:text-maroon cursor-pointer"
                              >
                                Show full solution
                              </button>
                            </div>
                          )}

                          {/* Final Verified Answer (shown only after last step or Show full solution) */}
                          {allRevealed && msg.finalAnswer && (
                            <div className="p-2.5 rounded-xl bg-emerald-soft border border-emerald/25 flex items-center gap-2">
                              <CheckCircle2 size={16} className="text-emerald shrink-0" />
                              <span className="text-xs font-extrabold text-ink">
                                Final Answer:{' '}
                                <span className="font-display text-sm text-maroon">
                                  {msg.finalAnswer}
                                </span>
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {isThinking && (
                <div className="flex items-start">
                  <div className="bg-surface border border-border-warm rounded-2xl rounded-bl-md px-3.5 py-2.5 text-xs font-semibold text-ink-muted flex items-center gap-2">
                    <Sparkles size={13} className="text-gold animate-pulse" />
                    Roma is thinking & verifying maths…
                  </div>
                </div>
              )}

              <div className="pt-1">
                <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-ink-muted mb-1.5">
                  Try asking (Class {selectedClass})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {prompts.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => runChatRequest({ question: p, mode: 'lesson' })}
                      disabled={isThinking}
                      className="px-3 py-1.5 rounded-full bg-white border border-border-warm text-xs font-semibold text-maroon hover:bg-maroon-soft/60 hover:border-maroon/40 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div ref={scrollEndRef} />
            </div>

            <footer className="px-3 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-surface border-t border-border-warm shrink-0 space-y-1.5">
              {voice.isListening && (
                <p className="text-[11px] font-bold text-sky px-1 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-sky animate-pulse" />
                  Roma is listening... speak now or edit the text below.
                </p>
              )}
              {voice.error && (
                <p className="text-[11px] font-semibold text-rose-danger px-1">
                  {voice.error}
                </p>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runChatRequest({ question: input, mode: 'lesson' });
                }}
                className="flex items-center gap-2"
              >
                {voice.isSupported && (
                  <button
                    type="button"
                    onClick={() => {
                      unlockAudio();
                      voice.isListening ? voice.stop() : voice.start();
                    }}
                    aria-label={voice.isListening ? 'Stop listening' : 'Tap to talk'}
                    className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                      voice.isListening
                        ? 'bg-sky text-white ring-4 ring-sky/25'
                        : 'bg-cream border border-border-warm text-maroon hover:bg-maroon-soft'
                    }`}
                  >
                    {voice.isListening ? <MicOff size={19} /> : <Mic size={19} />}
                  </button>
                )}

                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    voice.isListening
                      ? 'Listening… edit transcript here'
                      : `Ask a Class ${selectedClass} maths doubt...`
                  }
                  aria-label="Ask Roma a question"
                  className="flex-1 min-w-0 min-h-[44px] px-3.5 py-2 rounded-2xl bg-cream-soft border border-border-warm focus:border-maroon focus:ring-2 focus:ring-maroon/15 outline-none text-base sm:text-sm text-ink placeholder:text-ink-muted"
                />

                <button
                  type="submit"
                  disabled={!input.trim() || isThinking}
                  aria-label="Send message to Roma"
                  className="w-11 h-11 rounded-full bg-maroon hover:bg-maroon-hover disabled:opacity-40 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  <Send size={18} />
                </button>
              </form>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}
