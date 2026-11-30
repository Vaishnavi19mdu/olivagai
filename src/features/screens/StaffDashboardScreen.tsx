'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  ClipboardCheck,
  Mic,
  Package,
  Search,
  Send,
  Users,
} from 'lucide-react';
import type { Transaction } from '../../data/mock/seedData';
import { useStore } from '../../data/services/storeContext';
import type { VoiceCommandOutcome } from '../../data/services/voiceProcessor';
import { t, tPaymentMethod, tUnit } from '../../lib/i18n/translations';
import { formatDateTime, formatINR, getStockStatus } from '../../lib/utils/format';
import { Button, buttonClasses, Card, StatusLabel } from '../../components/ui/Primitives';
import { ReceiptPreviewModal } from '../interactions/ReceiptPreviewModal';
import { QuickBillingPOS } from './QuickBillingPOS';

export const StaffDashboardScreen: React.FC = () => {
  const {
    language,
    products,
    customers,
    transactions,
    stockAdjustments,
    adjustStock,
    runVoiceCommand,
  } = useStore();
  const isTa = language === 'ta';

  const [receiptTxn, setReceiptTxn] = useState<Transaction | null>(null);

  // Voice Sales Entry State
  const [voiceInput, setVoiceInput] = useState('');
  const [voiceOutcome, setVoiceOutcome] = useState<VoiceCommandOutcome | null>(null);

  // Inventory Lookup State
  const [invSearch, setInvSearch] = useState('');

  // Stock Adjustment Form State
  const [adjProductId, setAdjProductId] = useState<string>('prod-milk');
  const [adjDelta, setAdjDelta] = useState<number>(10);
  const [adjReason, setAdjReason] = useState<string>('');
  const [adjNotice, setAdjNotice] = useState<string | null>(null);

  // Customer Credit Lookup State
  const [creditSearch, setCreditSearch] = useState('');

  const handleQuickVoice = (cmdText: string) => {
    const trimmed = cmdText.trim();
    if (!trimmed) return;
    const outcome = runVoiceCommand(trimmed);
    setVoiceOutcome(outcome);
    setVoiceInput('');
  };

  const handleStockAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjProductId || adjDelta === 0) return;
    const reasonText =
      adjReason.trim() || (isTa ? 'கவுண்டர் இருப்பு சரிசெய்தல்' : 'Counter stock adjustment');
    adjustStock(adjProductId, adjDelta, reasonText, 'Kavitha');
    const prod = products.find((p) => p.id === adjProductId);
    setAdjNotice(
      isTa
        ? `${prod?.tamilName ?? ''} இருப்பு ${adjDelta > 0 ? `+${adjDelta}` : adjDelta} புதுப்பிக்கப்பட்டது.`
        : `Updated ${prod?.name ?? 'stock'} by ${adjDelta > 0 ? `+${adjDelta}` : adjDelta}.`
    );
    setAdjReason('');
    window.setTimeout(() => setAdjNotice(null), 2600);
  };

  const lookupProducts = useMemo(() => {
    const q = invSearch.trim().toLowerCase();
    return products
      .filter(
        (p) => !q || p.name.toLowerCase().includes(q) || p.tamilName.includes(invSearch.trim())
      )
      .slice(0, 6);
  }, [products, invSearch]);

  const lookupCustomers = useMemo(() => {
    const q = creditSearch.trim().toLowerCase();
    return customers.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.tamilName.includes(creditSearch.trim()) ||
        c.phone.includes(q)
    );
  }, [customers, creditSearch]);

  const kavithaActivity = useMemo(() => {
    const txns = transactions
      .filter((tx) => tx.handledBy === 'Kavitha')
      .map((tx) => ({
        id: tx.id,
        title: isTa
          ? `பில் ${tx.id} · ${formatINR(tx.totalAmount)}`
          : `Billed ${tx.id} · ${formatINR(tx.totalAmount)}`,
        sub: `${tPaymentMethod(language, tx.paymentMethod)} · ${
          isTa
            ? tx.customerNameTa ?? tx.customerName ?? t(language, 'walkInCustomer')
            : tx.customerName ?? t(language, 'walkInCustomer')
        }`,
        ts: tx.timestamp,
      }));
    const adjs = stockAdjustments
      .filter((a) => a.staffName === 'Kavitha')
      .map((a) => ({
        id: a.id,
        title: `${(isTa ? a.productNameTa ?? a.productName : a.productName).split(' (')[0]} (${
          a.delta > 0 ? `+${a.delta}` : a.delta
        })`,
        sub: isTa ? a.reasonTa ?? a.reason : a.reason,
        ts: a.timestamp,
      }));
    return [...txns, ...adjs]
      .sort((a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime())
      .slice(0, 5);
  }, [transactions, stockAdjustments, isTa, language]);

  return (
    <div className="space-y-7">
      {/* Staff Counter Header */}
      <div
        data-tour="staff-welcome"
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
      >
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#2AAA8A] font-semibold">
            {t(language, 'roleStaffTitle')} · {t(language, 'shopName')}
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#263B35] mt-1">
            {t(language, 'greetingStaff')}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/voice" className={buttonClasses({ variant: 'emerald', size: 'sm' })}>
            <Mic className="w-4 h-4" aria-hidden="true" />
            <span>{t(language, 'navVoice')}</span>
          </Link>
          <Link href="/inventory" className={buttonClasses({ variant: 'outline', size: 'sm' })}>
            <Package className="w-4 h-4" aria-hidden="true" />
            <span>{t(language, 'navInventory')}</span>
          </Link>
        </div>
      </div>

      {/* Top Row: 1. Quick Billing + 2. Voice Sales Entry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div data-tour="staff-quick-billing" className="lg:col-span-7">
          <QuickBillingPOS onSaleCompleted={(txn) => setReceiptTxn(txn)} />
        </div>

        {/* 2. Voice Sales Entry Widget */}
        <Card
          data-tour="staff-voice-entry"
          className="lg:col-span-5 p-6 flex flex-col justify-between bg-[#FAF7F0]"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Mic className="w-4 h-4 text-[#2AAA8A]" aria-hidden="true" />
                <h3 className="font-serif text-xl font-semibold text-[#263B35]">
                  {t(language, 'voiceSalesEntryTitle')}
                </h3>
              </div>
              <Link
                href="/voice"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#2AAA8A] hover:underline"
              >
                <span>{isTa ? 'முழு திரை' : 'Full Console'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>

            <p className="text-xs text-[#343A36]/80 leading-relaxed">
              {t(language, 'voiceDemoNotice')}
            </p>

            <div className="space-y-2">
              {[
                { text: 'Sold 2 packets of milk for cash', tag: 'EN' },
                { text: 'Add 5 packets of rice to stock.', tag: 'EN' },
                { text: 'அரிசி ஸ்டாக்கில் 5 பாக்கெட் சேர்க்கவும்.', tag: 'தமிழ்' },
              ].map((preset) => (
                <button
                  key={preset.text}
                  type="button"
                  onClick={() => handleQuickVoice(preset.text)}
                  className="w-full text-left px-3 py-2 rounded-md bg-[#F5EFE3] border border-[#263B35]/14 hover:border-[#2AAA8A] text-xs flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span className={preset.tag === 'தமிழ்' ? 'font-tamil text-[#263B35]' : 'text-[#263B35]'}>
                    “{preset.text}”
                  </span>
                  <span className="text-[10px] font-mono text-[#343A36]/65">{preset.tag}</span>
                </button>
              ))}
            </div>

            {voiceOutcome && (
              <div className="p-3 rounded-md bg-[#2AAA8A]/10 border border-[#2AAA8A]/30 space-y-1">
                <p className="text-[11px] font-semibold text-[#1E7E66]">
                  {isTa ? voiceOutcome.actionSummaryTa : voiceOutcome.actionSummary}
                </p>
                <p className="text-xs text-[#263B35]">
                  {isTa ? voiceOutcome.tamilResponse : voiceOutcome.response}
                </p>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleQuickVoice(voiceInput);
            }}
            className="flex gap-2 mt-4 pt-3 border-t border-[#263B35]/12"
          >
            <input
              type="text"
              value={voiceInput}
              onChange={(e) => setVoiceInput(e.target.value)}
              placeholder={t(language, 'voicePlaceholder')}
              className="flex-1 px-3 py-2 text-xs bg-[#F5EFE3] border border-[#263B35]/18 rounded-md text-[#263B35]"
            />
            <Button type="submit" variant="emerald" size="sm">
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
            </Button>
          </form>
        </Card>
      </div>

      {/* Middle Row: 3. Inventory Lookup + 4. Stock Adjustment */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <Card data-tour="staff-inventory-lookup" className="lg:col-span-7 p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="font-serif text-xl font-semibold text-[#263B35]">
              {t(language, 'inventoryLookupTitle')}
            </h3>
            <Link
              href="/inventory"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#2AAA8A] hover:underline"
            >
              <span>{isTa ? 'முழு சரக்கு' : 'Full Inventory'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="relative mb-3">
            <Search
              className="w-4 h-4 text-[#343A36]/60 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={invSearch}
              onChange={(e) => setInvSearch(e.target.value)}
              placeholder={t(language, 'searchProducts')}
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#F5EFE3] border border-[#263B35]/18 rounded-md"
            />
          </div>

          <div className="divide-y divide-[#263B35]/10">
            {lookupProducts.map((p) => {
              const st = getStockStatus(p.quantity, p.reorderLevel);
              return (
                <div key={p.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <Link
                      href={`/inventory/${p.id}`}
                      className="font-medium text-[#263B35] hover:text-[#2AAA8A] hover:underline truncate block"
                    >
                      {isTa ? p.tamilName : p.name}
                    </Link>
                    <p className="text-[#343A36]/70 font-mono">
                      {formatINR(p.sellingPrice)} · {p.quantity} {tUnit(language, p.unit)}
                    </p>
                  </div>
                  <StatusLabel
                    tone={st === 'in-stock' ? 'emerald' : st === 'low-stock' ? 'gold' : 'rose'}
                  >
                    {st === 'in-stock'
                      ? t(language, 'inStock')
                      : st === 'low-stock'
                        ? t(language, 'lowStock')
                        : t(language, 'outOfStock')}
                  </StatusLabel>
                </div>
              );
            })}
          </div>
        </Card>

        {/* 4. Stock Adjustment with Reason */}
        <Card data-tour="staff-stock-adjustment" className="lg:col-span-5 p-6">
          <h3 className="font-serif text-xl font-semibold text-[#263B35] mb-4">
            {t(language, 'stockAdjustmentTitle')}
          </h3>

          <form onSubmit={handleStockAdjustment} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#263B35] mb-1">
                {isTa ? 'பொருளைத் தேர்வு செய்' : 'Select Product'}
              </label>
              <select
                value={adjProductId}
                onChange={(e) => setAdjProductId(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F5EFE3] border border-[#263B35]/18 rounded-md"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {isTa ? p.tamilName : p.name} ({p.quantity})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#263B35] mb-1">
                {isTa ? 'அளவு மாற்றம் (+/-)' : 'Quantity Delta (+/-)'}
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                {[-2, -1, 5, 10, 20].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAdjDelta(val)}
                    className={`px-2.5 py-1.5 text-xs font-mono rounded border cursor-pointer ${
                      adjDelta === val
                        ? 'bg-[#263B35] text-[#F5EFE3] border-[#263B35]'
                        : 'bg-[#F5EFE3] text-[#263B35] border-[#263B35]/18'
                    }`}
                  >
                    {val > 0 ? `+${val}` : val}
                  </button>
                ))}
                <input
                  type="number"
                  value={adjDelta}
                  onChange={(e) => setAdjDelta(parseInt(e.target.value || '0', 10))}
                  className="w-16 px-2 py-1.5 text-xs font-mono bg-[#F5EFE3] border border-[#263B35]/18 rounded text-center"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#263B35] mb-1">
                {isTa ? 'மாற்றக் காரணம்' : 'Adjustment Reason'}
              </label>
              <input
                type="text"
                value={adjReason}
                onChange={(e) => setAdjReason(e.target.value)}
                placeholder={t(language, 'adjustmentReasonPlaceholder')}
                className="w-full px-3 py-2 text-xs bg-[#F5EFE3] border border-[#263B35]/18 rounded-md"
              />
            </div>

            {adjNotice && (
              <p className="text-xs font-medium text-[#1E7E66] bg-[#2AAA8A]/10 px-3 py-2 rounded-md">
                {adjNotice}
              </p>
            )}

            <Button type="submit" variant="primary" size="sm" className="w-full">
              {t(language, 'applyAdjustmentBtn')}
            </Button>
          </form>
        </Card>
      </div>

      {/* Bottom Row: 5. Customer Credit Lookup + 6. Recent Transactions + 7. Personal Staff Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <Card data-tour="staff-credit-lookup" className="p-6">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#DCA99A]" aria-hidden="true" />
              <h3 className="font-serif text-lg font-semibold text-[#263B35]">
                {t(language, 'customerCreditLookupTitle')}
              </h3>
            </div>
            <Link href="/customers" className="text-xs text-[#2AAA8A] hover:underline">
              {isTa ? 'கடன் பக்கம்' : 'Ledger'}
            </Link>
          </div>

          <input
            type="text"
            value={creditSearch}
            onChange={(e) => setCreditSearch(e.target.value)}
            placeholder={t(language, 'searchCustomers')}
            className="w-full px-3 py-1.5 text-xs bg-[#F5EFE3] border border-[#263B35]/18 rounded-md mb-3"
          />

          <div className="divide-y divide-[#263B35]/10">
            {lookupCustomers.slice(0, 5).map((c) => (
              <div key={c.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <p className="font-medium text-[#263B35] truncate">
                    {isTa ? c.tamilName : c.name}
                  </p>
                  <p className="text-[11px] text-[#343A36]/65">{c.phone}</p>
                </div>
                <span
                  className={`font-mono font-semibold tabular-nums shrink-0 ${
                    c.outstandingCredit > 0 ? 'text-[#84382A]' : 'text-[#1E7E66]'
                  }`}
                >
                  {formatINR(c.outstandingCredit)}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card data-tour="staff-transactions" className="p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="font-serif text-lg font-semibold text-[#263B35]">
              {t(language, 'recentTransactions')}
            </h3>
            <Link href="/transactions" className="text-xs text-[#2AAA8A] hover:underline">
              {isTa ? 'அனைத்தும்' : 'All'}
            </Link>
          </div>
          <div className="divide-y divide-[#263B35]/10">
            {transactions.slice(0, 5).map((tx) => (
              <div key={tx.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <Link
                    href={`/transactions/${tx.id}`}
                    className="font-mono font-semibold text-[#263B35] hover:text-[#2AAA8A] hover:underline"
                  >
                    {tx.id} · {formatINR(tx.totalAmount)}
                  </Link>
                  <p className="text-[11px] text-[#343A36]/75 truncate">
                    {isTa
                      ? tx.customerNameTa ?? tx.customerName ?? t(language, 'walkInCustomer')
                      : tx.customerName ?? t(language, 'walkInCustomer')}{' '}
                    · {tPaymentMethod(language, tx.paymentMethod)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReceiptTxn(tx)}
                  className="px-2 py-1 text-[11px] font-medium rounded border border-[#263B35]/20 hover:bg-[#263B35]/6 cursor-pointer shrink-0"
                >
                  {t(language, 'viewReceipt')}
                </button>
              </div>
            ))}
          </div>
        </Card>

        <Card data-tour="staff-activity" className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <ClipboardCheck className="w-4 h-4 text-[#2AAA8A]" aria-hidden="true" />
            <h3 className="font-serif text-lg font-semibold text-[#263B35]">
              {t(language, 'personalStaffActivityTitle')}
            </h3>
          </div>

          <div className="divide-y divide-[#263B35]/10">
            {kavithaActivity.map((item) => (
              <div key={item.id} className="py-2.5 first:pt-0 last:pb-0 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#263B35]">{item.title}</span>
                  <span className="text-[10px] font-mono text-[#343A36]/60">
                    {formatDateTime(item.ts, language)}
                  </span>
                </div>
                <p className="text-[#343A36]/75 mt-0.5">{item.sub}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <ReceiptPreviewModal transaction={receiptTxn} onClose={() => setReceiptTxn(null)} />
    </div>
  );
};
