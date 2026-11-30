'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowLeftRight,
  Bell,
  Check,
  CheckCheck,
  Compass,
  LayoutDashboard,
  LogOut,
  Mic,
  Package,
  ReceiptText,
  ShoppingCart,
  Sparkles,
  UserCircle2,
  Users,
} from 'lucide-react';
import { useStore } from '../../data/services/storeContext';
import { t } from '../../lib/i18n/translations';
import { formatDateTime } from '../../lib/utils/format';
import {
  normalizeRoutePath,
  stripRolePrefix,
  useNavigation,
} from '../../lib/navigation/NavigationContext';
import { BackButton } from '../ui/BackButton';
import { OliVagaiEmblem } from '../ui/OliVagaiLogo';
import { getNavItemsForRole, type NavItemConfig } from './navigation';

function renderMobileIcon(name: NavItemConfig['iconName'], active: boolean) {
  const cls = `w-4 h-4 ${active ? 'text-[#2AAA8A]' : 'text-[#343A36]/75'}`;
  switch (name) {
    case 'dashboard':
      return <LayoutDashboard className={cls} aria-hidden="true" />;
    case 'billing':
      return <ShoppingCart className={cls} aria-hidden="true" />;
    case 'voice':
      return <Mic className={cls} aria-hidden="true" />;
    case 'inventory':
      return <Package className={cls} aria-hidden="true" />;
    case 'customers':
      return <Users className={cls} aria-hidden="true" />;
    case 'transactions':
      return <ReceiptText className={cls} aria-hidden="true" />;
    case 'intelligence':
      return <Sparkles className={cls} aria-hidden="true" />;
  }
}

