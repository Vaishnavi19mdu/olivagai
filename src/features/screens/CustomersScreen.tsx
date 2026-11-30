'use client';

import React, { useMemo, useState } from 'react';
import { Search, UserCheck } from 'lucide-react';
import type { Customer } from '../../data/mock/seedData';
import { useStore } from '../../data/services/storeContext';
import { t, tPaymentMethod, type Language } from '../../lib/i18n/translations';
import { formatINR, formatShortDate } from '../../lib/utils/format';
import { Button, Card, StatusLabel } from '../../components/ui/Primitives';
import { CustomerDetailModal } from '../interactions/CustomerDetailModal';

function getCustomerBadges(
  customer: Customer,
  lang: Language
): { label: string; tone: 'emerald' | 'gold' | 'rose' | 'lilac' }[] {
  const badges: { label: string; tone: 'emerald' | 'gold' | 'rose' | 'lilac' }[] = [];
  if (customer.visitCount >= 20) {
    badges.push({ label: t(lang, 'frequent'), tone: 'emerald' });
  }
  if (customer.totalSpent >= 15000) {
    badges.push({ label: t(lang, 'highValue'), tone: 'lilac' });
  }
  const daysSince = Math.floor(
    (Date.now() - new Date(customer.lastPurchaseDate).getTime()) / (1000 * 60 * 60 * 24)
  );
  if (daysSince >= 14) {
    badges.push({ label: t(lang, 'inactive'), tone: 'gold' });
  }
  if (customer.outstandingCredit > 0) {
    badges.push({ label: t(lang, 'creditPendingLabel'), tone: 'rose' });
  }
  return badges;
}

