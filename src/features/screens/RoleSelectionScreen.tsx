'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, RotateCcw, ShieldCheck, Store, UserCheck } from 'lucide-react';
import type { UserRole } from '../../data/mock/seedData';
import { useStore } from '../../data/services/storeContext';
import { t } from '../../lib/i18n/translations';
import { useNavigation } from '../../lib/navigation/NavigationContext';
import { BackButton } from '../../components/ui/BackButton';
import { OliVagaiLockup } from '../../components/ui/OliVagaiLogo';
import { HeritageStorefrontMotif } from '../../components/ui/ShopIllustrations';
import { Button, Card, StatusLabel } from '../../components/ui/Primitives';

export const RoleSelectionScreen: React.FC = () => {
  const { navigate } = useNavigation();
  const { language, setLanguage, setRole, resetDemoData } = useStore();
  const isTa = language === 'ta';

  const handleEnterRole = (selected: UserRole) => {
    setRole(selected);
    navigate('/dashboard');
  };

  return (
    <div className={`min-h-screen bg-[#F5EFE3] text-[#263B35] flex flex-col ${isTa ? 'font-tamil-ui' : ''}`}>
      <header className="border-b border-[#263B35]/12 bg-[#F5EFE3]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BackButton fallbackRoute="/login" variant="header" />
            <Link href="/" aria-label="OliVagai Home">
              <OliVagaiLockup variant="ivory" emblemSize={40} />
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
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

            <Button type="button" variant="outline" size="sm" onClick={resetDemoData}>
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t(language, 'resetDemo')}</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-10 lg:py-14 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-10">
          <div className="lg:col-span-7">
            <p className="text-xs uppercase tracking-[0.16em] text-[#2AAA8A] font-semibold mb-2.5">
              {t(language, 'shopIdentityFull')}
            </p>
            <h1
              className="font-serif text-4xl sm:text-5xl font-semibold text-[#263B35] leading-[1.1] tracking-tight mb-3"
              style={{ textWrap: 'balance' }}
            >
              {t(language, 'chooseWorkspace')}
            </h1>
            <p className="text-sm sm:text-base text-[#343A36]/90 leading-relaxed max-w-2xl">
              {t(language, 'chooseSubtitle')}
            </p>
          </div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <HeritageStorefrontMotif className="w-full max-w-[330px] h-auto" />
          </div>
        </div>

        {/* Three Distinct Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {/* A. Shop Owner */}
          <Card className="p-6 flex flex-col justify-between hover:border-[#263B35]/38 transition-colors">
            <div>
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="w-10 h-10 rounded-md bg-[#263B35] text-[#FCCF7B] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </div>
                <StatusLabel tone="emerald">{t(language, 'roleOwnerBadge')}</StatusLabel>
              </div>

              <h2 className="font-serif text-2xl font-semibold text-[#263B35] mb-2">
                {t(language, 'roleOwnerTitle')}
              </h2>
              <p className="text-sm text-[#343A36]/90 leading-relaxed mb-5">
                {t(language, 'roleOwnerDesc')}
              </p>

              <ul className="space-y-1.5 text-xs text-[#343A36]/85 border-t border-[#263B35]/10 pt-4 mb-6">
                <li>· {isTa ? 'வணிகப் பலகை & வருமான வரைபடங்கள்' : 'Business Dashboard & Revenue Charts'}</li>
                <li>· {isTa ? 'குரல் உதவியாளர் (English & தமிழ்)' : 'Voice Assistant (English & தமிழ்)'}</li>
                <li>· {isTa ? 'சரக்கு & வாடிக்கையாளர் மேலாண்மை' : 'Inventory and Customer Management'}</li>
                <li>· {isTa ? 'விற்பனை & பரிவர்த்தனை பதிவுகள்' : 'Sales and Transaction Records'}</li>
                <li>· {isTa ? 'GST & பில்லிங் சுருக்கம்' : 'GST and Billing Summary'}</li>
                <li>· {isTa ? 'பண்டிகை & வணிக நுண்ணறிவு' : 'Festival and Business Intelligence'}</li>
              </ul>
            </div>

            <Button
              type="button"
              variant="primary"
              className="w-full justify-between"
              onClick={() => handleEnterRole('owner')}
            >
              <span>{t(language, 'enterWorkspace')}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </Card>

          {/* B. Shop Staff */}
          <Card className="p-6 flex flex-col justify-between hover:border-[#263B35]/38 transition-colors">
            <div>
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="w-10 h-10 rounded-md bg-[#2AAA8A]/18 text-[#263B35] border border-[#2AAA8A]/35 flex items-center justify-center">
                  <Store className="w-5 h-5" aria-hidden="true" />
                </div>
                <StatusLabel tone="sky">{t(language, 'roleStaffBadge')}</StatusLabel>
              </div>

              <h2 className="font-serif text-2xl font-semibold text-[#263B35] mb-2">
                {t(language, 'roleStaffTitle')}
              </h2>
              <p className="text-sm text-[#343A36]/90 leading-relaxed mb-5">
                {t(language, 'roleStaffDesc')}
              </p>

              <ul className="space-y-1.5 text-xs text-[#343A36]/85 border-t border-[#263B35]/10 pt-4 mb-6">
                <li>· {isTa ? 'விரைவு பில்லிங்' : 'Quick Billing'}</li>
                <li>· {isTa ? 'குரல் விற்பனைப் பதிவு' : 'Voice Sales Entry'}</li>
                <li>· {isTa ? 'சரக்கு இருப்புப் பார்வை' : 'Inventory Lookup'}</li>
                <li>· {isTa ? 'சரக்கு இருப்பு மாற்றங்கள்' : 'Stock Adjustments'}</li>
                <li>· {isTa ? 'வாடிக்கையாளர் கடன் சரிபார்ப்பு' : 'Customer Credit Lookup'}</li>
                <li>· {isTa ? 'சமீபத்திய பரிவர்த்தனைகள்' : 'Recent Transactions'}</li>
                <li>· {isTa ? 'உரிமையாளர் நுண்ணறிவு கட்டுப்படுத்தப்பட்டது' : 'Restricted Owner Intelligence'}</li>
              </ul>
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full justify-between"
              onClick={() => handleEnterRole('staff')}
            >
              <span>{t(language, 'enterWorkspace')}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </Card>

          {/* C. Customer */}
          <Card className="p-6 flex flex-col justify-between hover:border-[#263B35]/38 transition-colors">
            <div>
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="w-10 h-10 rounded-md bg-[#DCA99A]/30 text-[#263B35] border border-[#DCA99A]/60 flex items-center justify-center">
                  <UserCheck className="w-5 h-5" aria-hidden="true" />
                </div>
                <StatusLabel tone="rose">{t(language, 'roleCustomerBadge')}</StatusLabel>
              </div>

              <h2 className="font-serif text-2xl font-semibold text-[#263B35] mb-1">
                {t(language, 'roleCustomerTitle')}
              </h2>
              <p className="text-xs font-medium text-[#2AAA8A] mb-2">
                {isTa ? 'மாதிரி கணக்கு: ரவி குமார் (மயிலாப்பூர்)' : 'Demo account: Ravi Kumar (Mylapore)'}
              </p>
              <p className="text-sm text-[#343A36]/90 leading-relaxed mb-5">
                {t(language, 'roleCustomerDesc')}
              </p>

              <ul className="space-y-1.5 text-xs text-[#343A36]/85 border-t border-[#263B35]/10 pt-4 mb-6">
                <li>· {isTa ? 'தனிப்பட்ட கொள்முதல் வரலாறு' : 'Personal Purchase History'}</li>
                <li>· {isTa ? 'நிலுவை கடன் கணக்கு' : 'Outstanding Credit Ledger'}</li>
                <li>· {isTa ? 'திருப்பிச் செலுத்திய வரலாறு' : 'Repayment History'}</li>
                <li>· {isTa ? 'ரசீதுகள்' : 'Receipts'}</li>
                <li>· {isTa ? 'விசுவாசப் புள்ளிகள் & வெகுமதிகள்' : 'Loyalty Points and Rewards'}</li>
                <li>· {isTa ? 'தனிப்பட்ட சலுகைகள்' : 'Personalised Offers'}</li>
              </ul>
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full justify-between"
              onClick={() => handleEnterRole('customer')}
            >
              <span>{t(language, 'enterWorkspace')}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </Card>
        </div>
      </main>

      <footer className="border-t border-[#263B35]/12 py-4 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#343A36]/75">
          <span>
            OliVagai (ஒலிவகை) · {t(language, 'tagline')}
          </span>
          <span>{t(language, 'demoFooterLine')}</span>
        </div>
      </footer>
    </div>
  );
};
