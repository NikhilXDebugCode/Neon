/**
 * NEON Universe — Gemini TTS Audio Adapter
 * ------------------------------------------------------------------
 * Uses ONLY POST /api/speak (HMAC-signed verified step text -> Gemini TTS audio/wav).
 * No browser speechSynthesis fallback: on failure keeps text on screen and reports
 * "Voice unavailable. Tap to retry."
 * - ONE reusable <audio> element unlocked on the first user gesture
 * - Caches audio/wav Blob URLs by signature so Replay never refetches
 * - Deduplicates overlapping requests for the same signature
 * - Aborts in-flight fetch & stops playback on Stop / close / Back / new question
 * - Muted => zero API calls; no prefetch
 * - Blocked autoplay on mobile reports onBlocked("Tap to play") keeping cached audio ready
 */

let sharedAudio = null;
let audioUnlocked = false;
let activeController = null;
let activeSignature = '';
let playSeq = 0;
const audioCache = new Map(); // signature -> blob URL

function getSharedAudio() {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = 'none';
  }
  return sharedAudio;
}

/**
 * Call from a user tap/click gesture so mobile browsers allow subsequent playback.
 */
export function unlockAudio() {
  if (audioUnlocked) return;
  const el = getSharedAudio();
  if (!el) return;
  try {
    el.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
    el.volume = 0;
    const p = el.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        el.pause();
        el.currentTime = 0;
        el.volume = 1;
        audioUnlocked = true;
      }).catch(() => {
        el.volume = 1;
      });
    } else {
      el.volume = 1;
    }
  } catch {
    el.volume = 1;
  }
}

export function stopSpeaking() {
  playSeq += 1;
  activeSignature = '';

  if (activeController) {
    try {
      activeController.abort();
    } catch {
      // ignore
    }
    activeController = null;
  }

  if (sharedAudio) {
    try {
      sharedAudio.onplay = null;
      sharedAudio.onended = null;
      sharedAudio.onerror = null;
      sharedAudio.pause();
      sharedAudio.currentTime = 0;
    } catch {
      // ignore
    }
  }
}

function playBlobUrl(url, seq, { onStart, onEnd, onBlocked, onError }) {
  const el = getSharedAudio();
  if (!el || seq !== playSeq) {
    onEnd?.();
    return;
  }
  el.volume = 1;
  el.src = url;
  el.currentTime = 0;
  el.onplay = () => {
    if (seq === playSeq) onStart?.();
  };
  el.onended = () => {
    if (seq === playSeq) onEnd?.();
  };
  el.onerror = () => {
    if (seq === playSeq) {
      onError?.({
        type: 'unavailable',
        message: 'Voice unavailable. Tap to retry.',
      });
      onEnd?.();
    }
  };
  const playPromise = el.play();
  if (playPromise && typeof playPromise.catch === 'function') {
    playPromise.catch((err) => {
      if (seq !== playSeq) return;
      if (err?.name === 'NotAllowedError') {
        onBlocked?.({ type: 'blocked', message: 'Tap to play' });
        return;
      }
      onError?.({
        type: 'unavailable',
        message: 'Voice unavailable. Tap to retry.',
      });
      onEnd?.();
    });
  }
}

/**
 * Play already-cached audio for a signature directly (used by "Tap to play" & Replay).
 * Returns true if cached audio existed and playback was initiated.
 */
export function playCachedAudio(signature, { onStart, onEnd, onBlocked, onError } = {}) {
  const cachedUrl = signature ? audioCache.get(signature) : '';
  if (!cachedUrl) return false;
  stopSpeaking();
  const seq = playSeq;
  activeSignature = signature;
  playBlobUrl(cachedUrl, seq, { onStart, onEnd, onBlocked, onError });
  return true;
}

/**
 * Unified `speak(text, options)` adapter (Gemini TTS only — no browser speechSynthesis fallback).
 */
export function speak(
  text,
  {
    signature = '',
    accessCode = '',
    muted = false,
    onStart,
    onEnd,
    onBlocked,
    onError,
  } = {}
) {
  if (!text || muted || !signature) {
    stopSpeaking();
    onEnd?.();
    return { cancel: stopSpeaking, deduped: false };
  }

  // Prevent duplicate / overlapping requests for the exact same step while already in flight
  if (activeController && activeSignature === signature) {
    return { cancel: stopSpeaking, deduped: true };
  }

  stopSpeaking();
  const seq = playSeq;
  activeSignature = signature;

  // Replay path: use cached Blob URL with zero network call
  const cachedUrl = audioCache.get(signature);
  if (cachedUrl) {
    playBlobUrl(cachedUrl, seq, { onStart, onEnd, onBlocked, onError });
    return { cancel: stopSpeaking, deduped: false };
  }

  const controller = new AbortController();
  activeController = controller;

  fetch('/api/speak', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-demo-access-code': String(accessCode || '').trim(),
    },
    body: JSON.stringify({ text, signature }),
    signal: controller.signal,
  })
    .then(async (res) => {
      if (!res.ok) {
        let errorType = `http_${res.status}`;
        let retryAfterSeconds = null;
        try {
          const data = await res.json();
          if (data?.errorType) errorType = data.errorType;
          if (typeof data?.retryAfterSeconds === 'number') {
            retryAfterSeconds = data.retryAfterSeconds;
          }
        } catch {
          // ignore non-JSON error body
        }
        const err = new Error('Voice unavailable. Tap to retry.');
        err.status = res.status;
        err.errorType = errorType;
        err.retryAfterSeconds = retryAfterSeconds;
        throw err;
      }
      const blob = await res.blob();
      if (!blob || blob.size === 0) {
        const err = new Error('Voice unavailable. Tap to retry.');
        err.errorType = 'empty_audio';
        throw err;
      }
      if (seq !== playSeq) return;
      const url = URL.createObjectURL(blob);
      audioCache.set(signature, url);
      if (activeController === controller) activeController = null;
      playBlobUrl(url, seq, { onStart, onEnd, onBlocked, onError });
    })
    .catch((err) => {
      if (activeController === controller) {
        activeController = null;
        activeSignature = '';
      }
      if (err?.name === 'AbortError' || seq !== playSeq) {
        return;
      }
      onError?.({
        type: err?.errorType || 'unavailable',
        message: 'Voice unavailable. Tap to retry.',
        status: err?.status || 0,
        retryAfterSeconds: err?.retryAfterSeconds ?? null,
      });
      onEnd?.();
    });

  return { cancel: stopSpeaking, deduped: false };
}

export function clearAudioCache() {
  for (const url of audioCache.values()) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  }
  audioCache.clear();
}
