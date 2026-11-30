'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Check, User, Users } from 'lucide-react';
import { useStore } from '../../data/services/storeContext';
import { t, type TranslationKey } from '../../lib/i18n/translations';
import { useNavigation } from '../../lib/navigation/NavigationContext';
import { type SelfServiceRole } from '../../lib/auth/accounts';
import { isStrongPassword, registerAccount } from '../../lib/firebase/auth';
import { listActiveStores } from '../../lib/firebase/firestore';
import { isFirebaseConfigured } from '../../lib/firebase/client';
import type { StoreDirectoryEntry } from '../../lib/firebase/types';
import { BackButton } from '../../components/ui/BackButton';
import { OliVagaiLockup } from '../../components/ui/OliVagaiLogo';
import { Button, Card } from '../../components/ui/Primitives';

type Step = 'type' | 'form' | 'success';

interface FormState {
  fullName: string;
  storeName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  storeInviteCode: string;
  customerId: string;
  storeId: string;
}

const EMPTY_FORM: FormState = {
  fullName: '',
  storeName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  storeInviteCode: '',
  customerId: '',
  storeId: '',
};

// Handed to the Login screen so it can prefill the email and show a confirmation.
export const REGISTERED_EMAIL_KEY = 'olivagai_registered_email';

const REDIRECT_DELAY_MS = 2500;

interface RoleCardConfig {
  role: SelfServiceRole;
  titleKey: TranslationKey;
  descKey: TranslationKey;
  featureKeys: TranslationKey[];
  Icon: React.ElementType;
}

const ROLE_CARDS: RoleCardConfig[] = [
  {
    role: 'staff',
    titleKey: 'roleStaffTitle',
    descKey: 'signupStaffDesc',
    featureKeys: [
      'signupStaffFeat1',
      'signupStaffFeat2',
      'signupStaffFeat3',
      'signupStaffFeat4',
      'signupStaffFeat5',
    ],
    Icon: Users,
  },
  {
    role: 'customer',
    titleKey: 'roleCustomerTitle',
    descKey: 'signupCustomerDesc',
    featureKeys: [
      'signupCustomerFeat1',
      'signupCustomerFeat2',
      'signupCustomerFeat3',
      'signupCustomerFeat4',
      'signupCustomerFeat5',
    ],
    Icon: User,
  },
];

const INPUT_CLASS =
  'w-full px-3 py-2 text-sm bg-[#F5EFE3] border border-[#263B35]/20 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2AAA8A]/40 focus:border-[#2AAA8A]';