export const CustomersScreen: React.FC = () => {
  const { role, language, customers, recordCreditPayment } = useStore();
  const isTa = language === 'ta';
  const [search, setSearch] = useState('');
  const [segment, setSegment] = useState<'all' | 'frequent' | 'high-value' | 'inactive' | 'credit'>(
    'all'
  );
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [customerPayAmount, setCustomerPayAmount] = useState('200');
  const [customerPayMsg, setCustomerPayMsg] = useState<string | null>(null);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId) ?? null,
    [customers, selectedCustomerId]
  );

  const selfCustomer = useMemo(
    () => customers.find((c) => c.id === 'cust-ravi') ?? customers[0],
    [customers]
  );

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.tamilName.includes(search.trim()) ||
        c.phone.includes(q);
      if (!matchesSearch) return false;

      if (segment === 'frequent') return c.visitCount >= 20;
      if (segment === 'high-value') return c.totalSpent >= 15000;
      if (segment === 'inactive') {
        const days = Math.floor(
          (Date.now() - new Date(c.lastPurchaseDate).getTime()) / (1000 * 60 * 60 * 24)
        );
        return days >= 14;
      }
      if (segment === 'credit') return c.outstandingCredit > 0;
      return true;
    });
  }, [customers, search, segment]);

  if (role === 'customer' && selfCustomer) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-serif text-3xl font-semibold text-[#263B35]">
            {t(language, 'navCustomerCredit')}
          </h2>
          <p className="text-sm text-[#343A36]/80 mt-1">
            {selfCustomer.name} ({selfCustomer.tamilName}) · {selfCustomer.customerCode} ·{' '}
            {selfCustomer.phone}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card className="p-5">
            <p className="text-xs text-[#343A36]/75">{t(language, 'outstandingCreditTitle')}</p>
            <p
              className={`font-serif text-3xl font-semibold tabular-nums mt-1 ${
                selfCustomer.outstandingCredit > 0 ? 'text-[#84382A]' : 'text-[#2AAA8A]'
              }`}
            >
              {formatINR(selfCustomer.outstandingCredit)}
            </p>
            <p className="text-xs text-[#343A36]/70 mt-1">
              {isTa ? selfCustomer.creditDueNoteTa ?? selfCustomer.creditDueNote : selfCustomer.creditDueNote}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-[#343A36]/75">
              {isTa ? 'மொத்த கொள்முதல்' : 'Lifetime Store Spending'}
            </p>
            <p className="font-serif text-3xl font-semibold text-[#263B35] tabular-nums mt-1">
              {formatINR(selfCustomer.totalSpent)}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-[#343A36]/75">
              {isTa ? 'கடை வருகைகள்' : 'Store Visits'}
            </p>
            <p className="font-serif text-3xl font-semibold text-[#263B35] tabular-nums mt-1">
              {selfCustomer.visitCount}
            </p>
          </Card>
        </div>

        {selfCustomer.outstandingCredit > 0 && (
          <Card className="p-6">
            <h3 className="font-serif text-xl font-semibold text-[#263B35] mb-2">
              {isTa ? 'கடன் நிலுவை செலுத்தவும் (மாதிரி)' : 'Settle Credit Balance (Demo)'}
            </h3>
            <p className="text-xs text-[#343A36]/80 mb-4">
              {isTa
                ? 'உங்கள் நிலுவைக் கடனுக்கான மாதிரி UPI வரவைப் பதிவு செய்யவும்.'
                : 'Record a simulated UPI repayment towards your pending store balance.'}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="number"
                min={1}
                max={selfCustomer.outstandingCredit}
                value={customerPayAmount}
                onChange={(e) => setCustomerPayAmount(e.target.value)}
                className="w-36 px-3 py-2 text-sm font-mono tabular-nums bg-[#F5EFE3] border border-[#263B35]/20 rounded-md"
              />
              <Button
                variant="emerald"
                onClick={() => {
                  const amt = Math.max(1, parseInt(customerPayAmount || '0', 10));
                  recordCreditPayment(
                    selfCustomer.id,
                    amt,
                    'UPI',
                    isTa ? 'வாடிக்கையாளர் மாதிரி UPI வரவு' : 'Customer portal demo payment'
                  );
                  setCustomerPayMsg(
                    isTa
                      ? `${formatINR(Math.min(amt, selfCustomer.outstandingCredit))} வரவு பதிவு செய்யப்பட்டது.`
                      : `Applied ${formatINR(Math.min(amt, selfCustomer.outstandingCredit))} repayment.`
                  );
                  window.setTimeout(() => setCustomerPayMsg(null), 2500);
                }}
              >
                {isTa ? 'மாதிரி UPI மூலம் செலுத்து' : 'Pay via Demo UPI'}
              </Button>
            </div>
            {customerPayMsg && (
              <p className="text-xs font-medium text-[#1E7E66] mt-2.5">{customerPayMsg}</p>
            )}
          </Card>
        )}

        <Card className="p-6">
          <h3 className="font-serif text-xl font-semibold text-[#263B35] mb-4">
            {t(language, 'repaymentHistoryTitle')}
          </h3>
          {selfCustomer.paymentHistory.length === 0 ? (
            <p className="text-sm text-[#343A36]/75">
              {isTa ? 'இதுவரை வரவுகள் எதுவுமில்லை.' : 'No payments recorded yet.'}
            </p>
          ) : (
            <div className="divide-y divide-[#263B35]/10">
              {selfCustomer.paymentHistory.map((p) => (
                <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#263B35]">
                      {isTa ? p.noteTa ?? p.note : p.note}
                    </p>
                    <p className="text-xs text-[#343A36]/70">
                      {formatShortDate(p.date, language)} · {tPaymentMethod(language, p.method)}
                    </p>
                  </div>
                  <span className="font-mono text-sm font-semibold text-[#1E7E66] tabular-nums">
                    +{formatINR(p.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#263B35]">
            {t(language, 'customersTitle')}
          </h2>
          <p className="text-sm text-[#343A36]/80 mt-1">
            {isTa
              ? `${customers.length} வழக்கமான வாடிக்கையாளர்கள் · மொத்த கடன் நிலுவை `
              : `${customers.length} neighbourhood regulars · Total open credit `}
            <span className="font-mono font-semibold text-[#84382A]">
              {formatINR(customers.reduce((s, c) => s + c.outstandingCredit, 0))}
            </span>
          </p>
        </div>
      </div>

      {/* Search & Segment Filter */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-[#343A36]/60 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(language, 'searchCustomers')}
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#F5EFE3] border border-[#263B35]/18 rounded-md text-[#263B35]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: isTa ? 'அனைவரும்' : 'All Regulars' },
              { id: 'frequent', label: t(language, 'frequent') },
              { id: 'high-value', label: t(language, 'highValue') },
              { id: 'inactive', label: t(language, 'inactive') },
              { id: 'credit', label: t(language, 'creditPendingLabel') },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSegment(tab.id as typeof segment)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  segment === tab.id
                    ? 'bg-[#263B35] text-[#F5EFE3]'
                    : 'bg-[#F5EFE3] text-[#343A36] hover:text-[#263B35]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Customer Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredCustomers.length === 0 ? (
          <Card className="p-8 md:col-span-2 xl:col-span-3 text-center text-sm text-[#343A36]/75">
            {isTa
              ? 'தேடலுக்குப் பொருந்தும் வாடிக்கையாளர்கள் இல்லை.'
              : 'No customers match the current search or segment.'}
          </Card>
        ) : (
          filteredCustomers.map((customer) => {
            const badges = getCustomerBadges(customer, language);
            return (
              <Card
                key={customer.id}
                className="p-5 flex flex-col justify-between hover:border-[#263B35]/35 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-[#263B35]">
                        {isTa ? customer.tamilName : customer.name}
                      </h3>
                      <p className="text-xs text-[#2AAA8A]">
                        {isTa ? customer.name : customer.tamilName}
                      </p>
                      <p className="text-xs text-[#343A36]/70 mt-1">{customer.phone}</p>
                    </div>
                    <div className="w-9 h-9 rounded-md bg-[#DCA99A]/28 text-[#263B35] flex items-center justify-center shrink-0">
                      <UserCheck className="w-4 h-4" aria-hidden="true" />
                    </div>
                  </div>

                  {/* Insight Labels */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {badges.map((b) => (
                      <StatusLabel key={b.label} tone={b.tone}>
                        {b.label}
                      </StatusLabel>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-2 py-3 border-y border-[#263B35]/10 text-xs">
                    <div>
                      <span className="text-[#343A36]/65 block">
                        {isTa ? 'செலவு' : 'Spent'}
                      </span>
                      <span className="font-mono font-semibold text-[#263B35] tabular-nums">
                        {formatINR(customer.totalSpent)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#343A36]/65 block">
                        {isTa ? 'வருகை' : 'Visits'}
                      </span>
                      <span className="font-mono font-semibold text-[#263B35] tabular-nums">
                        {customer.visitCount}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#343A36]/65 block">
                        {isTa ? 'கடன்' : 'Credit'}
                      </span>
                      <span
                        className={`font-mono font-semibold tabular-nums ${
                          customer.outstandingCredit > 0 ? 'text-[#84382A]' : 'text-[#1E7E66]'
                        }`}
                      >
                        {formatINR(customer.outstandingCredit)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#343A36]/65">
                    {isTa ? 'கடைசி: ' : 'Last: '}
                    {formatShortDate(customer.lastPurchaseDate, language)}
                  </span>
                  <Button
                    variant={customer.outstandingCredit > 0 ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedCustomerId(customer.id)}
                  >
                    {customer.outstandingCredit > 0
                      ? t(language, 'recordPayment')
                      : isTa
                        ? 'கணக்கு பார்'
                        : 'View Ledger'}
                  </Button>
                </div>
              </Card>
            );
          })
        )}
      </div>

      <CustomerDetailModal
        customer={selectedCustomer}
        onClose={() => setSelectedCustomerId(null)}
      />
    </div>
  );
};
