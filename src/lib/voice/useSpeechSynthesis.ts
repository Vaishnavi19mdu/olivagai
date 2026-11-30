'use client';

import { useCallback, useEffect, useState } from 'react';

export type SpeakResult = 'spoken' | 'no-voice' | 'unsupported';

const norm = (l: string) => l.toLowerCase().replace('_', '-');

function pickVoice(voices: SpeechSynthesisVoice[], locale: string): SpeechSynthesisVoice | null {
  const target = norm(locale);
  const primary = target.split('-')[0];
  return (
    voices.find((v) => norm(v.lang) === target) ??
    voices.find((v) => norm(v.lang).split('-')[0] === primary) ??
    null
  );
}

function synth(): SpeechSynthesis | null {
  return typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
}

export function useSpeechSynthesis() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    const s = synth();
    if (!s) return;
    const load = () => setVoices(s.getVoices());
    load();
    s.addEventListener('voiceschanged', load);
    return () => {
      s.removeEventListener('voiceschanged', load);
      s.cancel();
    };
  }, []);

  const cancel = useCallback(() => {
    synth()?.cancel();
  }, []);

  /**
   * Speaks text in the given locale. For Tamil, returns 'no-voice' (and says nothing)
   * if the browser has no Tamil voice, because an English voice reads Tamil script as noise.
   */
  const speak = useCallback(
    (text: string, locale: 'en-IN' | 'ta-IN'): SpeakResult => {
      const s = synth();
      if (!s) return 'unsupported';
      const list = voices.length > 0 ? voices : s.getVoices();
      const voice = pickVoice(list, locale) ?? (locale === 'en-IN' ? pickVoice(list, 'en-US') : null);
      if (locale === 'ta-IN' && !voice) return 'no-voice';
      try {
        s.cancel(); // always stop the previous reply first
        const u = new SpeechSynthesisUtterance(text);
        u.lang = voice?.lang ?? locale;
        if (voice) u.voice = voice;
        u.rate = 0.96;
        s.speak(u);
        return 'spoken';
      } catch {
        return 'unsupported';
      }
    },
    [voices]
  );

  return { speak, cancel };
}