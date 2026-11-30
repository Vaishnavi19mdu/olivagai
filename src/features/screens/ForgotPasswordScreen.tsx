'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Info } from 'lucide-react';
import { useStore } from '../../data/services/storeContext';
import { t } from '../../lib/i18n/translations';
import { BackButton } from '../../components/ui/BackButton';
import { OliVagaiLockup } from '../../components/ui/OliVagaiLogo';
import { Button, buttonClasses, Card } from '../../components/ui/Primitives';

export const ForgotPasswordScreen: React.FC = () => {
  const { language, setLanguage } = useStore();

  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !email.includes('@')) {
      setError(t(language, 'errInvalidEmail'));
      return;
    }
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 350);
  };

  return (
    <div className={`min-h-screen bg-[#F5EFE3] text-[#263B35] flex flex-col ${language === 'ta' ? 'font-tamil-ui' : ''}`}>
      <header className="border-b border-[#263B35]/12 bg-[#F5EFE3]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BackButton fallbackRoute="/login" variant="header" />
            <Link href="/" aria-label="OliVagai Home">
              <OliVagaiLockup variant="ivory" emblemSize={38} />
            </Link>
          </div>

          <div className="inline-flex items-center p-0.5 rounded-md bg-[#FAF7F0] border border-[#263B35]/16">
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                language === 'en' ? 'bg-[#263B35] text-[#F5EFE3]' : 'text-[#343A36]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('ta')}
              className={`px-2.5 py-1 text-xs font-tamil font-medium rounded transition-colors cursor-pointer ${
                language === 'ta' ? 'bg-[#263B35] text-[#F5EFE3]' : 'text-[#343A36]'
              }`}
            >
              தமிழ்
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-md space-y-5">
          <div className="text-center space-y-1.5">
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#263B35]">
              {t(language, 'forgotTitle')}
            </h1>
            <p className="text-sm text-[#343A36]/85">{t(language, 'forgotSubtitle')}</p>
          </div>

          <Card className="p-6 sm:p-7 space-y-5">
            {submitted ? (
              <div className="text-center space-y-4 py-2">
                <div className="w-12 h-12 rounded-lg bg-[#2AAA8A]/15 text-[#1E7E66] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                </div>
                <h2 className="font-serif text-2xl font-semibold text-[#263B35]">
                  {t(language, 'resetConfirmedTitle')}
                </h2>
                <p className="text-sm text-[#343A36]/85 leading-relaxed">
                  {t(language, 'resetConfirmedBody')}
                </p>
                <div className="pt-2">
                  <Link
                    href="/login"
                    className={buttonClasses({ variant: 'primary', className: 'w-full' })}
                  >
                    {t(language, 'backToLoginLink')}
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <label htmlFor="fp-email" className="block text-xs font-semibold text-[#263B35] mb-1.5">
                    {t(language, 'emailLabel')}
                  </label>
                  <input
                    id="fp-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t(language, 'emailPlaceholder')}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F5EFE3] border border-[#263B35]/20 rounded-md"
                  />
                </div>

                {error && (
                  <p className="text-xs text-[#84382A] bg-[#DCA99A]/28 border border-[#C68674]/45 px-3 py-2 rounded-md">
                    {error}
                  </p>
                )}

                <Button type="submit" variant="primary" className="w-full" disabled={loading}>
                  {loading ? t(language, 'sendingReset') : t(language, 'sendResetBtn')}
                </Button>

                <div className="pt-2 text-center">
                  <Link href="/login" className="text-xs font-semibold text-[#2AAA8A] hover:underline">
                    {t(language, 'backToLoginLink')}
                  </Link>
                </div>
              </form>
            )}
          </Card>

          <div className="p-3.5 rounded-md bg-[#FAF7F0] border border-[#263B35]/12 flex items-start gap-2.5 text-[11px] text-[#343A36]/80 leading-relaxed">
            <Info className="w-4 h-4 text-[#2AAA8A] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t(language, 'authDemoNotice')}</span>
          </div>
        </div>
      </main>
    </div>
  );
};
