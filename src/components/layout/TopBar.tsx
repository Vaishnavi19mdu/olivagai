'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  ArrowLeftRight,
  Bell,
  Check,
  CheckCheck,
  ChevronDown,
  Compass,
  Globe,
  LogOut,
  Settings,
  UserCircle2,
} from 'lucide-react';
import { useStore } from '../../data/services/storeContext';
import { t, type TranslationKey } from '../../lib/i18n/translations';
import { formatDateTime } from '../../lib/utils/format';
import { stripRolePrefix, useNavigation } from '../../lib/navigation/NavigationContext';
import { BackButton } from '../ui/BackButton';
import { Button, Modal } from '../ui/Primitives';

function getPageTitleKey(pathname: string, role: string | null): TranslationKey {
  const clean = stripRolePrefix(pathname);
  if (clean.startsWith('/billing')) return 'navQuickBilling';
  if (clean.startsWith('/voice')) return 'navVoice';
  if (/^\/inventory\/.+/.test(clean)) return 'productDetailsTitle';
  if (clean.startsWith('/inventory')) return 'navInventory';
  if (clean.startsWith('/customers')) {
    return role === 'customer' ? 'navCustomerCredit' : 'navCustomers';
  }
  if (/^\/transactions\/.+/.test(clean)) return 'receiptDetailsTitle';
  if (clean.startsWith('/transactions')) {
    return role === 'customer' ? 'navCustomerBills' : 'navTransactions';
  }
  if (clean.startsWith('/intelligence')) return 'navIntelligence';
  return role === 'customer' ? 'navCustomerOverview' : 'navDashboard';
}