export const SignUpScreen: React.FC = () => {
  const { navigate } = useNavigation();
  const { language, setLanguage } = useStore();

  const [step, setStep] = useState<Step>('type');
  const [role, setRole] = useState<SelfServiceRole | null>(null);
  // The account type the current form data belongs to. Used to decide when to reset it.
  const [formRole, setFormRole] = useState<SelfServiceRole | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [stores, setStores] = useState<StoreDirectoryEntry[] | null>(null);
  const [storesFailed, setStoresFailed] = useState(false);
  const [outcomeStatus, setOutcomeStatus] = useState<'pending' | 'active'>('active');

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  // Explicitly choosing a different account type replaces the previous selection and clears the form.
  // Going back and re-choosing the same type keeps everything the user typed.
  const handleSelectRole = (next: SelfServiceRole) => {
    if (formRole && formRole !== next) {
      setForm(EMPTY_FORM);
    }
    setError(null);
    setRole(next);
  };

  const handleContinue = () => {
    if (!role) {
      setError(t(language, 'errChooseAccountType'));
      return;
    }
    setError(null);
    setFormRole(role);
    setStep('form');
  };

  const handleBackToType = () => {
    setError(null);
    setStep('type');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    if (!role) {
      setStep('type');
      setError(t(language, 'errChooseAccountType'));
      return;
    }
    if (!form.fullName.trim()) {
      setError(t(language, 'errRequiredName'));
      return;
    }
    if (!form.email.trim() || !form.email.includes('@')) {
      setError(t(language, 'errInvalidEmail'));
      return;
    }
    if (form.phone.replace(/\D/g, '').length < 10) {
      setError(t(language, 'errPhoneInvalid'));
      return;
    }
    if (!isStrongPassword(form.password)) {
      setError(t(language, 'errWeakPassword'));
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError(t(language, 'errPasswordMismatch'));
      return;
    }
    if (role === 'staff') {
      if (!form.storeName.trim()) {
        setError(t(language, 'errRequiredName'));
        return;
      }
      if (!form.storeInviteCode.trim()) {
        setError(t(language, 'errInviteRequired'));
        return;
      }
    } else if (!form.storeId) {
      setError(t(language, 'errStoreRequired'));
      return;
    }

    setSubmitting(true);
    // Only the role chosen in step 1 is sent, and the database rules re-check it.
    // The password goes to Firebase Authentication only; it is never stored by the app.
    const res = await registerAccount({
      role,
      fullName: form.fullName,
      email: form.email,
      phone: form.phone,
      password: form.password,
      invitationCode: role === 'staff' ? form.storeInviteCode : undefined,
      storeNameCheck: role === 'staff' ? form.storeName : undefined,
      storeId: role === 'customer' ? form.storeId : undefined,
      customerRef: role === 'customer' ? form.customerId : undefined,
    });
    setSubmitting(false);

    // A success screen is shown only if the account really was created.
    if (!res.ok) {
      setError(t(language, res.errorKey));
      return;
    }

    // Never keep the password in component state after registration.
    setForm((prev) => ({ ...prev, password: '', confirmPassword: '' }));
    setOutcomeStatus(res.value.status);
    try {
      window.sessionStorage.setItem(REGISTERED_EMAIL_KEY, form.email.trim().toLowerCase());
    } catch {
      // Prefill is a convenience only.
    }
    setStep('success');
  };

  useEffect(() => {
    if (step !== 'success') return;
    const id = window.setTimeout(() => navigate('/login'), REDIRECT_DELAY_MS);
    return () => window.clearTimeout(id);
  }, [step, navigate]);

  // Customers pick their store from the validated store directory (never free text).
  useEffect(() => {
    if (step !== 'form' || role !== 'customer' || stores !== null || !isFirebaseConfigured()) return;
    let cancelled = false;
    // Reading the directory needs a signed-in user; fall back gracefully if rules say no.
    listActiveStores()
      .then((list) => !cancelled && setStores(list))
      .catch(() => {
        if (!cancelled) {
          setStores([]);
          setStoresFailed(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [step, role, stores]);

  const stepLabel = (n: 1 | 2) =>
    `${t(language, 'onboardingStepOf')} ${n} ${t(language, 'onboardingOf')} 2`;

  const renderField = (
    id: string,
    labelKey: TranslationKey,
    value: string,
    onChange: (v: string) => void,
    opts: {
      type?: string;
      placeholderKey?: TranslationKey;
      optional?: boolean;
      autoComplete?: string;
    } = {}
  ) => (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-[#263B35] mb-1">
        {t(language, labelKey)}
        {opts.optional && (
          <span className="ml-1 font-normal text-[#343A36]/70">{t(language, 'optionalTag')}</span>
        )}
      </label>
      <input
        id={id}
        type={opts.type ?? 'text'}
        value={value}
        autoComplete={opts.autoComplete}
        onChange={(e) => onChange(e.target.value)}
        placeholder={opts.placeholderKey ? t(language, opts.placeholderKey) : undefined}
        className={INPUT_CLASS}
      />
    </div>
  );

  return (
    <div
      className={`min-h-screen bg-[#F5EFE3] text-[#263B35] flex flex-col ${
        language === 'ta' ? 'font-tamil-ui' : ''
      }`}
    >
      <header className="border-b border-[#263B35]/12 bg-[#F5EFE3]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BackButton fallbackRoute="/login" variant="header" />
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
        {/* STEP 1: account type */}
        {step === 'type' && (
          <div className="w-full max-w-3xl space-y-6">
            <div className="text-center space-y-1.5">
              <p className="text-xs uppercase tracking-[0.16em] text-[#2AAA8A] font-semibold">
                {stepLabel(1)}
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#263B35]">
                {t(language, 'signupTitle')}
              </h1>
              <p className="text-sm text-[#343A36]/85">{t(language, 'signupSubtitle')}</p>
            </div>

            <div
              role="radiogroup"
              aria-label={t(language, 'signupTitle')}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              {ROLE_CARDS.map(({ role: cardRole, titleKey, descKey, featureKeys, Icon }) => {
                const selected = role === cardRole;
                return (
                  <button
                    key={cardRole}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handleSelectRole(cardRole)}
                    className={`text-left rounded-lg border-2 p-5 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2AAA8A]/50 ${
                      selected
                        ? 'border-[#2AAA8A] bg-[#FAF7F0] shadow-sm'
                        : 'border-[#263B35]/16 bg-[#FAF7F0]/60 hover:border-[#263B35]/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          selected ? 'bg-[#263B35] text-[#FCCF7B]' : 'bg-[#263B35]/8 text-[#263B35]'
                        }`}
                      >
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      {selected ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#263B35] bg-[#FCCF7B] px-2 py-0.5 rounded-full">
                          <Check className="w-3 h-3" aria-hidden="true" />
                          {t(language, 'signupSelected')}
                        </span>
                      ) : (
                        <span className="w-5 h-5 rounded-full border-2 border-[#263B35]/25" aria-hidden="true" />
                      )}
                    </div>

                    <h2 className="font-serif text-xl font-semibold text-[#263B35] mt-4">
                      {t(language, titleKey)}
                    </h2>
                    <p className="text-sm text-[#343A36]/85 mt-1 leading-relaxed">
                      {t(language, descKey)}
                    </p>

                    <ul className="mt-4 space-y-1.5">
                      {featureKeys.map((key) => (
                        <li key={key} className="flex items-center gap-2 text-sm text-[#263B35]">
                          <Check className="w-3.5 h-3.5 text-[#2AAA8A] shrink-0" aria-hidden="true" />
                          <span>{t(language, key)}</span>
                        </li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>

            {error && (
              <p
                role="alert"
                className="text-xs text-[#84382A] bg-[#DCA99A]/28 border border-[#C68674]/45 px-3 py-2 rounded-md"
              >
                {error}
              </p>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-xs text-[#343A36]/75 sm:max-w-sm text-center sm:text-left">
                {t(language, 'signupOwnerNote')}
              </p>
              <Button type="button" variant="primary" onClick={handleContinue} disabled={!role}>
                <span>{t(language, 'signupContinue')}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            </div>

            <div className="pt-3 border-t border-[#263B35]/12 text-center text-xs text-[#343A36]">
              <span>{t(language, 'alreadyAccountPrompt')} </span>
              <Link href="/login" className="font-semibold text-[#2AAA8A] hover:underline">
                {t(language, 'backToLoginLink')}
              </Link>
            </div>
          </div>
        )}

        {/* STEP 2: role-specific registration */}
        {step === 'form' && role && (
          <div className="w-full max-w-lg space-y-5">
            <div className="text-center space-y-1.5">
              <p className="text-xs uppercase tracking-[0.16em] text-[#2AAA8A] font-semibold">
                {stepLabel(2)}
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#263B35]">
                {t(language, role === 'staff' ? 'signupStaffFormTitle' : 'signupCustomerFormTitle')}
              </h1>
            </div>

            <Card className="p-6 sm:p-7 space-y-5">
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {renderField('su-name', 'fullNameLabel', form.fullName, (v) => setField('fullName', v), {
                    placeholderKey: 'fullNamePlaceholder',
                    autoComplete: 'name',
                  })}
                  {role === 'staff' ? (
                    renderField('su-store', 'storeNameLabel', form.storeName, (v) => setField('storeName', v), {
                      placeholderKey: 'storeNamePlaceholder',
                    })
                  ) : (
                    <div>
                      <label htmlFor="su-store-select" className="block text-xs font-semibold text-[#263B35] mb-1">
                        {t(language, 'selectStoreLabel')}
                      </label>
                      <select
                        id="su-store-select"
                        value={form.storeId}
                        onChange={(e) => setField('storeId', e.target.value)}
                        disabled={stores === null || stores.length === 0}
                        className={INPUT_CLASS}
                      >
                        <option value="">
                          {stores === null
                            ? t(language, 'storesLoading')
                            : stores.length === 0
                              ? t(language, 'storesUnavailable')
                              : t(language, 'selectStorePlaceholder')}
                        </option>
                        {(stores ?? []).map((st) => (
                          <option key={st.id} value={st.id}>
                            {st.name}
                            {st.city ? ` · ${st.city}` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {renderField('su-email', 'emailLabel', form.email, (v) => setField('email', v), {
                    type: 'email',
                    placeholderKey: 'emailPlaceholder',
                    autoComplete: 'email',
                  })}
                  {renderField('su-phone', 'phoneLabel', form.phone, (v) => setField('phone', v), {
                    type: 'tel',
                    placeholderKey: 'phonePlaceholder',
                    autoComplete: 'tel',
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {renderField('su-pass', 'passwordLabel', form.password, (v) => setField('password', v), {
                    type: 'password',
                    placeholderKey: 'passwordPlaceholder',
                    autoComplete: 'new-password',
                  })}
                  {renderField(
                    'su-cpass',
                    'confirmPasswordLabel',
                    form.confirmPassword,
                    (v) => setField('confirmPassword', v),
                    {
                      type: 'password',
                      placeholderKey: 'passwordPlaceholder',
                      autoComplete: 'new-password',
                    }
                  )}
                </div>

                {role === 'staff'
                  ? renderField(
                      'su-invite',
                      'storeInviteCodeLabel',
                      form.storeInviteCode,
                      (v) => setField('storeInviteCode', v),
                      { placeholderKey: 'storeInviteCodePlaceholder' }
                    )
                  : renderField(
                      'su-custid',
                      'customerIdLabel',
                      form.customerId,
                      (v) => setField('customerId', v),
                      { placeholderKey: 'customerIdPlaceholder', optional: true }
                    )}

                {storesFailed && role === 'customer' && (
                  <p role="alert" className="text-xs text-[#84382A]">
                    {t(language, 'errNetwork')}
                  </p>
                )}

                {error && (
                  <p
                    role="alert"
                    className="text-xs text-[#84382A] bg-[#DCA99A]/28 border border-[#C68674]/45 px-3 py-2 rounded-md"
                  >
                    {error}
                  </p>
                )}

                <Button type="submit" variant="primary" className="w-full" disabled={submitting}>
                  {submitting ? t(language, 'creatingAccount') : t(language, 'createAccountBtn')}
                </Button>
              </form>

              <div className="pt-3 border-t border-[#263B35]/12 flex flex-wrap items-center justify-between gap-3 text-xs text-[#343A36]">
                <button
                  type="button"
                  onClick={handleBackToType}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#263B35] hover:underline cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  {t(language, 'signupBackToType')}
                </button>
                <Link href="/login" className="font-semibold text-[#2AAA8A] hover:underline">
                  {t(language, 'backToLoginLink')}
                </Link>
              </div>
            </Card>
          </div>
        )}

        {/* STEP 3: success, then login */}
        {step === 'success' && role && (
          <div className="w-full max-w-md" role="status">
            <Card className="p-7 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#2AAA8A]/15 text-[#2AAA8A] flex items-center justify-center mx-auto">
                <Check className="w-6 h-6" aria-hidden="true" />
              </div>
              <h1 className="font-serif text-2xl font-semibold text-[#263B35]">
                {t(language, 'signupSuccessTitle')}
              </h1>
              <p className="text-sm text-[#343A36]/85 leading-relaxed">
                {t(language, outcomeStatus === 'pending' ? 'signupSuccessStaff' : 'signupSuccessCustomer')}
              </p>
              <Button type="button" variant="primary" className="w-full" onClick={() => navigate('/login')}>
                {t(language, 'signupGoToLogin')}
              </Button>
              <p className="text-[11px] text-[#343A36]/70">{t(language, 'signupRedirecting')}</p>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
};