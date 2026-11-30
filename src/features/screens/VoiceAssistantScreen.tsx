'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Info, Mic, MicOff, Send, Volume2, VolumeX } from 'lucide-react';
import { useStore } from '../../data/services/storeContext';
import type { PendingCommand, VoiceCommandOutcome } from '../../data/services/voiceProcessor';
import { t } from '../../lib/i18n/translations';
import { formatDateTime } from '../../lib/utils/format';
import { useSpeechRecognition, type SpeechErrorKind } from '../../lib/voice/useSpeechRecognition';
import { useSpeechSynthesis } from '../../lib/voice/useSpeechSynthesis';
import { Button, Card, StatusLabel } from '../../components/ui/Primitives';

type VoicePhase = 'ready' | 'listening' | 'processing' | 'response';

const SAMPLE_COMMANDS = [
  { label: 'Add 5 packets of rice to stock.', lang: 'EN' },
  { label: "What were today's sales?", lang: 'EN' },
  { label: 'Show customers with pending credit.', lang: 'EN' },
  { label: 'I sold five packets of rice.', lang: 'EN' },
  { label: 'இன்று எவ்வளவு விற்பனை ஆனது?', lang: 'தமிழ்' },
  { label: 'அரிசி ஸ்டாக்கில் 5 பாக்கெட் சேர்க்கவும்.', lang: 'தமிழ்' },
  { label: 'கடையில் குறைவாக உள்ள பொருட்களைக் காட்டு.', lang: 'தமிழ்' },
];

function micErrorText(kind: SpeechErrorKind, isTa: boolean): string {
  const m: Record<SpeechErrorKind, [string, string]> = {
    unsupported: ['This browser has no speech recognition. Type your command instead.', 'இந்த உலாவியில் குரல் அறிதல் இல்லை. கட்டளையைத் தட்டச்சு செய்யவும்.'],
    permission: ["Microphone access was blocked. Allow it in your browser's site settings, or type your command.", 'மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. உலாவி அமைப்புகளில் அனுமதிக்கவும் அல்லது தட்டச்சு செய்யவும்.'],
    'no-speech': ["I didn't catch anything. Tap the mic and try again.", 'எதுவும் கேட்கவில்லை. மைக்கைத் தட்டி மீண்டும் முயலவும்.'],
    audio: ['No microphone was found on this device.', 'இந்த சாதனத்தில் மைக்ரோஃபோன் இல்லை.'],
    network: ['Speech recognition needs an internet connection in this browser.', 'இந்த உலாவியில் குரல் அறிதலுக்கு இணைய இணைப்பு தேவை.'],
    language: ["This browser can't recognise speech in the selected language. Type your command instead.", 'தேர்ந்தெடுத்த மொழியில் இந்த உலாவி குரலை அறிய முடியவில்லை. தட்டச்சு செய்யவும்.'],
    unknown: ['Speech recognition stopped unexpectedly. Try again or type your command.', 'குரல் அறிதல் எதிர்பாராமல் நின்றது. மீண்டும் முயலவும் அல்லது தட்டச்சு செய்யவும்.'],
  };
  return m[kind][isTa ? 1 : 0];
}

