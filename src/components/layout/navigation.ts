import type { UserRole } from '../../data/mock/seedData';
import type { TranslationKey } from '../../lib/i18n/translations';

export type WorkspaceRoute =
  | '/dashboard'
  | '/billing'
  | '/voice'
  | '/inventory'
  | '/customers'
  | '/transactions'
  | '/intelligence';

export interface NavItemConfig {
  href: WorkspaceRoute;
  labelKey: TranslationKey;
  iconName:
    | 'dashboard'
    | 'billing'
    | 'voice'
    | 'inventory'
    | 'customers'
    | 'transactions'
    | 'intelligence';
}

export function getNavItemsForRole(role: UserRole | null): NavItemConfig[] {
  if (role === 'customer') {
    return [
      { href: '/dashboard', labelKey: 'navCustomerOverview', iconName: 'dashboard' },
      { href: '/transactions', labelKey: 'navCustomerBills', iconName: 'transactions' },
      { href: '/customers', labelKey: 'navCustomerCredit', iconName: 'customers' },
    ];
  }

  if (role === 'staff') {
    return [
      { href: '/dashboard', labelKey: 'navDashboard', iconName: 'dashboard' },
      { href: '/billing', labelKey: 'navQuickBilling', iconName: 'billing' },
      { href: '/voice', labelKey: 'navVoice', iconName: 'voice' },
      { href: '/inventory', labelKey: 'navInventory', iconName: 'inventory' },
      { href: '/customers', labelKey: 'navCustomers', iconName: 'customers' },
      { href: '/transactions', labelKey: 'navTransactions', iconName: 'transactions' },
    ];
  }

  return [
    { href: '/dashboard', labelKey: 'navDashboard', iconName: 'dashboard' },
    { href: '/voice', labelKey: 'navVoice', iconName: 'voice' },
    { href: '/inventory', labelKey: 'navInventory', iconName: 'inventory' },
    { href: '/customers', labelKey: 'navCustomers', iconName: 'customers' },
    { href: '/transactions', labelKey: 'navTransactions', iconName: 'transactions' },
    { href: '/intelligence', labelKey: 'navIntelligence', iconName: 'intelligence' },
  ];
}

export function isRouteAllowedForRole(role: UserRole | null, pathname: string): boolean {
  if (!role) return false;
  const clean = pathname.replace(/^\/(owner|staff|customer)(?=\/|$)/, '') || '/dashboard';
  if (role === 'owner') return true;
  if (role === 'staff') {
    return !clean.startsWith('/intelligence');
  }
  return (
    clean.startsWith('/dashboard') ||
    clean.startsWith('/transactions') ||
    clean.startsWith('/customers')
  );
}
