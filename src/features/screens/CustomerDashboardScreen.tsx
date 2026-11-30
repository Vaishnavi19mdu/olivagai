'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Award,
  CheckCircle2,
  Download,
  Edit3,
  IndianRupee,
  ReceiptText,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  LOYALTY_REWARDS,
  PERSONAL_OFFERS,
  type Transaction,
} from '../../data/mock/seedData';
import { useStore } from '../../data/services/storeContext';
import { t, tPaymentMethod, tPaymentStatus } from '../../lib/i18n/translations';
import { formatDateTime, formatINR, formatShortDate } from '../../lib/utils/format';
import { Button, buttonClasses, Card, StatusLabel } from '../../components/ui/Primitives';
import { ReceiptPreviewModal } from '../interactions/ReceiptPreviewModal';

export function downloadTextReceipt(txn: Transaction): void {
  const lines = [
    '====================================',
    '        OliVagai (ஒலிவகை)          ',
    '    Kaveri Provision Store          ',
    '  18 South Mada St, Mylapore        ',
    '====================================',
    `Bill No   : ${txn.id}`,
    `Date      : ${new Date(txn.timestamp).toLocaleString('en-IN')}`,
    `Customer  : ${txn.customerName ?? 'Walk-in Customer'}`,
    `Payment   : ${txn.paymentMethod} (${txn.paymentStatus})`,
    '------------------------------------',
    ...txn.items.map(
      (i) => `${i.productName}\n  ${i.quantity} x Rs.${i.unitPrice} = Rs.${i.subtotal}`
    ),
    '------------------------------------',
    `GRAND TOTAL : Rs.${txn.totalAmount.toFixed(2)}`,
    '====================================',
    'Thank you · நன்றி · மீண்டும் வருக',
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `OliVagai-Receipt-${txn.id}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const CustomerDashboardScreen: React.FC = () => {
  const {
    language,
    customers,
    transactions,
    recordCreditPayment,
    updateCustomerProfile,
    redeemLoyaltyReward,
  } = useStore();
  const isTa = language === 'ta';

  // Strictly scoped ONLY to Ravi Kumar's personal records
  const ravi = useMemo(
    () => customers.find((c) => c.id === 'cust-ravi') ?? customers[0],
    [customers]
  );

  const raviTxns = useMemo(
    () => transactions.filter((tx) => tx.customerId === ravi?.id),
    [transactions, ravi]
  );

  const [receiptTxn, setReceiptTxn] = useState<Transaction | null>(null);
  const [payAmount, setPayAmount] = useState('200');
  const [payFeedback, setPayFeedback] = useState<string | null>(null);
  const [rewardFeedback, setRewardFeedback] = useState<string | null>(null);

  const [editingProfile, setEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState(ravi?.name ?? '');
  const [profilePhone, setProfilePhone] = useState(ravi?.phone ?? '');
  const [profileEmail, setProfileEmail] = useState(ravi?.email ?? '');
  const [profileAddress, setProfileAddress] = useState(ravi?.address ?? '');
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    if (ravi) {
      setProfileName(ravi.name);
      setProfilePhone(ravi.phone);
      setProfileEmail(ravi.email);
      setProfileAddress(ravi.address);
    }
  }, [ravi]);

  if (!ravi) return null;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCustomerProfile(ravi.id, {
      name: profileName.trim() || ravi.name,
      phone: profilePhone.trim() || ravi.phone,
      email: profileEmail.trim() || ravi.email,
      address: profileAddress.trim() || ravi.address,
    });
    setEditingProfile(false);
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2500);
  };

  return (
    <div className="space-y-7">
      {/* Customer Header */}
      <div
        data-tour="customer-welcome"
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs uppercase tracking-[0.14em] text-[#2AAA8A] font-semibold">
              {t(language, 'shopIdentityFull')}
            </span>
            <StatusLabel tone="neutral">
              {t(language, 'customerIdLabel')}: {ravi.customerCode}
            </StatusLabel>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#263B35] mt-1">
            {t(language, 'greetingCustomer')}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/transactions" className={buttonClasses({ variant: 'primary', size: 'sm' })}>
            <ReceiptText className="w-4 h-4" aria-hidden="true" />
            <span>{t(language, 'navCustomerBills')}</span>
          </Link>
          <Link href="/customers" className={buttonClasses({ variant: 'outline', size: 'sm' })}>
            <IndianRupee className="w-4 h-4" aria-hidden="true" />
            <span>{t(language, 'navCustomerCredit')}</span>
          </Link>
        </div>
      </div>

      {/* Top Personal Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Card className="p-5">
          <p className="text-xs text-[#343A36]/75">{t(language, 'outstandingCreditTitle')}</p>
          <p
            className={`font-serif text-3xl font-semibold tabular-nums mt-1 ${
              ravi.outstandingCredit > 0 ? 'text-[#84382A]' : 'text-[#2AAA8A]'
            }`}
          >
            {formatINR(ravi.outstandingCredit)}
          </p>
          <p className="text-xs text-[#343A36]/70 mt-1.5">
            {isTa ? ravi.creditDueNoteTa ?? ravi.creditDueNote : ravi.creditDueNote}
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-xs text-[#343A36]/75">{t(language, 'loyaltyPointsTitle')}</p>
          <p className="font-serif text-3xl font-semibold text-[#2AAA8A] tabular-nums mt-1">
            {ravi.loyaltyPoints} {isTa ? 'புள்ளிகள்' : 'pts'}
          </p>
          <p className="text-xs text-[#343A36]/70 mt-1.5">
            {isTa
              ? `கடை வருகைகள்: ${ravi.visitCount}`
              : `${ravi.visitCount} store visits · ${formatINR(ravi.totalSpent)} total`}
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-xs text-[#343A36]/75">{t(language, 'receiptsTitle')}</p>
          <p className="font-serif text-3xl font-semibold text-[#263B35] tabular-nums mt-1">
            {raviTxns.length}
          </p>
          <p className="text-xs text-[#343A36]/70 mt-1.5">
            {isTa ? 'அச்சிட & சேமிக்க தயார்' : 'Available to view, print & save'}
          </p>
        </Card>
      </div>

      {/* 1. Purchase History + 2. Outstanding Credit & 3. Repayment History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <Card data-tour="customer-purchase-history" className="lg:col-span-7 p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="font-serif text-xl font-semibold text-[#263B35]">
              {t(language, 'purchaseHistoryTitle')}
            </h3>
            <Link href="/transactions" className="text-xs font-medium text-[#2AAA8A] hover:underline">
              {isTa ? 'அனைத்து ரசீதுகள்' : 'All Receipts'}
            </Link>
          </div>

          <div className="divide-y divide-[#263B35]/10">
            {raviTxns.map((tx) => (
              <div key={tx.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/transactions/${tx.id}`}
                      className="font-mono text-xs font-semibold text-[#263B35] hover:text-[#2AAA8A] hover:underline"
                    >
                      {tx.id}
                    </Link>
                    <StatusLabel tone={tx.paymentStatus === 'Paid' ? 'emerald' : 'rose'}>
                      {tPaymentMethod(language, tx.paymentMethod)} ·{' '}
                      {tPaymentStatus(language, tx.paymentStatus)}
                    </StatusLabel>
                  </div>
                  <p className="text-xs text-[#343A36]/80 mt-1 truncate">
                    {tx.items
                      .map((i) => `${i.quantity}× ${isTa ? i.tamilName : i.productName}`)
                      .join(', ')}
                  </p>
                  <p className="text-[11px] text-[#343A36]/60 mt-0.5">
                    {formatDateTime(tx.timestamp, language)}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#263B35]">
                    {formatINR(tx.totalAmount)}
                  </span>
                  <Button variant="outline" size="sm" onClick={() => setReceiptTxn(tx)}>
                    {t(language, 'viewReceipt')}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="lg:col-span-5 space-y-6">
          {/* Outstanding Credit + Quick Demo Settlement */}
          <Card data-tour="customer-outstanding-credit" className="p-6">
            <h3 className="font-serif text-xl font-semibold text-[#263B35] mb-1">
              {t(language, 'outstandingCreditTitle')}
            </h3>
            <p className="text-xs text-[#343A36]/75 mb-4">
              {isTa ? ravi.creditDueNoteTa ?? ravi.creditDueNote : ravi.creditDueNote}
            </p>

            {ravi.outstandingCredit > 0 ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={ravi.outstandingCredit}
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    className="w-28 px-3 py-2 text-sm font-mono bg-[#F5EFE3] border border-[#263B35]/20 rounded-md"
                    aria-label="Repayment amount"
                  />
                  <Button
                    type="button"
                    variant="emerald"
                    size="sm"
                    onClick={() => {
                      const amt = Math.max(1, parseInt(payAmount || '0', 10));
                      recordCreditPayment(
                        ravi.id,
                        amt,
                        'UPI',
                        isTa ? 'வாடிக்கையாளர் UPI வரவு (மாதிரி)' : 'Customer portal UPI (Demo)'
                      );
                      setPayFeedback(
                        isTa
                          ? `${formatINR(Math.min(amt, ravi.outstandingCredit))} வரவு பதிவு செய்யப்பட்டது.`
                          : `Recorded ${formatINR(Math.min(amt, ravi.outstandingCredit))} demo repayment.`
                      );
                      window.setTimeout(() => setPayFeedback(null), 2600);
                    }}
                  >
                    {isTa ? 'மாதிரி UPI செலுத்து' : 'Pay via Demo UPI'}
                  </Button>
                </div>
                {payFeedback && <p className="text-xs font-medium text-[#1E7E66]">{payFeedback}</p>}
              </div>
            ) : (
              <StatusLabel tone="emerald">
                {isTa ? 'கடன் நிலுவை இல்லை' : 'All dues cleared'}
              </StatusLabel>
            )}
          </Card>

          {/* Repayment History */}
          <Card data-tour="customer-repayment-history" className="p-6">
            <h3 className="font-serif text-xl font-semibold text-[#263B35] mb-3">
              {t(language, 'repaymentHistoryTitle')}
            </h3>
            {ravi.paymentHistory.length === 0 ? (
              <p className="text-xs text-[#343A36]/75">
                {isTa ? 'இதுவரை வரவுகள் இல்லை.' : 'No repayments recorded yet.'}
              </p>
            ) : (
              <div className="divide-y divide-[#263B35]/10">
                {ravi.paymentHistory.map((p) => (
                  <div key={p.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <p className="font-medium text-[#263B35]">
                        {isTa ? p.noteTa ?? p.note : p.note}
                      </p>
                      <p className="text-[11px] text-[#343A36]/65">
                        {formatShortDate(p.date, language)} · {tPaymentMethod(language, p.method)}
                      </p>
                    </div>
                    <span className="font-mono font-semibold text-[#1E7E66] tabular-nums">
                      +{formatINR(p.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* 4. Receipts + 5. Customer Profile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <Card data-tour="customer-receipts" className="lg:col-span-7 p-6">
          <h3 className="font-serif text-xl font-semibold text-[#263B35] mb-4">
            {t(language, 'receiptsTitle')}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {raviTxns.map((tx) => (
              <div
                key={`rec-${tx.id}`}
                className="p-4 rounded-md bg-[#F5EFE3] border border-[#263B35]/12 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/transactions/${tx.id}`}
                      className="font-mono text-xs font-semibold text-[#263B35] hover:text-[#2AAA8A] hover:underline"
                    >
                      {tx.id}
                    </Link>
                    <span className="font-mono text-sm font-semibold text-[#263B35] tabular-nums">
                      {formatINR(tx.totalAmount)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#343A36]/70 mt-1">
                    {formatDateTime(tx.timestamp, language)} · {tPaymentMethod(language, tx.paymentMethod)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => setReceiptTxn(tx)}
                  >
                    <ReceiptText className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t(language, 'viewReceipt')}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => downloadTextReceipt(tx)}
                    aria-label={`${t(language, 'downloadReceipt')} ${tx.id}`}
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t(language, 'downloadReceipt')}</span>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card data-tour="customer-profile" className="lg:col-span-5 p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#2AAA8A]" aria-hidden="true" />
              <h3 className="font-serif text-xl font-semibold text-[#263B35]">
                {t(language, 'customerProfileTitle')}
              </h3>
            </div>
            {!editingProfile && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditingProfile(true)}
              >
                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t(language, 'editProfileBtn')}</span>
              </Button>
            )}
          </div>

          {editingProfile ? (
            <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#263B35] mb-1">
                  {t(language, 'fullNameLabel')}
                </label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F5EFE3] border border-[#263B35]/20 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#263B35] mb-1">
                  {t(language, 'phoneLabel')}
                </label>
                <input
                  type="tel"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F5EFE3] border border-[#263B35]/20 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#263B35] mb-1">
                  {t(language, 'emailLabel')}
                </label>
                <input
                  type="email"
                  value={profileEmail}
                  onChange={(e) => setProfileEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F5EFE3] border border-[#263B35]/20 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#263B35] mb-1">
                  {isTa ? 'முகவரி' : 'Address'}
                </label>
                <input
                  type="text"
                  value={profileAddress}
                  onChange={(e) => setProfileAddress(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F5EFE3] border border-[#263B35]/20 rounded-md"
                />
              </div>
              <div className="flex items-center gap-2 pt-1">
                <Button type="submit" variant="primary" size="sm">
                  {t(language, 'saveProfileBtn')}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditingProfile(false)}
                >
                  {t(language, 'cancel')}
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1.5 border-b border-[#263B35]/10">
                <span className="text-[#343A36]/70">{t(language, 'fullNameLabel')}</span>
                <span className="font-semibold text-[#263B35]">
                  {ravi.name} ({ravi.tamilName})
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#263B35]/10">
                <span className="text-[#343A36]/70">{t(language, 'customerIdLabel')}</span>
                <span className="font-mono font-semibold text-[#263B35]">{ravi.customerCode}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#263B35]/10">
                <span className="text-[#343A36]/70">{t(language, 'phoneLabel')}</span>
                <span className="font-mono text-[#263B35]">{ravi.phone}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#263B35]/10">
                <span className="text-[#343A36]/70">{t(language, 'emailLabel')}</span>
                <span className="text-[#263B35]">{ravi.email}</span>
              </div>
              <div className="py-1.5">
                <span className="text-[#343A36]/70 block mb-0.5">
                  {isTa ? 'முகவரி' : 'Address'}
                </span>
                <span className="text-[#263B35]">{ravi.address}</span>
              </div>
              {profileSaved && (
                <p className="inline-flex items-center gap-1.5 text-xs text-[#1E7E66] font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{isTa ? 'சுயவிவரம் சேமிக்கப்பட்டது' : 'Demo profile updated.'}</span>
                </p>
              )}
            </div>
          )}
        </Card>
      </div>

      {/* 6. Loyalty Points & Rewards + 7. Personalised Offers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <Card data-tour="customer-loyalty" className="lg:col-span-6 p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#D9A84E]" aria-hidden="true" />
              <h3 className="font-serif text-xl font-semibold text-[#263B35]">
                {t(language, 'loyaltyPointsTitle')}
              </h3>
            </div>
            <StatusLabel tone="gold">
              {ravi.loyaltyPoints} {isTa ? 'புள்ளிகள்' : 'pts'}
            </StatusLabel>
          </div>

          {rewardFeedback && (
            <p className="text-xs font-medium text-[#1E7E66] bg-[#2AAA8A]/10 px-3 py-2 rounded-md mb-3">
              {rewardFeedback}
            </p>
          )}

          <div className="space-y-3">
            {LOYALTY_REWARDS.map((rew) => {
              const canRedeem = ravi.loyaltyPoints >= rew.pointsRequired;
              return (
                <div
                  key={rew.id}
                  className="p-3.5 rounded-md bg-[#F5EFE3] border border-[#263B35]/12 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#263B35]">
                      {isTa ? rew.titleTa : rew.title}
                    </p>
                    <p className="text-[11px] text-[#343A36]/75 mt-0.5">
                      {isTa ? rew.descriptionTa : rew.description}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant={canRedeem ? 'primary' : 'outline'}
                    disabled={!canRedeem}
                    onClick={() => {
                      const ok = redeemLoyaltyReward(
                        ravi.id,
                        rew.pointsRequired,
                        isTa ? rew.titleTa : rew.title
                      );
                      if (ok) {
                        setRewardFeedback(
                          isTa
                            ? `${rew.titleTa} பெறப்பட்டது (${rew.pointsRequired} புள்ளிகள்).`
                            : `Claimed "${rew.title}" using ${rew.pointsRequired} demo points.`
                        );
                        window.setTimeout(() => setRewardFeedback(null), 3000);
                      }
                    }}
                  >
                    {t(language, 'redeemBtn')} ({rew.pointsRequired})
                  </Button>
                </div>
              );
            })}
          </div>
        </Card>

        <Card data-tour="customer-offers" className="lg:col-span-6 p-6 bg-[#B9A8D0]/14 border-[#9D89BA]/35">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#4D3B6E]" aria-hidden="true" />
              <h3 className="font-serif text-xl font-semibold text-[#263B35]">
                {t(language, 'personalisedOffersTitle')}
              </h3>
            </div>
            <StatusLabel tone="lilac">{t(language, 'demoSuggestionsLabel')}</StatusLabel>
          </div>

          <div className="space-y-3">
            {PERSONAL_OFFERS.map((offer) => (
              <div
                key={offer.id}
                className="p-3.5 rounded-md bg-[#FAF7F0] border border-[#9D89BA]/30 flex items-start justify-between gap-3"
              >
                <div>
                  <p className="text-xs font-semibold text-[#263B35]">
                    {isTa ? offer.titleTa : offer.title}
                  </p>
                  <p className="text-[11px] text-[#343A36]/80 mt-0.5 leading-relaxed">
                    {isTa ? offer.detailTa : offer.detail}
                  </p>
                </div>
                <StatusLabel tone="lilac">{isTa ? offer.tagTa : offer.tag}</StatusLabel>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <ReceiptPreviewModal transaction={receiptTxn} onClose={() => setReceiptTxn(null)} />
    </div>
  );
};