export const MobileHeader: React.FC = () => {
  const pathname = usePathname();
  const { navigate } = useNavigation();
  const {
    role,
    language,
    setLanguage,
    reopenOnboarding,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    logoutDemo,
  } = useStore();

  const isTa = language === 'ta';
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const handleStartTour = () => {
    setMenuOpen(false);
    setAlertsOpen(false);
    if (stripRolePrefix(pathname) !== '/dashboard') {
      navigate('/dashboard');
    }
    reopenOnboarding();
  };

  return (
    <header className="lg:hidden sticky top-0 z-40 h-14 px-3.5 bg-[#F5EFE3]/95 backdrop-blur-xs border-b border-[#263B35]/12 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 shrink-0">
        <BackButton variant="icon" />

        <Link
          href="/dashboard"
          onClick={(e) => {
            if (normalizeRoutePath(pathname) === '/dashboard') e.preventDefault();
          }}
          className="inline-flex items-center gap-2 shrink-0"
        >
          <OliVagaiEmblem variant="ivory" size={26} compact />
          <span className="font-serif text-lg font-semibold text-[#263B35] whitespace-nowrap">
            OliVagai
          </span>
        </Link>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={handleStartTour}
          className="p-2 rounded-md bg-[#FAF7F0] border border-[#263B35]/18 text-[#2AAA8A] cursor-pointer"
          aria-label={t(language, 'guidedTour')}
        >
          <Compass className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setLanguage(language === 'en' ? 'ta' : 'en')}
          className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-[#FAF7F0] border border-[#263B35]/18 text-[#263B35] cursor-pointer whitespace-nowrap"
        >
          {language === 'en' ? 'தமிழ்' : 'EN'}
        </button>

        {/* Mobile Alerts Trigger */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setAlertsOpen((o) => !o);
              setMenuOpen(false);
            }}
            className="relative p-2 rounded-md bg-[#FAF7F0] border border-[#263B35]/18 text-[#263B35] cursor-pointer"
            aria-label={t(language, 'notifications')}
            aria-expanded={alertsOpen}
          >
            <Bell className="w-4 h-4 text-[#2AAA8A]" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#263B35] text-[#FCCF7B] text-[10px] font-mono flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {alertsOpen && (
            <div className="absolute right-0 mt-2 w-76 bg-[#FAF7F0] border border-[#263B35]/18 rounded-lg shadow-lg z-50 overflow-hidden">
              <div className="px-3.5 py-2 bg-[#F5EFE3] border-b border-[#263B35]/12 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#263B35]">
                  {t(language, 'notifications')}
                </span>
                <div className="flex items-center gap-2.5">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-[11px] text-[#2AAA8A] font-medium cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5 inline mr-0.5" />
                      {t(language, 'markAllRead')}
                    </button>
                  )}
                  {notifications.length > 0 && (
                    <button
                      type="button"
                      onClick={clearNotifications}
                      className="text-[11px] text-[#343A36]/75 cursor-pointer"
                    >
                      {t(language, 'clearAll')}
                    </button>
                  )}
                </div>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-[#263B35]/10">
                {notifications.length === 0 ? (
                  <p className="p-3.5 text-xs text-[#343A36]/70">{t(language, 'noAlerts')}</p>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className={`p-3 ${n.read ? 'opacity-70' : ''}`}>
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-[#263B35]">
                          {isTa ? n.titleTa : n.title}
                        </p>
                        {!n.read && (
                          <button
                            type="button"
                            onClick={() => markNotificationRead(n.id)}
                            className="text-[10px] text-[#2AAA8A] shrink-0 cursor-pointer"
                          >
                            <Check className="w-3 h-3 inline" /> {t(language, 'markRead')}
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] text-[#343A36]/80 mt-0.5">
                        {isTa ? n.detailTa : n.detail}
                      </p>
                      <p className="text-[10px] font-mono text-[#343A36]/55 mt-0.5">
                        {formatDateTime(n.timestamp, language)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Mobile Profile Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setMenuOpen((o) => !o);
              setAlertsOpen(false);
            }}
            className="p-2 rounded-md bg-[#FAF7F0] border border-[#263B35]/18 text-[#263B35] cursor-pointer"
            aria-label="Profile Menu"
            aria-expanded={menuOpen}
          >
            <UserCircle2 className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-[#FAF7F0] border border-[#263B35]/18 rounded-lg shadow-lg z-50 overflow-hidden text-xs">
              <div className="px-3.5 py-2.5 bg-[#F5EFE3] border-b border-[#263B35]/12">
                <p className="font-semibold text-[#263B35]">
                  {role === 'owner'
                    ? isTa
                      ? 'சுந்தரராஜன்'
                      : 'Sundararajan'
                    : role === 'staff'
                      ? isTa
                        ? 'கவிதா'
                        : 'Kavitha'
                      : isTa
                        ? 'ரவி குமார்'
                        : 'Ravi Kumar'}
                </p>
                <p className="text-[11px] text-[#2AAA8A]">{t(language, 'shopName')}</p>
              </div>
              <div className="p-1.5 space-y-0.5">
                <button
                  type="button"
                  onClick={handleStartTour}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded text-[#263B35] hover:bg-[#F5EFE3] cursor-pointer text-left"
                >
                  <Compass className="w-3.5 h-3.5 text-[#2AAA8A]" />
                  <span>{t(language, 'restartGuidedTour')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate('/roles');
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded text-[#263B35] hover:bg-[#F5EFE3] cursor-pointer text-left"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5 text-[#D9A84E]" />
                  <span>{t(language, 'switchWorkspace')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    logoutDemo();
                    navigate('/login');
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded text-[#84382A] hover:bg-[#DCA99A]/20 cursor-pointer text-left font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t(language, 'signOut')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export const MobileBottomNav: React.FC = () => {
  const pathname = usePathname();
  const { role, language } = useStore();
  const navItems = getNavItemsForRole(role);
  const currentNorm = normalizeRoutePath(pathname);
  const currentStripped = stripRolePrefix(pathname);

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FAF7F0]/95 backdrop-blur-xs border-t border-[#263B35]/14 px-1 py-1.5 flex items-center justify-around"
    >
      {navItems.map((item) => {
        const isActive =
          currentStripped === item.href || currentStripped.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={(e) => {
              if (currentNorm === item.href) e.preventDefault();
            }}
            className={`flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-md min-w-[48px] min-h-[44px] transition-colors ${
              isActive ? 'text-[#263B35] font-semibold' : 'text-[#343A36]/75'
            }`}
          >
            {renderMobileIcon(item.iconName, isActive)}
            <span className="text-[10px] leading-tight truncate max-w-[58px]">
              {t(language, item.labelKey).split(' ')[0]}
            </span>
          </Link>
        );
      })}
    </nav>
  );
};
