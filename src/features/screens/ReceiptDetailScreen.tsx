'use client';

import React, { useMemo } from 'react';
import { Download, Printer, ReceiptText, ShieldAlert } from 'lucide-react';
import { useStore } from '../../data/services/storeContext';
import { t, tActor, tPaymentMethod, tPaymentStatus } from '../../lib/i18n/translations';
import { formatDateTime, formatINR } from '../../lib/utils/format';
import { BackButton } from '../../components/ui/BackButton';
import { OliVagaiLockup } from '../../components/ui/OliVagaiLogo';
import { Button, Card, StatusLabel } from '../../components/ui/Primitives';
import { downloadTextReceipt } from './CustomerDashboardScreen';

export const ReceiptDetailScreen: React.FC<{ transactionId: string }> = ({ transactionId }) => {
  const { role, language, transactions } = useStore();
  const isTa = language === 'ta';

  const transaction = useMemo(
    () => transactions.find((tx) => tx.id === transactionId) ?? null,
    [transactions, transactionId]
  );

  const isRestrictedCustomerView =
    role === 'customer' && transaction && transaction.customerId !== 'cust-ravi';

  if (!transaction || isRestrictedCustomerView) {
    return (
      <Card className="max-w-lg mx-auto my-10 p-8 text-center space-y-4">
        {isRestrictedCustomerView ? (
          <ShieldAlert className="w-8 h-8 text-[#84382A] mx-auto" aria-hidden="true" />
        ) : (
          <ReceiptText className="w-8 h-8 text-[#263B35]/60 mx-auto" aria-hidden="true" />
        )}
        <h2 className="font-serif text-2xl font-semibold text-[#263B35]">
          {isRestrictedCustomerView
            ? isTa
              ? 'இந்த ரசீது உங்கள் கணக்கிற்கு உரியதல்ல'
              : 'Receipt Not in Your Account'
            : isTa
              ? 'ரசீது கிடைக்கவில்லை'
              : 'Receipt Not Found'}
        </h2>
        <p className="text-sm text-[#343A36]/80">
          {isRestrictedCustomerView
            ? isTa
              ? 'உங்கள் தனிப்பட்ட வாடிக்கையாளர் ரசீதுகளை மட்டுமே பார்க்க முடியும்.'
              : 'In Customer view, only Ravi Kumar’s receipts are accessible.'
            : isTa
              ? 'கோரிய ரசீது எண் கடைப் பதிவேட்டில் இல்லை.'
              : 'The requested receipt ID could not be found in the store ledger.'}
        </p>
        <div className="flex justify-center">
          <BackButton fallbackRoute="/transactions" variant="primary" />
        </div>
      </Card>
    );
  }

  const customerLabel = transaction.customerName
    ? isTa
      ? transaction.customerNameTa ?? transaction.customerName
      : transaction.customerName
    : t(language, 'walkInCustomer');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 no-print">
        <div className="space-y-2">
          <BackButton fallbackRoute="/transactions" variant="inline" />

          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#263B35]">
              {t(language, 'receiptDetailsTitle')} · {transaction.id}
            </h2>
            <StatusLabel tone={transaction.paymentStatus === 'Paid' ? 'emerald' : 'rose'}>
              {tPaymentMethod(language, transaction.paymentMethod)} ·{' '}
              {tPaymentStatus(language, transaction.paymentStatus)}
            </StatusLabel>
          </div>
          <p className="text-sm text-[#343A36]/80">
            {formatDateTime(transaction.timestamp, language)} · {customerLabel}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => downloadTextReceipt(transaction)}
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{t(language, 'downloadReceipt')}</span>
          </Button>
          <Button type="button" variant="primary" size="sm" onClick={() => window.print()}>
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>{t(language, 'printReceipt')}</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-7 p-6 space-y-5 no-print">
          <h3 className="font-serif text-xl font-semibold text-[#263B35]">
            {isTa ? 'பில் விவரங்கள்' : 'Itemised Breakdown'}
          </h3>

          <div className="divide-y divide-[#263B35]/10 border border-[#263B35]/12 rounded-md bg-[#F5EFE3]/60">
            {transaction.items.map((item) => (
              <div key={item.productId} className="px-4 py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[#263B35]">
                    {isTa ? item.tamilName : item.productName}
                  </p>
                  <p className="text-xs text-[#343A36]/70">
                    {item.quantity} × {formatINR(item.unitPrice)}
                  </p>
                </div>
                <span className="font-mono font-semibold tabular-nums text-sm text-[#263B35]">
                  {formatINR(item.subtotal)}
                </span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2 border-t border-[#263B35]/12 text-xs">
            <div>
              <span className="text-[#343A36]/70 block">{isTa ? 'பதிவு செய்தவர்' : 'Handled By'}</span>
              <span className="font-semibold text-[#263B35] mt-0.5 block">
                {tActor(language, transaction.handledBy)}
              </span>
            </div>
            <div>
              <span className="text-[#343A36]/70 block">{isTa ? 'வழி' : 'Channel'}</span>
              <span className="font-semibold text-[#263B35] mt-0.5 block">
                {transaction.source === 'Voice'
                  ? isTa
                    ? 'குரல் உதவியாளர்'
                    : 'Voice Co-Pilot'
                  : isTa
                    ? 'கவுண்டர்'
                    : 'Counter'}
              </span>
            </div>
            <div>
              <span className="text-[#343A36]/70 block">{isTa ? 'மொத்த வரி (GST)' : 'Included GST'}</span>
              <span className="font-mono font-semibold text-[#263B35] tabular-nums mt-0.5 block">
                {formatINR(transaction.gstAmount)}
              </span>
            </div>
          </div>
        </Card>

        {/* Printable 58mm Thermal Receipt Card */}
        <Card className="lg:col-span-5 p-6 flex justify-center">
          <div
            id="olivagai-printable-receipt"
            className="w-full max-w-[320px] bg-[#FAF7F0] border border-dashed border-[#343A36]/40 p-5 text-[#343A36] font-mono text-xs shadow-xs"
          >
            <div className="flex flex-col items-center text-center pb-3 border-b border-dashed border-[#343A36]/35">
              <OliVagaiLockup variant="mono" emblemSize={34} />
              <p className="font-sans font-semibold text-[#343A36] text-xs mt-2.5">
                Kaveri Provision Store · காவேரி மளிகை
              </p>
              <p className="font-sans text-[11px] text-[#343A36]/75">
                18 South Mada St, Mylapore, Chennai
              </p>
            </div>

            <div className="py-2.5 border-b border-dashed border-[#343A36]/35 space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span>{isTa ? 'பில் எண்:' : 'Bill No:'}</span>
                <span className="font-semibold">{transaction.id}</span>
              </div>
              <div className="flex justify-between">
                <span>{isTa ? 'தேதி:' : 'Date:'}</span>
                <span>{formatDateTime(transaction.timestamp, language)}</span>
              </div>
              <div className="flex justify-between">
                <span>{isTa ? 'வாடிக்கையாளர்:' : 'Customer:'}</span>
                <span>{customerLabel}</span>
              </div>
              <div className="flex justify-between">
                <span>{isTa ? 'முறை:' : 'Mode:'}</span>
                <span>
                  {tPaymentMethod(language, transaction.paymentMethod)} (
                  {tPaymentStatus(language, transaction.paymentStatus)})
                </span>
              </div>
            </div>

            <div className="py-2.5 border-b border-dashed border-[#343A36]/35">
              <div className="flex justify-between font-semibold pb-1.5 text-[11px]">
                <span>{isTa ? 'பொருள்' : 'Item'}</span>
                <span>{isTa ? 'அளவு × விலை = தொகை' : 'Qty × Rate = Amt'}</span>
              </div>
              <div className="space-y-1.5">
                {transaction.items.map((item) => (
                  <div key={item.productId} className="space-y-0.5">
                    <div className="font-sans text-[11px] font-medium text-[#343A36]">
                      {isTa ? item.tamilName : item.productName}
                    </div>
                    <div className="flex justify-between text-[11px] tabular-nums text-[#343A36]/85">
                      <span>
                        {item.quantity} × {formatINR(item.unitPrice)}
                      </span>
                      <span className="font-semibold text-[#343A36]">
                        {formatINR(item.subtotal)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="py-3 border-b border-dashed border-[#343A36]/35 flex items-baseline justify-between">
              <span className="font-sans font-semibold text-xs">
                {isTa ? 'மொத்தத் தொகை' : 'GRAND TOTAL'}
              </span>
              <span className="text-base font-bold tabular-nums">
                {formatINR(transaction.totalAmount, true)}
              </span>
            </div>

            <div className="pt-3 text-center space-y-1">
              <p className="font-tamil text-xs font-medium">நன்றி · மீண்டும் வருக</p>
              <p className="font-sans text-[10px] text-[#343A36]/70">
                Thank you · Powered by OliVagai
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
