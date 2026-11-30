'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export type SpeechErrorKind =
  | 'unsupported'
  | 'permission'
  | 'no-speech'
  | 'audio'
  | 'network'
  | 'language'
  | 'unknown';

interface RecognitionResult {
  readonly isFinal: boolean;
  readonly 0: { readonly transcript: string };
}
interface RecognitionEvent {
  readonly results: ArrayLike<RecognitionResult>;
}
interface RecognitionErrorEvent {
  readonly error?: string;
}
interface Recognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onstart: (() => void) | null;
  onresult: ((e: RecognitionEvent) => void) | null;
  onerror: ((e: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}
type RecognitionCtor = new () => Recognition;

function getCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function mapError(code?: string): SpeechErrorKind | null {
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'permission';
    case 'no-speech':
      return 'no-speech';
    case 'audio-capture':
      return 'audio';
    case 'network':
      return 'network';
    case 'language-not-supported':
      return 'language';
    case 'aborted':
      return null; // we aborted it ourselves
    default:
      return 'unknown';
  }
}

/**
 * Browser-native speech recognition. Interim and final text are both reported
 * through onTranscript; the caller decides when to execute (we never auto-run).
 */
export function useSpeechRecognition(
  lang: string,
  onTranscript: (text: string, isFinal: boolean) => void
) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<SpeechErrorKind | null>(null);
  const recRef = useRef<Recognition | null>(null);
  const cbRef = useRef(onTranscript);

  useEffect(() => {
    cbRef.current = onTranscript;
  }, [onTranscript]);

  useEffect(() => {
    setSupported(getCtor() !== null);
    return () => {
      recRef.current?.abort();
      recRef.current = null;
    };
  }, []);

  const start = useCallback(() => {
    const Ctor = getCtor();
    if (!Ctor) {
      setError('unsupported');
      return;
    }
    recRef.current?.abort();

    const rec = new Ctor();
    rec.lang = lang;
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;

    // Handlers ignore events from a recognizer that has been replaced.
    rec.onstart = () => {
      if (recRef.current === rec) setListening(true);
    };
    rec.onresult = (e) => {
      if (recRef.current !== rec || e.results.length === 0) return;
      let text = '';
      for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript;
      cbRef.current(text.trim(), e.results[e.results.length - 1].isFinal);
    };
    rec.onerror = (e) => {
      if (recRef.current !== rec) return;
      const kind = mapError(e.error);
      if (kind) setError(kind);
    };
    rec.onend = () => {
      if (recRef.current === rec) {
        recRef.current = null;
        setListening(false);
      }
    };

    recRef.current = rec;
    setError(null);
    try {
      rec.start();
    } catch {
      recRef.current = null;
      setListening(false);
      setError('unknown');
    }
  }, [lang]);

  const stop = useCallback(() => {
    recRef.current?.stop();
  }, []);

  return { supported, listening, error, start, stop };
}