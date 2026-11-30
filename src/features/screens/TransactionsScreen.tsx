'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, ReceiptText, Search } from 'lucide-react';
import type { PaymentMethod, PaymentStatus, Transaction } from '../../data/mock/seedData';
import { useStore } from '../../data/services/storeContext';
import { t, tPaymentMethod, tPaymentStatus } from '../../lib/i18n/translations';
import { formatDateTime, formatINR, isSameDay } from '../../lib/utils/format';
import { Button, buttonClasses, Card, StatusLabel } from '../../components/ui/Primitives';
import { RecordSaleModal } from '../interactions/RecordSaleModal';
import { ReceiptPreviewModal } from '../interactions/ReceiptPreviewModal';

export const TransactionsScreen: React.FC = () => {
  const { role, language, transactions } = useStore();
  const isTa = language === 'ta';
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | '3days' | '7days'>('all');
  const [methodFilter, setMethodFilter] = useState<'ALL' | PaymentMethod>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | PaymentStatus>('ALL');
  const [saleModalOpen, setSaleModalOpen] = useState(false);
  const [receiptTxn, setReceiptTxn] = useState<Transaction | null>(null);

  const scopedTransactions = useMemo(() => {
    if (role === 'customer') {
      return transactions.filter((tx) => tx.customerId === 'cust-ravi');
    }
    return transactions;
  }, [transactions, role]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = Date.now();
    return scopedTransactions.filter((tx) => {
      if (q) {
        const hitId = tx.id.toLowerCase().includes(q);
        const hitCustomer = (tx.customerName ?? 'walk-in').toLowerCase().includes(q);
        const hitItem = tx.items.some(
          (i) =>
            i.productName.toLowerCase().includes(q) || i.tamilName.includes(search.trim())
        );
        if (!hitId && !hitCustomer && !hitItem) return false;
      }

      if (dateFilter === 'today' && !isSameDay(tx.timestamp)) return false;
      if (dateFilter === '3days') {
        const ageDays = (now - new Date(tx.timestamp).getTime()) / (1000 * 60 * 60 * 24);
        if (ageDays > 3) return false;
      }
      if (dateFilter === '7days') {
        const ageDays = (now - new Date(tx.timestamp).getTime()) / (1000 * 60 * 60 * 24);
        if (ageDays > 7) return false;
      }

      if (methodFilter !== 'ALL' && tx.paymentMethod !== methodFilter) return false;
      if (statusFilter !== 'ALL' && tx.paymentStatus !== statusFilter) return false;
      return true;
    });
  }, [scopedTransactions, search, dateFilter, methodFilter, statusFilter]);

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#263B35]">
            {role === 'customer' ? t(language, 'navCustomerBills') : t(language, 'transactionsTitle')}
          </h2>
          <p className="text-sm text-[#343A36]/80 mt-1">
            {isTa ? `${filtered.length} பில்கள் · மொத்த மதிப்பு ` : `${filtered.length} bills shown · Total value `}
            <span className="font-mono font-semibold text-[#263B35] tabular-nums">
              {formatINR(filtered.reduce((s, tx) => s + tx.totalAmount, 0))}
            </span>
          </p>
        </div>

        {role !== 'customer' && (
          <Button variant="primary" onClick={() => setSaleModalOpen(true)}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{t(language, 'recordSaleBtn')}</span>
          </Button>
        )}
      </div>

      {/* Filters Bar */}
      <Card className="p-4">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search
              className="w-4 h-4 text-[#343A36]/60 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                isTa
                  ? 'பில் எண், பொருள் அல்லது வாடிக்கையாளர் தேடு…'
                  : 'Search bill ID, item, or customer…'
              }
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#F5EFE3] border border-[#263B35]/18 rounded-md text-[#263B35]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value as typeof dateFilter)}
              className="px-3 py-2 text-xs font-medium bg-[#F5EFE3] border border-[#263B35]/18 rounded-md text-[#263B35]"
              aria-label="Date filter"
            >
              <option value="all">{isTa ? 'அனைத்து நாட்கள்' : 'All Dates'}</option>
              <option value="today">{isTa ? 'இன்று' : 'Today'}</option>
              <option value="3days">{isTa ? 'கடந்த 3 நாட்கள்' : 'Last 3 Days'}</option>
              <option value="7days">{isTa ? 'கடந்த 7 நாட்கள்' : 'Last 7 Days'}</option>
            </select>

            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value as typeof methodFilter)}
              className="px-3 py-2 text-xs font-medium bg-[#F5EFE3] border border-[#263B35]/18 rounded-md text-[#263B35]"
              aria-label="Payment method filter"
            >
              <option value="ALL">{isTa ? 'அனைத்து முறைகள்' : 'All Methods'}</option>
              <option value="Cash">{isTa ? 'ரொக்கம் (Cash)' : 'Cash'}</option>
              <option value="UPI">UPI</option>
              <option value="Credit">{isTa ? 'கடன் (Credit)' : 'Credit'}</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="px-3 py-2 text-xs font-medium bg-[#F5EFE3] border border-[#263B35]/18 rounded-md text-[#263B35]"
              aria-label="Payment status filter"
            >
              <option value="ALL">{isTa ? 'அனைத்து நிலைகள்' : 'All Statuses'}</option>
              <option value="Paid">{isTa ? 'செலுத்தப்பட்டது' : 'Paid'}</option>
              <option value="Pending">{isTa ? 'நிலுவை' : 'Pending'}</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Transactions Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F5EFE3] border-b border-[#263B35]/14 text-[11px] uppercase tracking-wider text-[#343A36]/75">
                <th className="py-3 px-4 font-semibold">{isTa ? 'பில் எண்' : 'Bill ID'}</th>
                <th className="py-3 px-4 font-semibold">{isTa ? 'தேதி & நேரம்' : 'Date & Time'}</th>
                <th className="py-3 px-4 font-semibold">{isTa ? 'வாடிக்கையாளர்' : 'Customer'}</th>
                <th className="py-3 px-4 font-semibold">{isTa ? 'பொருட்கள்' : 'Items'}</th>
                <th className="py-3 px-4 font-semibold text-right">{isTa ? 'தொகை' : 'Amount'}</th>
                <th className="py-3 px-4 font-semibold">{isTa ? 'கட்டணம்' : 'Payment'}</th>
                <th className="py-3 px-4 font-semibold text-right">{isTa ? 'செயல்கள்' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#263B35]/10 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-[#343A36]/75">
                    {isTa
                      ? 'தேர்ந்தெடுத்த வடிப்பான்களுக்குப் பரிவர்த்தனைகள் இல்லை.'
                      : 'No transactions match the selected filters.'}
                  </td>
                </tr>
              ) : (
                filtered.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#F5EFE3]/60 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#263B35]">
                      <div className="flex items-center gap-1.5">
                        <Link
                          href={`/transactions/${tx.id}`}
                          className="hover:text-[#2AAA8A] hover:underline"
                        >
                          {tx.id}
                        </Link>
                        {tx.source === 'Voice' && (
                          <StatusLabel tone="sky">{isTa ? 'குரல்' : 'Voice'}</StatusLabel>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#343A36]/80 whitespace-nowrap">
                      {formatDateTime(tx.timestamp, language)}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-[#263B35]">
                      {(isTa ? tx.customerNameTa ?? tx.customerName : tx.customerName) ?? (
                        <span className="text-[#343A36]/65 italic">
                          {t(language, 'walkInCustomer')}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#343A36]/85 max-w-xs truncate">
                      {tx.items
                        .map(
                          (i) =>
                            `${i.quantity}× ${(isTa ? i.tamilName : i.productName).split(' (')[0]}`
                        )
                        .join(', ')}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums text-[#263B35]">
                      {formatINR(tx.totalAmount)}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <StatusLabel tone="neutral">
                          {tPaymentMethod(language, tx.paymentMethod)}
                        </StatusLabel>
                        <StatusLabel tone={tx.paymentStatus === 'Paid' ? 'emerald' : 'rose'}>
                          {tPaymentStatus(language, tx.paymentStatus)}
                        </StatusLabel>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/transactions/${tx.id}`}
                          className={buttonClasses({ variant: 'ghost', size: 'sm' })}
                        >
                          {t(language, 'viewFullReceipt')}
                        </Link>
                        <Button size="sm" variant="outline" onClick={() => setReceiptTxn(tx)}>
                          <ReceiptText className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t(language, 'viewReceipt')}</span>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <RecordSaleModal
        open={saleModalOpen}
        onClose={() => setSaleModalOpen(false)}
        onSaleRecorded={(txn) => setReceiptTxn(txn)}
      />
      <ReceiptPreviewModal transaction={receiptTxn} onClose={() => setReceiptTxn(null)} />
    </div>
  );
};
