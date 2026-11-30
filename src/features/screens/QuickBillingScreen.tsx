'use client';

import React from 'react';
import Link from 'next/link';
import { ReceiptText } from 'lucide-react';
import { useStore } from '../../data/services/storeContext';
import { t } from '../../lib/i18n/translations';
import { BackButton } from '../../components/ui/BackButton';
import { buttonClasses } from '../../components/ui/Primitives';
import { QuickBillingPOS } from './QuickBillingPOS';

export const QuickBillingScreen: React.FC = () => {
  const { language } = useStore();
  const isTa = language === 'ta';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <BackButton fallbackRoute="/dashboard" variant="inline" />

          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#263B35]">
            {t(language, 'navQuickBilling')}
          </h2>
          <p className="text-sm text-[#343A36]/80">
            {isTa
              ? 'பொருட்களைத் தேர்ந்தெடுத்து பில் முடித்தவுடன் நேரடியாக ரசீதுப் பக்கத்திற்குச் செல்லும்.'
              : 'Ring up counter bills quickly and open the printable thermal receipt immediately.'}
          </p>
        </div>

        <Link
          href="/transactions"
          className={buttonClasses({ variant: 'outline', size: 'sm' })}
        >
          <ReceiptText className="w-4 h-4" aria-hidden="true" />
          <span>{t(language, 'navTransactions')}</span>
        </Link>
      </div>

      <QuickBillingPOS standalone />
    </div>
  );
};
