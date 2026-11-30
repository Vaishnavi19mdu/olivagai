'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  LayoutDashboard,
  LogOut,
  Mic,
  Package,
  ReceiptText,
  ShoppingCart,
  Sparkles,
  Users,
} from 'lucide-react';
import { useStore } from '../../data/services/storeContext';
import { t } from '../../lib/i18n/translations';
import {
  normalizeRoutePath,
  stripRolePrefix,
  useNavigation,
} from '../../lib/navigation/NavigationContext';
import { OliVagaiEmblem, OliVagaiLockup } from '../ui/OliVagaiLogo';
import { getNavItemsForRole, type NavItemConfig } from './navigation';

function renderIcon(name: NavItemConfig['iconName'], active: boolean) {
  const cls = `w-4 h-4 shrink-0 ${active ? 'text-[#FCCF7B]' : 'text-[#F5EFE3]/75'}`;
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

export const Sidebar: React.FC<{
  collapsed: boolean;
  onToggleCollapse: () => void;
}> = ({ collapsed, onToggleCollapse }) => {
  const pathname = usePathname();
  const { navigate } = useNavigation();
  const { role, language, reopenOnboarding, logoutDemo } = useStore();
  const navItems = getNavItemsForRole(role);
  const currentNorm = normalizeRoutePath(pathname);
  const currentStripped = stripRolePrefix(pathname);

  const roleDisplay =
    role === 'owner'
      ? t(language, 'roleOwnerTitle')
      : role === 'staff'
        ? t(language, 'roleStaffTitle')
        : t(language, 'roleCustomerTitle');

  return (
    <aside
      className={`hidden lg:flex flex-col bg-[#263B35] text-[#F5EFE3] border-r border-[#FCCF7B]/15 shrink-0 transition-all duration-200 ${
        collapsed ? 'w-[78px]' : 'w-[264px]'
      }`}
    >
      {/* Brand Header */}
      <div className="h-18 px-4 border-b border-[#F5EFE3]/12 flex items-center justify-between gap-2">
        {collapsed ? (
          <Link
            href="/dashboard"
            onClick={(e) => {
              if (currentNorm === '/dashboard') e.preventDefault();
            }}
            className="mx-auto"
            aria-label="OliVagai Dashboard"
          >
            <OliVagaiEmblem variant="forest" size={34} compact />
          </Link>
        ) : (
          <Link
            href="/dashboard"
            onClick={(e) => {
              if (currentNorm === '/dashboard') e.preventDefault();
            }}
            className="py-1"
            aria-label="OliVagai Dashboard"
          >
            <OliVagaiLockup variant="forest" emblemSize={38} />
          </Link>
        )}

        <button
          type="button"
          onClick={onToggleCollapse}
          className="p-1.5 rounded-md text-[#F5EFE3]/70 hover:text-[#F5EFE3] hover:bg-[#F5EFE3]/10 transition-colors cursor-pointer"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Store Info Strip */}
      {!collapsed && (
        <div className="px-5 py-4 border-b border-[#F5EFE3]/10">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#FCCF7B]/85 font-medium">
            {roleDisplay}
          </p>
          <p className="text-sm font-medium text-[#F5EFE3] mt-0.5 truncate">
            {t(language, 'shopName')}
          </p>
          <p className="text-xs text-[#F5EFE3]/65 truncate">{t(language, 'shopLocation')}</p>
        </div>
      )}

      {/* Navigation Links */}
      <nav aria-label="Workspace navigation" className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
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
              title={collapsed ? t(language, item.labelKey) : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#2AAA8A]/22 text-[#F5EFE3] border border-[#2AAA8A]/45'
                  : 'text-[#F5EFE3]/80 hover:text-[#F5EFE3] hover:bg-[#F5EFE3]/8 border border-transparent'
              }`}
            >
              {renderIcon(item.iconName, isActive)}
              {!collapsed && <span className="truncate">{t(language, item.labelKey)}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Switch Role, Guided Tour & Sign Out Footer */}
      <div className="p-3 border-t border-[#F5EFE3]/12 space-y-1.5">
        {!collapsed && (
          <div className="flex items-center gap-1.5">
            <Link
              href="/"
              className="flex-1 flex items-center justify-center px-2.5 py-1.5 rounded-md text-[11px] font-medium text-[#F5EFE3]/75 hover:text-[#F5EFE3] hover:bg-[#F5EFE3]/8 transition-colors whitespace-nowrap"
            >
              {t(language, 'backToHome')}
            </Link>
            <button
              type="button"
              onClick={reopenOnboarding}
              className="flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-medium text-[#F5EFE3]/75 hover:text-[#F5EFE3] hover:bg-[#F5EFE3]/8 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Compass className="w-3 h-3 text-[#2AAA8A]" aria-hidden="true" />
              <span>{t(language, 'guidedTour')}</span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => navigate('/roles')}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-md text-xs font-medium bg-[#F5EFE3]/10 text-[#F5EFE3] hover:bg-[#F5EFE3]/18 transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeftRight className="w-3.5 h-3.5 text-[#FCCF7B] shrink-0" aria-hidden="true" />
          {!collapsed && <span>{t(language, 'switchRole')}</span>}
        </button>

        <button
          type="button"
          onClick={() => {
            logoutDemo();
            navigate('/login');
          }}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md text-xs font-medium text-[#F5EFE3]/75 hover:text-[#F5EFE3] hover:bg-[#F5EFE3]/8 transition-colors cursor-pointer whitespace-nowrap"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {!collapsed && <span>{t(language, 'signOut')}</span>}
        </button>
      </div>
    </aside>
  );
};