export const VoiceAssistantScreen: React.FC = () => {
  const { language, voiceHistory, runVoiceCommand } = useStore();
  const isTa = language === 'ta';
  const [phase, setPhase] = useState<Exclude<VoicePhase, 'listening'>>('ready');
  const [inputText, setInputText] = useState('');
  const [reviewHint, setReviewHint] = useState(false);
  const [activeTranscript, setActiveTranscript] = useState<string>('');
  const [latestOutcome, setLatestOutcome] = useState<VoiceCommandOutcome | null>(null);
  const [speakReplies, setSpeakReplies] = useState<boolean>(true);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const busyRef = useRef(false);
  const pendingRef = useRef<PendingCommand | null>(null);
  const timerRef = useRef<number | null>(null);

  const { speak, cancel: cancelSpeech } = useSpeechSynthesis();

  // Clear the processing timer and stop any speech when leaving the screen.
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      cancelSpeech();
    };
  }, [cancelSpeech]);

  // A pending clarification belongs to one language; drop it when the language changes.
  useEffect(() => {
    pendingRef.current = null;
  }, [language]);

  const onTranscript = useCallback((text: string, isFinal: boolean) => {
    setInputText(text);
    if (isFinal && text) setReviewHint(true);
  }, []);

  const { supported: speechSupported, listening, error: micError, start, stop } =
    useSpeechRecognition(isTa ? 'ta-IN' : 'en-IN', onTranscript);

  const view: VoicePhase = listening ? 'listening' : phase;

  const speakOutcome = (outcome: VoiceCommandOutcome) => {
    if (!speakReplies) return;
    if (isTa) {
      const r = speak(outcome.tamilResponse, 'ta-IN');
      if (r === 'no-voice') {
        setVoiceNote('இந்த உலாவியில் தமிழ் குரல் இல்லை; பதில் உரையாகக் காட்டப்படுகிறது, ஆங்கிலத்தில் வாசிக்கப்படுகிறது.');
        speak(outcome.response, 'en-IN');
        return;
      }
      setVoiceNote(r === 'unsupported' ? 'இந்த உலாவி பதிலை வாசிக்க முடியாது.' : null);
    } else {
      const r = speak(outcome.response, 'en-IN');
      setVoiceNote(r === 'unsupported' ? "This browser can't speak replies; they are shown as text." : null);
    }
  };

  const executeCommand = (commandText: string) => {
    const trimmed = commandText.trim();
    if (!trimmed || busyRef.current) return; // blocks double clicks / double submits
    busyRef.current = true;
    if (listening) stop();
    setReviewHint(false);
    setActiveTranscript(trimmed);
    setPhase('processing');

    timerRef.current = window.setTimeout(() => {
      try {
        const outcome = runVoiceCommand(trimmed, pendingRef.current);
        pendingRef.current = outcome.pending ?? null;
        setLatestOutcome(outcome);
        setPhase('response');
        speakOutcome(outcome);
      } finally {
        timerRef.current = null;
        busyRef.current = false;
      }
    }, 340);
  };

  const handleToggleMic = () => {
    if (listening) {
      stop();
      return;
    }
    if (busyRef.current) return;
    cancelSpeech(); // don't let the assistant hear itself
    setVoiceNote(null);
    setInputText('');
    setReviewHint(false);
    setPhase('ready');
    start();
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || busyRef.current) return;
    executeCommand(inputText);
    setInputText('');
  };

  const handleToggleReplies = () => {
    setSpeakReplies((s) => {
      if (s) cancelSpeech();
      return !s;
    });
  };

  const statusText =
    view === 'listening'
      ? t(language, 'listening')
      : view === 'processing'
        ? t(language, 'processing')
        : t(language, 'readyState');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#263B35]">
            {t(language, 'voiceTitle')}
          </h2>
          <p className="text-sm text-[#343A36]/85 mt-1 max-w-2xl">
            {t(language, 'voiceSubtitle')}
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleReplies}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md bg-[#FAF7F0] border border-[#263B35]/18 text-[#263B35] cursor-pointer whitespace-nowrap shrink-0"
        >
          {speakReplies ? (
            <>
              <Volume2 className="w-3.5 h-3.5 text-[#2AAA8A]" aria-hidden="true" />
              <span>{isTa ? 'குரல் பதில்: இயக்கம்' : 'Voice Reply On'}</span>
            </>
          ) : (
            <>
              <VolumeX className="w-3.5 h-3.5 text-[#343A36]/60" aria-hidden="true" />
              <span>{isTa ? 'குரல் பதில்: அமைதி' : 'Voice Reply Muted'}</span>
            </>
          )}
        </button>
      </div>

      {/* Explicit Demo Voice Notice */}
      <div className="p-3.5 rounded-md bg-[#FAF7F0] border border-[#263B35]/14 flex items-start gap-2.5 text-xs text-[#343A36]/85">
        <Info className="w-4 h-4 text-[#2AAA8A] shrink-0 mt-0.5" aria-hidden="true" />
        <span>{t(language, 'voiceDemoNotice')}</span>
      </div>

      {/* Main Signature Voice Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <Card className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between bg-[#FAF7F0]">
          {/* Central Microphone & Waveform Stage */}
          <div className="py-6 flex flex-col items-center text-center">
            <button
              type="button"
              onClick={handleToggleMic}
              disabled={!speechSupported || view === 'processing'}
              aria-label={t(language, 'tapToSpeak')}
              className={`w-24 h-24 rounded-2xl flex items-center justify-center transition-all duration-200 cursor-pointer border-2 ${
                view === 'listening'
                  ? 'bg-[#2AAA8A] text-white border-[#81D1EC] scale-105 shadow-[0_0_0_8px_rgba(129,209,236,0.28)]'
                  : view === 'processing'
                    ? 'bg-[#263B35] text-[#FCCF7B] border-[#FCCF7B]'
                    : 'bg-[#263B35] text-[#F5EFE3] border-[#263B35] hover:bg-[#1e2f2a] hover:-translate-y-0.5'
              } disabled:opacity-60`}
            >
              {view === 'listening' ? (
                <MicOff className="w-9 h-9" aria-hidden="true" />
              ) : (
                <Mic className="w-9 h-9" aria-hidden="true" />
              )}
            </button>

            {/* Animated Acoustic Waveform */}
            <div className="my-6 flex items-center justify-center gap-1.5 h-10" aria-hidden="true">
              {[0.4, 0.75, 1, 0.65, 0.9, 0.5, 0.85, 1, 0.6, 0.45].map((amp, idx) => {
                const active = view === 'listening' || view === 'processing';
                const heightPx = active ? Math.round(12 + amp * 26) : Math.round(8 + amp * 12);
                return (
                  <span
                    key={idx}
                    className={`w-1.5 rounded-full transition-all duration-300 ${
                      view === 'listening'
                        ? 'bg-[#81D1EC] animate-pulse'
                        : view === 'processing'
                          ? 'bg-[#FCCF7B] animate-pulse'
                          : 'bg-[#2AAA8A]/55'
                    }`}
                    style={{
                      height: `${heightPx}px`,
                      animationDelay: `${idx * 75}ms`,
                    }}
                  />
                );
              })}
            </div>

            <p className="text-sm font-semibold text-[#263B35]" aria-live="polite">{statusText}</p>
            {reviewHint && view === 'ready' && (
              <p className="text-xs text-[#2AAA8A] mt-1.5">
                {isTa ? 'உரையைச் சரிபார்த்து, தேவையெனில் திருத்தி, அனுப்பு என்பதைத் தட்டவும்.' : 'Check the text below, edit if needed, then press Send.'}
              </p>
            )}
            {!speechSupported && (
              <p className="text-xs text-[#343A36]/75 mt-1.5 max-w-md">
                {t(language, 'micUnsupported')}
              </p>
            )}
            {micError && (
              <p role="alert" className="text-xs text-[#343A36]/85 mt-1.5 max-w-md">
                {micErrorText(micError, isTa)}
              </p>
            )}
            {voiceNote && (
              <p className="text-xs text-[#343A36]/75 mt-1.5 max-w-md">{voiceNote}</p>
            )}
          </div>

          {/* Live Transcript & Assistant Response Card */}
          {(activeTranscript || latestOutcome) && (
            <div className="mb-6 p-4 rounded-lg bg-[#F5EFE3] border border-[#263B35]/15 space-y-2.5">
              {activeTranscript && (
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-[#343A36]/65">
                    {isTa ? 'உங்கள் கட்டளை' : 'Transcript'}
                  </span>
                  <p className="text-sm font-medium text-[#263B35]">“{activeTranscript}”</p>
                </div>
              )}

              {latestOutcome && view === 'response' && (
                <div className="pt-2.5 border-t border-[#263B35]/10 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] uppercase tracking-wider text-[#2AAA8A] font-semibold">
                      {isTa ? 'ஒலிவகை உதவியாளர்' : 'OliVagai Assistant'}
                    </span>
                    <StatusLabel
                      tone={
                        latestOutcome.status === 'executed'
                          ? 'emerald'
                          : latestOutcome.status === 'answered'
                            ? 'sky'
                            : 'gold'
                      }
                    >
                      {isTa ? latestOutcome.actionSummaryTa : latestOutcome.actionSummary}
                    </StatusLabel>
                  </div>
                  <p className="text-sm text-[#263B35] leading-relaxed">
                    {isTa ? latestOutcome.tamilResponse : latestOutcome.response}
                  </p>
                  <p className="text-xs text-[#2AAA8A]">
                    {isTa ? latestOutcome.response : latestOutcome.tamilResponse}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Text Command Input Form (also where Wispr Flow dictation lands) */}
          <form onSubmit={handleFormSubmit} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={inputText}
              onChange={(e) => {
                setInputText(e.target.value);
                setReviewHint(false);
              }}
              placeholder={t(language, 'voicePlaceholder')}
              className="flex-1 px-3.5 py-2.5 text-sm bg-[#F5EFE3] border border-[#263B35]/20 rounded-md text-[#263B35] placeholder:text-[#343A36]/55"
            />
            <Button type="submit" variant="primary" size="md">
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>{t(language, 'sendCommand')}</span>
            </Button>
          </form>
        </Card>

        {/* Right Column: Sample Commands + Recent Command History */}
        <div className="lg:col-span-5 space-y-6 flex flex-col">
          <Card className="p-6">
            <h3 className="font-serif text-xl font-semibold text-[#263B35] mb-2">
              {t(language, 'suggestedCommands')}
            </h3>
            <p className="text-xs text-[#343A36]/75 mb-4">
              {isTa
                ? 'கடை கணக்கில் உடனே இயக்க கீழே உள்ள மாதிரி கட்டளையைத் தட்டவும்:'
                : 'Tap any English or Tamil command below to execute it on the store ledger:'}
            </p>
            <div className="space-y-2">
              {SAMPLE_COMMANDS.map((cmd) => (
                <button
                  key={cmd.label}
                  type="button"
                  onClick={() => executeCommand(cmd.label)}
                  className="w-full text-left px-3.5 py-2.5 rounded-md bg-[#F5EFE3] border border-[#263B35]/14 hover:border-[#2AAA8A] hover:bg-[#2AAA8A]/8 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                >
                  <span
                    className={`text-xs font-medium text-[#263B35] ${
                      cmd.lang === 'தமிழ்' ? 'font-tamil' : ''
                    }`}
                  >
                    “{cmd.label}”
                  </span>
                  <span className="text-[10px] font-mono text-[#343A36]/65 shrink-0">
                    {cmd.lang}
                  </span>
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-6 flex-1">
            <h3 className="font-serif text-xl font-semibold text-[#263B35] mb-3">
              {t(language, 'recentHistory')}
            </h3>
            {voiceHistory.length === 0 && (
              <p className="text-xs text-[#343A36]/75">
                {isTa ? 'இன்னும் கட்டளைகள் இல்லை.' : 'No commands yet. Try one above.'}
              </p>
            )}
            <div className="divide-y divide-[#263B35]/10">
              {voiceHistory.slice(0, 5).map((entry) => (
                <div key={entry.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-medium text-[#263B35] truncate">
                      “{entry.transcript}”
                    </span>
                    <StatusLabel
                      tone={
                        entry.status === 'executed'
                          ? 'emerald'
                          : entry.status === 'answered'
                            ? 'sky'
                            : entry.status === 'clarify'
                              ? 'gold'
                              : 'neutral'
                      }
                    >
                      {isTa ? entry.actionSummaryTa ?? entry.actionSummary : entry.actionSummary}
                    </StatusLabel>
                  </div>
                  <p className="text-xs text-[#343A36]/80 leading-relaxed">
                    {isTa ? entry.tamilResponse : entry.response}
                  </p>
                  <p className="text-[10px] font-mono text-[#343A36]/55 mt-1">
                    {formatDateTime(entry.timestamp, language)}
                    {' · '}
                    {entry.storage === 'firebase'
                      ? isTa ? 'Firebase' : 'Saved to Firebase'
                      : isTa ? 'மாதிரி தரவு' : 'Demo data'}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};