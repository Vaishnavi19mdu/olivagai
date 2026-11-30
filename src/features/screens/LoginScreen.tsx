'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, Info } from 'lucide-react';
import { useStore } from '../../data/services/storeContext';
import { t } from '../../lib/i18n/translations';
import { useNavigation } from '../../lib/navigation/NavigationContext';
import { postLoginRoute } from '../../lib/auth/accounts';
import { loginWithEmail } from '../../lib/firebase/auth';
import { BackButton } from '../../components/ui/BackButton';
import { OliVagaiLockup } from '../../components/ui/OliVagaiLogo';
import { Button, Card } from '../../components/ui/Primitives';

export const LoginScreen: React.FC = () => {
  const { navigate } = useNavigation();
  const { language, setLanguage, auth } = useStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [justRegistered, setJustRegistered] = useState(false);

  // After signup, prefill the new account's email (the key is written by SignUpScreen).
  useEffect(() => {
    try {
      const registeredEmail = window.sessionStorage.getItem('olivagai_registered_email');
      if (registeredEmail) {
        setEmail(registeredEmail);
        setPassword('');
        setJustRegistered(true);
        window.sessionStorage.removeItem('olivagai_registered_email');
      }
    } catch {
      // Prefill is a convenience only.
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);

    if (!email.trim() || !email.includes('@')) {
      setError(t(language, 'errInvalidEmail'));
      return;
    }
    if (!password) {
      setError(t(language, 'errInvalidCredentials'));
      return;
    }

    setLoading(true);
    const res = await loginWithEmail(email, password);
    setLoading(false);
    if (!res.ok) {
      setError(t(language, res.errorKey));
      return;
    }
    setPassword('');
    // Staff and Customer go straight to their own workspace; Owner keeps the existing role picker.
    navigate(postLoginRoute(res.value.role));
  };

  return (
    <div className={`min-h-screen bg-[#F5EFE3] text-[#263B35] flex flex-col ${language === 'ta' ? 'font-tamil-ui' : ''}`}>
      <header className="border-b border-[#263B35]/12 bg-[#F5EFE3]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BackButton fallbackRoute="/" variant="header" />
            <Link href="/" aria-label="OliVagai Home">
              <OliVagaiLockup variant="ivory" emblemSize={38} />
            </Link>
          </div>

          <div
            className="inline-flex items-center p-0.5 rounded-md bg-[#FAF7F0] border border-[#263B35]/16"
            role="group"
            aria-label="Language switch"
          >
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
              {t(language, 'loginTitle')}
            </h1>
            <p className="text-sm text-[#343A36]/85">{t(language, 'loginSubtitle')}</p>
          </div>

          <Card className="p-6 sm:p-7 space-y-5">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-semibold text-[#263B35] mb-1.5"
                >
                  {t(language, 'emailLabel')}
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  placeholder={t(language, 'emailPlaceholder')}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F5EFE3] border border-[#263B35]/20 rounded-md text-[#263B35]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-[#263B35]"
                  >
                    {t(language, 'passwordLabel')}
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-[#2AAA8A] hover:underline"
                  >
                    {t(language, 'forgotPasswordLink')}
                  </Link>
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    placeholder={t(language, 'passwordPlaceholder')}
                    className="w-full pl-3.5 pr-16 py-2.5 text-sm bg-[#F5EFE3] border border-[#263B35]/20 rounded-md text-[#263B35]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 text-xs text-[#343A36]/80 hover:text-[#263B35] cursor-pointer"
                    aria-label={showPassword ? t(language, 'hidePassword') : t(language, 'showPassword')}
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showPassword ? t(language, 'hidePassword') : t(language, 'showPassword')}</span>
                  </button>
                </div>
              </div>

              {!error && auth.status === 'signedOut' && auth.errorKey === 'errConfigMissing' && (
                <p role="alert" className="text-xs text-[#84382A]">
                  {t(language, 'errConfigMissing')}
                </p>
              )}

              {justRegistered && !error && (
                <p
                  role="status"
                  className="text-xs text-[#1F6F5A] bg-[#2AAA8A]/12 border border-[#2AAA8A]/35 px-3 py-2 rounded-md"
                >
                  {t(language, 'loginRegisteredNotice')}
                </p>
              )}

              {error && (
                <p className="text-xs text-[#84382A] bg-[#DCA99A]/28 border border-[#C68674]/45 px-3 py-2 rounded-md">
                  {error}
                </p>
              )}

              <Button type="submit" variant="primary" className="w-full" disabled={loading || auth.status === 'loading'}>
                {loading ? t(language, 'loggingIn') : t(language, 'loginButton')}
              </Button>
            </form>

            <div className="pt-3 border-t border-[#263B35]/12 text-center text-xs text-[#343A36]">
              <span>{t(language, 'noAccountPrompt')} </span>
              <Link href="/signup" className="font-semibold text-[#2AAA8A] hover:underline">
                {t(language, 'createAccountLink')}
              </Link>
            </div>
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