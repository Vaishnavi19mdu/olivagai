'use client';

import React, { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { ShieldAlert } from 'lucide-react';
import { useStore } from '../../data/services/storeContext';
import { t } from '../../lib/i18n/translations';
import {
  getRoleHintFromPathname,
  useNavigation,
} from '../../lib/navigation/NavigationContext';
import { canAccessRole } from '../../lib/auth/accounts';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { MobileBottomNav, MobileHeader } from './MobileNav';
import { isRouteAllowedForRole } from './navigation';
import { Button, Card } from '../ui/Primitives';
import { GuidedOnboardingModal } from '../../features/interactions/GuidedOnboardingModal';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const { navigate } = useNavigation();
  const { role, language, hydrated, auth, sessionUser, setRole, alignRoleSilently } = useStore();
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);

  const roleHint = getRoleHintFromPathname(pathname);
  // A Staff or Customer session may only open its own workspace, whatever the URL says.
  const roleAllowedForSession = !roleHint || canAccessRole(sessionUser, roleHint);

  const signedIn = auth.status === 'signedIn' && !!sessionUser;

  // Not signed in (or the account is pending/suspended): send to login once the session check is done.
  useEffect(() => {
    if (!hydrated || auth.status === 'loading') return;
    if (!signedIn) navigate('/login');
  }, [hydrated, auth.status, signedIn, navigate]);

  useEffect(() => {
    if (!hydrated || !signedIn) return;
    if (!roleAllowedForSession) {
      navigate('/dashboard');
      return;
    }
    if (roleHint) {
      alignRoleSilently(roleHint);
    } else if (!role) {
      setRole('owner');
    }
  }, [hydrated, signedIn, roleHint, roleAllowedForSession, role, alignRoleSilently, setRole, navigate]);

  const activeRole = (roleAllowedForSession ? roleHint : null) ?? role ?? 'owner';
  const allowed = roleAllowedForSession && isRouteAllowedForRole(activeRole, pathname);
  const isTa = language === 'ta';

  // No workspace, and no sample data, is rendered until a validated session exists.
  if (!hydrated || !signedIn) {
    return (
      <div
        className={`min-h-screen bg-[#F5EFE3] text-[#263B35] flex items-center justify-center ${
          isTa ? 'font-tamil-ui' : ''
        }`}
        role="status"
      >
        <p className="text-sm text-[#343A36]/80">{t(language, 'authLoading')}</p>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen bg-[#F5EFE3] text-[#263B35] flex flex-col lg:flex-row ${
        isTa ? 'font-tamil-ui' : ''
      }`}
    >
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
      />

      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <MobileHeader />
        <TopBar />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 pb-24 lg:pb-10 max-w-[1360px] w-full mx-auto">
          {/* Dashboards still read the bundled sample dataset; make that explicit. */}
          <p className="mb-4 text-[11px] text-[#343A36]/80 bg-[#FCCF7B]/30 border border-[#FCCF7B]/70 rounded-md px-3 py-1.5">
            {t(language, 'sampleDataBanner')}
          </p>
          {allowed ? (
            children
          ) : (
            <Card className="max-w-lg mx-auto my-12 p-8 text-center">
              <div className="w-11 h-11 rounded-lg bg-[#DCA99A]/30 text-[#84382A] flex items-center justify-center mx-auto mb-4">
                <ShieldAlert className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="font-serif text-2xl font-semibold text-[#263B35] mb-2">
                {isTa ? 'இந்தப் பாத்திரத்திற்கு அணுகல் இல்லை' : 'Restricted for Current Role'}
              </h2>
              <p className="text-sm text-[#343A36]/85 leading-relaxed mb-6">
                {isTa
                  ? 'இந்தப் திரை கடை உரிமையாளர் அல்லது அங்கீகரிக்கப்பட்ட பாத்திரங்களுக்கு மட்டுமே. உங்கள் பணிச்சூழலுக்குத் திரும்பவும் அல்லது பாத்திரத்தை மாற்றவும்.'
                  : 'This screen is not enabled for your active role. Switch roles at Kaveri Provision Store or return to your workspace.'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Button variant="primary" onClick={() => navigate('/dashboard')}>
                  {isTa ? 'வணிகப் பலகைக்குத் திரும்பு' : 'Return to Workspace'}
                </Button>
                <Button variant="outline" onClick={() => navigate('/roles')}>
                  {t(language, 'switchRole')}
                </Button>
              </div>
            </Card>
          )}
        </main>

        <MobileBottomNav />
      </div>

      <GuidedOnboardingModal />
    </div>
  );
};