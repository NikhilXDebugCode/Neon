import { useState, useRef, useEffect, useCallback } from 'react';

function getSpeechRecognitionCtor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export function useVoiceInput({ onTranscript, onListeningChange } = {}) {
  const ctor = getSpeechRecognitionCtor();
  const isSupported = Boolean(ctor);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState('');
  const recognitionRef = useRef(null);

  const stop = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore if already stopped
    }
    recognitionRef.current = null;
    setIsListening(false);
    onListeningChange?.(false);
  }, [onListeningChange]);

  const start = useCallback(() => {
    const Recognition = getSpeechRecognitionCtor();
    if (!Recognition) return;
    stop();
    setError('');

    try {
      const rec = new Recognition();
      rec.lang = 'en-IN';
      rec.continuous = false;
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      rec.onstart = () => {
        setIsListening(true);
        onListeningChange?.(true);
      };

      rec.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i += 1) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript.trim()) {
          onTranscript?.(transcript.trim());
        }
      };

      rec.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setError('Microphone permission denied — you can type your question instead.');
        } else if (event.error !== 'aborted' && event.error !== 'no-speech') {
          setError('Could not hear clearly — try tapping the mic or typing.');
        }
      };

      rec.onend = () => {
        recognitionRef.current = null;
        setIsListening(false);
        onListeningChange?.(false);
      };

      recognitionRef.current = rec;
      rec.start();
    } catch {
      setError('Voice input unavailable — please type your question.');
      setIsListening(false);
      onListeningChange?.(false);
    }
  }, [onListeningChange, onTranscript, stop]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    };
  }, []);

  return {
    isSupported,
    isListening,
    error,
    clearError: () => setError(''),
    start,
    stop,
  };
}
