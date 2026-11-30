'use client';

import React, { useState } from 'react';
import type { Customer } from '../../data/mock/seedData';
import { useStore } from '../../data/services/storeContext';
import { t, tPaymentMethod, tPaymentStatus } from '../../lib/i18n/translations';
import { formatDateTime, formatINR, formatShortDate } from '../../lib/utils/format';
import { Button, Modal, StatusLabel } from '../../components/ui/Primitives';

export const CustomerDetailModal: React.FC<{
  customer: Customer | null;
  onClose: () => void;
}> = ({ customer, onClose }) => {
  const { transactions, recordCreditPayment, language } = useStore();
  const isTa = language === 'ta';
  const [payAmount, setPayAmount] = useState('200');
  const [payMethod, setPayMethod] = useState<'Cash' | 'UPI'>('UPI');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  if (!customer) return null;

  const customerTxns = transactions.filter((tx) => tx.customerId === customer.id);

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.max(1, parseInt(payAmount || '0', 10));
    if (!amt || customer.outstandingCredit <= 0) return;
    recordCreditPayment(customer.id, amt, payMethod);
    setSavedNotice(
      isTa
        ? `${formatINR(Math.min(amt, customer.outstandingCredit))} வரவு பதிவு செய்யப்பட்டது.`
        : `Recorded ${formatINR(Math.min(amt, customer.outstandingCredit))} payment.`
    );
    window.setTimeout(() => setSavedNotice(null), 2500);
  };

  return (
    <Modal
      open={Boolean(customer)}
      onClose={onClose}
      title={`${customer.name} · ${customer.tamilName}`}
      subtitle={`${customer.phone} · ${customer.address}`}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-6">
        {/* Top Metrics */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3.5 rounded-md bg-[#F5EFE3] border border-[#263B35]/12">
            <p className="text-[11px] uppercase tracking-wider text-[#343A36]/70">
              {isTa ? 'மொத்த செலவு' : 'Total Spent'}
            </p>
            <p className="font-serif text-xl font-semibold text-[#263B35] tabular-nums mt-0.5">
              {formatINR(customer.totalSpent)}
            </p>
          </div>
          <div className="p-3.5 rounded-md bg-[#F5EFE3] border border-[#263B35]/12">
            <p className="text-[11px] uppercase tracking-wider text-[#343A36]/70">
              {isTa ? 'வருகைகள்' : 'Visits'}
            </p>
            <p className="font-serif text-xl font-semibold text-[#263B35] tabular-nums mt-0.5">
              {customer.visitCount}
            </p>
          </div>
          <div className="p-3.5 rounded-md bg-[#F5EFE3] border border-[#263B35]/12">
            <p className="text-[11px] uppercase tracking-wider text-[#343A36]/70">
              {t(language, 'outstandingCreditTitle')}
            </p>
            <p
              className={`font-serif text-xl font-semibold tabular-nums mt-0.5 ${
                customer.outstandingCredit > 0 ? 'text-[#84382A]' : 'text-[#2AAA8A]'
              }`}
            >
              {formatINR(customer.outstandingCredit)}
            </p>
          </div>
        </div>

        {/* Record Credit Repayment */}
        {customer.outstandingCredit > 0 && (
          <form
            onSubmit={handlePayment}
            className="p-4 rounded-md bg-[#F5EFE3] border border-[#FCCF7B]/60 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#263B35]">
                {t(language, 'recordPayment')}
              </p>
              <button
                type="button"
                onClick={() => setPayAmount(String(customer.outstandingCredit))}
                className="text-xs text-[#2AAA8A] hover:underline cursor-pointer"
              >
                {isTa
                  ? `முழு கடன் (${formatINR(customer.outstandingCredit)})`
                  : `Full Balance (${formatINR(customer.outstandingCredit)})`}
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <input
                type="number"
                min={1}
                max={customer.outstandingCredit}
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                className="w-32 px-3 py-1.5 text-sm font-mono tabular-nums bg-[#FAF7F0] border border-[#263B35]/20 rounded-md"
                aria-label="Payment amount"
              />
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as 'Cash' | 'UPI')}
                className="px-3 py-1.5 text-sm bg-[#FAF7F0] border border-[#263B35]/20 rounded-md"
              >
                <option value="UPI">UPI</option>
                <option value="Cash">{isTa ? 'ரொக்கம் (Cash)' : 'Cash'}</option>
              </select>
              <Button type="submit" variant="emerald" size="sm">
                {isTa ? 'வரவு சேர்' : 'Apply Payment'}
              </Button>
            </div>
            {savedNotice && <p className="text-xs text-[#1E7E66] font-medium">{savedNotice}</p>}
          </form>
        )}

        {/* Recent Purchases */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#343A36]/75 mb-2.5">
            {t(language, 'purchaseHistoryTitle')} ({customerTxns.length})
          </h3>
          {customerTxns.length === 0 ? (
            <p className="text-xs text-[#343A36]/70">
              {isTa ? 'சமீபத்திய பில்கள் இல்லை.' : 'No recent linked bills.'}
            </p>
          ) : (
            <div className="divide-y divide-[#263B35]/10 border border-[#263B35]/12 rounded-md bg-[#F5EFE3]/60">
              {customerTxns.map((tx) => (
                <div key={tx.id} className="px-4 py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#263B35] font-mono">
                      {tx.id} · {formatDateTime(tx.timestamp, language)}
                    </p>
                    <p className="text-xs text-[#343A36]/80 mt-0.5">
                      {tx.items
                        .map(
                          (i) =>
                            `${i.quantity}× ${(isTa ? i.tamilName : i.productName).split(' (')[0]}`
                        )
                        .join(', ')}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-mono font-semibold text-[#263B35] tabular-nums">
                      {formatINR(tx.totalAmount)}
                    </p>
                    <StatusLabel tone={tx.paymentStatus === 'Paid' ? 'emerald' : 'rose'}>
                      {tPaymentMethod(language, tx.paymentMethod)} ·{' '}
                      {tPaymentStatus(language, tx.paymentStatus)}
                    </StatusLabel>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Credit Payment History */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#343A36]/75 mb-2.5">
            {t(language, 'repaymentHistoryTitle')} ({customer.paymentHistory.length})
          </h3>
          {customer.paymentHistory.length === 0 ? (
            <p className="text-xs text-[#343A36]/70">
              {isTa ? 'இதுவரை கடன் வரவுகள் இல்லை.' : 'No credit repayments recorded yet.'}
            </p>
          ) : (
            <div className="divide-y divide-[#263B35]/10 border border-[#263B35]/12 rounded-md bg-[#F5EFE3]/60">
              {customer.paymentHistory.map((p) => (
                <div key={p.id} className="px-4 py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#263B35]">
                      {isTa ? p.noteTa ?? p.note : p.note}
                    </p>
                    <p className="text-[11px] text-[#343A36]/70">
                      {formatShortDate(p.date, language)} · {tPaymentMethod(language, p.method)}
                    </p>
                  </div>
                  <span className="text-sm font-mono font-semibold text-[#1E7E66] tabular-nums">
                    +{formatINR(p.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