export const TopBar: React.FC = () => {
  const pathname = usePathname();
  const { navigate } = useNavigation();
  const {
    role,
    language,
    setLanguage,
    sessionUser,
    customers,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    reopenOnboarding,
    updateSessionAccount,
    updateCustomerProfile,
    logoutDemo,
  } = useStore();

  const isTa = language === 'ta';
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const alertsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const ravi = useMemo(
    () => customers.find((c) => c.id === 'cust-ravi') ?? customers[0],
    [customers]
  );

  // Account Settings Modal Draft State
  const [draftName, setDraftName] = useState('');
  const [draftStoreName, setDraftStoreName] = useState('');
  const [draftEmail, setDraftEmail] = useState('');
  const [draftPhone, setDraftPhone] = useState('');
  const [draftAddress, setDraftAddress] = useState('');
  const [settingsSaved, setSettingsSaved] = useState(false);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (alertsRef.current && !alertsRef.current.contains(e.target as Node)) {
        setAlertsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAlertsOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const openAccountSettings = () => {
    setProfileOpen(false);
    setSettingsSaved(false);
    if (role === 'customer' && ravi) {
      setDraftName(ravi.name);
      setDraftEmail(ravi.email);
      setDraftPhone(ravi.phone);
      setDraftAddress(ravi.address);
    } else {
      setDraftName(
        role === 'staff'
          ? 'Kavitha'
          : sessionUser?.fullName ?? 'Sundararajan Iyer'
      );
      setDraftStoreName(sessionUser?.storeName ?? 'Kaveri Provision Store');
      setDraftEmail(sessionUser?.email ?? 'sundar@kaveristore.in');
      setDraftPhone(sessionUser?.phone ?? '+91 98400 11223');
    }
    setSettingsOpen(true);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (role === 'customer' && ravi) {
      updateCustomerProfile(ravi.id, {
        name: draftName.trim() || ravi.name,
        email: draftEmail.trim() || ravi.email,
        phone: draftPhone.trim() || ravi.phone,
        address: draftAddress.trim() || ravi.address,
      });
    } else {
      updateSessionAccount({
        fullName: draftName.trim() || sessionUser?.fullName || 'Sundararajan Iyer',
        ...(role === 'owner'
          ? { storeName: draftStoreName.trim() || 'Kaveri Provision Store' }
          : {}),
        email: draftEmail.trim() || sessionUser?.email || 'sundar@kaveristore.in',
        phone: draftPhone.trim() || sessionUser?.phone || '+91 98400 11223',
      });
    }
    setSettingsSaved(true);
    window.setTimeout(() => {
      setSettingsSaved(false);
      setSettingsOpen(false);
    }, 900);
  };

  const handleStartTour = () => {
    setProfileOpen(false);
    setAlertsOpen(false);
    if (stripRolePrefix(pathname) !== '/dashboard') {
      navigate('/dashboard');
    }
    reopenOnboarding();
  };

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const titleKey = getPageTitleKey(pathname, role);
  const profileName =
    role === 'owner'
      ? isTa
        ? 'சுந்தரராஜன்'
        : sessionUser?.fullName?.split(' ')[0] || 'Sundararajan'
      : role === 'staff'
        ? isTa
          ? 'கவிதா'
          : 'Kavitha'
        : isTa
          ? 'ரவி குமார்'
          : ravi?.name ?? 'Ravi Kumar';

  const roleTitle =
    role === 'owner'
      ? t(language, 'roleOwnerTitle')
      : role === 'staff'
        ? t(language, 'roleStaffTitle')
        : t(language, 'roleCustomerTitle');

  const workspaceName =
    role === 'owner' && sessionUser?.storeName
      ? sessionUser.storeName
      : t(language, 'shopName');

  return (
    <>
      <header className="hidden lg:flex h-18 px-8 bg-[#F5EFE3] border-b border-[#263B35]/12 items-center justify-between gap-6 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <BackButton variant="header" />

          <div className="flex items-baseline gap-3 min-w-0">
            <h1 className="font-serif text-2xl font-semibold text-[#263B35] truncate">
              {t(language, titleKey)}
            </h1>
            <span className="text-xs text-[#343A36]/65 whitespace-nowrap">
              {workspaceName}
            </span>
          </div>
        </div>

        <div data-tour="header-controls" className="flex items-center gap-2.5 shrink-0">
          {/* 1. Guided Tour Trigger */}
          <button
            type="button"
            onClick={handleStartTour}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#FAF7F0] border border-[#263B35]/16 text-[#263B35] hover:border-[#263B35]/40 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Compass className="w-3.5 h-3.5 text-[#2AAA8A]" aria-hidden="true" />
            <span>{t(language, 'guidedTour')}</span>
          </button>

          {/* 2. Language Toggle EN / தமிழ் */}
          <div
            className="inline-flex items-center p-0.5 rounded-md bg-[#FAF7F0] border border-[#263B35]/16"
            role="group"
            aria-label={t(language, 'languagePreference')}
          >
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                language === 'en'
                  ? 'bg-[#263B35] text-[#F5EFE3]'
                  : 'text-[#343A36] hover:text-[#263B35]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('ta')}
              className={`px-2.5 py-1 text-xs font-tamil font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                language === 'ta'
                  ? 'bg-[#263B35] text-[#F5EFE3]'
                  : 'text-[#343A36] hover:text-[#263B35]'
              }`}
            >
              தமிழ்
            </button>
          </div>

          {/* 3. Alerts Popover */}
          <div className="relative" ref={alertsRef}>
            <button
              type="button"
              onClick={() => {
                setAlertsOpen((o) => !o);
                setProfileOpen(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#FAF7F0] border border-[#263B35]/16 text-[#263B35] hover:border-[#263B35]/40 transition-colors cursor-pointer whitespace-nowrap"
              aria-expanded={alertsOpen}
              aria-haspopup="true"
            >
              <Bell className="w-3.5 h-3.5 text-[#2AAA8A]" aria-hidden="true" />
              <span>{t(language, 'notifications')}</span>
              {unreadCount > 0 && (
                <span className="font-mono text-[11px] text-[#2AAA8A] font-semibold tabular-nums">
                  ({unreadCount})
                </span>
              )}
            </button>

            {alertsOpen && (
              <div className="absolute right-0 mt-2 w-88 bg-[#FAF7F0] border border-[#263B35]/18 rounded-lg shadow-lg z-50 overflow-hidden">
                <div className="px-4 py-2.5 bg-[#F5EFE3] border-b border-[#263B35]/12 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#263B35]">
                    {t(language, 'notifications')}
                    {unreadCount > 0 ? ` (${unreadCount})` : ''}
                  </span>
                  <div className="flex items-center gap-3">
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2AAA8A] hover:underline cursor-pointer"
                      >
                        <CheckCheck className="w-3 h-3" aria-hidden="true" />
                        <span>{t(language, 'markAllRead')}</span>
                      </button>
                    )}
                    {notifications.length > 0 && (
                      <button
                        type="button"
                        onClick={clearNotifications}
                        className="text-[11px] text-[#343A36]/70 hover:text-[#84382A] hover:underline cursor-pointer"
                      >
                        {t(language, 'clearAll')}
                      </button>
                    )}
                  </div>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-[#263B35]/10">
                  {notifications.length === 0 ? (
                    <p className="p-4 text-xs text-[#343A36]/70">{t(language, 'noAlerts')}</p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-3.5 transition-colors ${
                          !n.read ? 'bg-[#FAF7F0]' : 'bg-[#F5EFE3]/45 opacity-80'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2 min-w-0">
                            {!n.read && (
                              <span
                                className="w-2 h-2 rounded-full bg-[#2AAA8A] mt-1 shrink-0"
                                aria-label={t(language, 'unreadLabel')}
                              />
                            )}
                            <p className="text-xs font-semibold text-[#263B35]">
                              {isTa ? n.titleTa : n.title}
                            </p>
                          </div>
                          {!n.read && (
                            <button
                              type="button"
                              onClick={() => markNotificationRead(n.id)}
                              className="inline-flex items-center gap-1 text-[11px] text-[#2AAA8A] hover:underline shrink-0 cursor-pointer"
                            >
                              <Check className="w-3 h-3" aria-hidden="true" />
                              <span>{t(language, 'markRead')}</span>
                            </button>
                          )}
                        </div>
                        <p className="text-xs text-[#343A36]/80 mt-1">
                          {isTa ? n.detailTa : n.detail}
                        </p>
                        <p className="text-[10px] text-[#343A36]/55 mt-1 font-mono">
                          {formatDateTime(n.timestamp, language)}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 4. Profile Dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setProfileOpen((o) => !o);
                setAlertsOpen(false);
              }}
              aria-expanded={profileOpen}
              aria-haspopup="true"
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md bg-[#FAF7F0] border border-[#263B35]/16 text-[#263B35] hover:border-[#263B35]/40 transition-colors cursor-pointer whitespace-nowrap"
            >
              <UserCircle2 className="w-4 h-4 text-[#263B35]" aria-hidden="true" />
              <span>{profileName}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#343A36]/70 transition-transform ${
                  profileOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-68 bg-[#FAF7F0] border border-[#263B35]/18 rounded-lg shadow-lg z-50 overflow-hidden">
                {/* Identity Summary */}
                <div className="px-4 py-3 bg-[#F5EFE3] border-b border-[#263B35]/12">
                  <p className="text-sm font-semibold text-[#263B35] truncate">{profileName}</p>
                  <p className="text-xs text-[#2AAA8A] font-medium mt-0.5">{roleTitle}</p>
                  <p className="text-[11px] text-[#343A36]/70 truncate mt-0.5">
                    {workspaceName} · {t(language, 'shopLocation')}
                  </p>
                </div>

                {/* Menu Actions */}
                <div className="p-1.5 space-y-0.5 text-xs">
                  <button
                    type="button"
                    onClick={openAccountSettings}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-[#263B35] hover:bg-[#F5EFE3] transition-colors cursor-pointer text-left"
                  >
                    <Settings className="w-3.5 h-3.5 text-[#343A36]/75" aria-hidden="true" />
                    <span>{t(language, 'profileSettings')}</span>
                  </button>

                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-md text-[#263B35]">
                    <span className="inline-flex items-center gap-2.5">
                      <Globe className="w-3.5 h-3.5 text-[#343A36]/75" aria-hidden="true" />
                      <span>{t(language, 'languagePreference')}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setLanguage(isTa ? 'en' : 'ta')}
                      className="px-2 py-0.5 text-[11px] font-medium rounded bg-[#263B35] text-[#F5EFE3] cursor-pointer"
                    >
                      {isTa ? 'English' : 'தமிழ்'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleStartTour}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-[#263B35] hover:bg-[#F5EFE3] transition-colors cursor-pointer text-left"
                  >
                    <Compass className="w-3.5 h-3.5 text-[#2AAA8A]" aria-hidden="true" />
                    <span>{t(language, 'restartGuidedTour')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('/roles');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-[#263B35] hover:bg-[#F5EFE3] transition-colors cursor-pointer text-left"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5 text-[#D9A84E]" aria-hidden="true" />
                    <span>{t(language, 'switchWorkspace')}</span>
                  </button>

                  <div className="my-1 border-t border-[#263B35]/10" />

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      logoutDemo();
                      navigate('/login');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-[#84382A] hover:bg-[#DCA99A]/20 transition-colors cursor-pointer text-left font-medium"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t(language, 'signOut')}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Account Settings Modal */}
      <Modal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title={t(language, 'profileSettings')}
        subtitle={t(language, 'accountSettingsSubtitle')}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-[#263B35] mb-1">
              {t(language, 'fullNameLabel')}
            </label>
            <input
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#F5EFE3] border border-[#263B35]/20 rounded-md"
            />
          </div>

          {role === 'owner' && (
            <div>
              <label className="block font-semibold text-[#263B35] mb-1">
                {t(language, 'storeNameLabel')}
              </label>
              <input
                type="text"
                value={draftStoreName}
                onChange={(e) => setDraftStoreName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#F5EFE3] border border-[#263B35]/20 rounded-md"
              />
            </div>
          )}

          <div>
            <label className="block font-semibold text-[#263B35] mb-1">
              {t(language, 'emailLabel')}
            </label>
            <input
              type="email"
              value={draftEmail}
              onChange={(e) => setDraftEmail(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#F5EFE3] border border-[#263B35]/20 rounded-md"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#263B35] mb-1">
              {t(language, 'phoneLabel')}
            </label>
            <input
              type="tel"
              value={draftPhone}
              onChange={(e) => setDraftPhone(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#F5EFE3] border border-[#263B35]/20 rounded-md"
            />
          </div>

          {role === 'customer' && (
            <div>
              <label className="block font-semibold text-[#263B35] mb-1">
                {isTa ? 'முகவரி' : 'Address'}
              </label>
              <input
                type="text"
                value={draftAddress}
                onChange={(e) => setDraftAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#F5EFE3] border border-[#263B35]/20 rounded-md"
              />
            </div>
          )}

          {settingsSaved && (
            <p className="text-xs font-medium text-[#1E7E66] bg-[#2AAA8A]/10 px-3 py-2 rounded-md">
              {t(language, 'accountSavedNotice')}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-[#263B35]/12">
            <Button type="button" variant="outline" size="sm" onClick={() => setSettingsOpen(false)}>
              {t(language, 'cancel')}
            </Button>
            <Button type="submit" variant="primary" size="sm">
              {t(language, 'save')}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
};
