'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowUpRight,
  ClipboardList,
  FileSpreadsheet,
  Mic,
  PackagePlus,
  Plus,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FESTIVAL_TRENDS, type Transaction } from '../../data/mock/seedData';
import { useStore } from '../../data/services/storeContext';
import { t, tActor, tPaymentMethod, tUnit } from '../../lib/i18n/translations';
import { formatDateTime, formatINR, isSameDay } from '../../lib/utils/format';
import { Button, buttonClasses, Card, StatusLabel } from '../../components/ui/Primitives';
import { RecordSaleModal } from '../interactions/RecordSaleModal';
import { ReceiptPreviewModal } from '../interactions/ReceiptPreviewModal';

export const OwnerDashboardScreen: React.FC = () => {
  const { language, products, transactions, stockAdjustments, adjustStock } = useStore();
  const isTa = language === 'ta';

  const [chartWindow, setChartWindow] = useState<'weekly' | 'monthly'>('weekly');
  const [saleModalOpen, setSaleModalOpen] = useState(false);
  const [receiptTxn, setReceiptTxn] = useState<Transaction | null>(null);

  const todayLabel = useMemo(() => {
    return new Intl.DateTimeFormat(isTa ? 'ta-IN' : 'en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date());
  }, [isTa]);

  // Revenue Overview metrics
  const todayRevenue = useMemo(
    () =>
      transactions
        .filter((tx) => isSameDay(tx.timestamp))
        .reduce((sum, tx) => sum + tx.totalAmount, 0),
    [transactions]
  );

  const weeklyRevenue = useMemo(
    () => transactions.reduce((sum, tx) => sum + tx.totalAmount, 0),
    [transactions]
  );

  // Sample 4-week projection combining live week + prior sample weeks
  const monthlyEstimatedRevenue = useMemo(() => weeklyRevenue + 24680, [weeklyRevenue]);

  const gstSummary = useMemo(() => {
    const totalGst = transactions.reduce((s, tx) => s + tx.gstAmount, 0);
    const upiTotal = transactions
      .filter((tx) => tx.paymentMethod === 'UPI')
      .reduce((s, tx) => s + tx.totalAmount, 0);
    const cashTotal = transactions
      .filter((tx) => tx.paymentMethod === 'Cash')
      .reduce((s, tx) => s + tx.totalAmount, 0);
    const creditTotal = transactions
      .filter((tx) => tx.paymentMethod === 'Credit')
      .reduce((s, tx) => s + tx.totalAmount, 0);
    return {
      totalGst,
      taxableSubtotal: Math.max(0, weeklyRevenue - totalGst),
      upiTotal,
      cashTotal,
      creditTotal,
    };
  }, [transactions, weeklyRevenue]);

  const lowStockProducts = useMemo(
    () =>
      products
        .filter((p) => p.quantity <= p.reorderLevel)
        .sort((a, b) => a.quantity - b.quantity),
    [products]
  );

  const topProducts = useMemo(() => {
    return [...products]
      .sort((a, b) => b.weeklySoldUnits * b.sellingPrice - a.weeklySoldUnits * a.sellingPrice)
      .slice(0, 5)
      .map((p) => ({
        ...p,
        revenueContribution: p.weeklySoldUnits * p.sellingPrice,
      }));
  }, [products]);

  const salesChartData = useMemo(() => {
    if (chartWindow === 'monthly') {
      const weeks = [
        { label: isTa ? 'வாரம் 1' : 'Week 1', current: 6840, prior: 6120 },
        { label: isTa ? 'வாரம் 2' : 'Week 2', current: 7420, prior: 6950 },
        { label: isTa ? 'வாரம் 3' : 'Week 3', current: 8190, prior: 7480 },
        { label: isTa ? 'இந்த வாரம்' : 'This Week', current: weeklyRevenue, prior: 7850 },
      ];
      return weeks;
    }

    const baselinePrior = [1150, 980, 1280, 1040, 1420, 1180, 1340];
    const days: { label: string; current: number; prior: number }[] = [];
    for (let offset = 6; offset >= 0; offset -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - offset);
      const daySales = transactions
        .filter((tx) => isSameDay(tx.timestamp, d))
        .reduce((sum, tx) => sum + tx.totalAmount, 0);
      const label = new Intl.DateTimeFormat(isTa ? 'ta-IN' : 'en-IN', {
        weekday: 'short',
      }).format(d);
      days.push({
        label,
        current: daySales,
        prior: baselinePrior[6 - offset] ?? 1050,
      });
    }
    return days;
  }, [chartWindow, transactions, weeklyRevenue, isTa]);

  const staffActivityItems = useMemo(() => {
    const txnEvents = transactions.slice(0, 4).map((tx) => ({
      id: `act-${tx.id}`,
      actor: tActor(language, tx.handledBy),
      summary: isTa
        ? `${tx.id} பில் (${formatINR(tx.totalAmount)}) · ${tPaymentMethod(language, tx.paymentMethod)}`
        : `Billed ${tx.id} (${formatINR(tx.totalAmount)}) via ${tx.paymentMethod}`,
      timestamp: tx.timestamp,
      kind: tx.source === 'Voice' ? ('voice' as const) : ('bill' as const),
    }));
    const stockEvents = stockAdjustments.slice(0, 3).map((adj) => ({
      id: `act-${adj.id}`,
      actor: tActor(language, adj.staffName),
      summary: isTa
        ? `${(adj.productNameTa ?? adj.productName).split(' (')[0]} (${adj.delta > 0 ? `+${adj.delta}` : adj.delta}) · ${adj.reasonTa ?? adj.reason}`
        : `Adjusted ${adj.productName.split(' (')[0]} (${adj.delta > 0 ? `+${adj.delta}` : adj.delta}) · ${adj.reason}`,
      timestamp: adj.timestamp,
      kind: 'stock' as const,
    }));
    return [...txnEvents, ...stockEvents]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 5);
  }, [transactions, stockAdjustments, isTa, language]);

  const maxTopRevenue = topProducts[0]?.revenueContribution || 1;
  const featuredFestival = FESTIVAL_TRENDS[0];

  return (
    <div className="space-y-7">
      {/* Header & Primary Owner Actions */}
      <div
        data-tour="owner-welcome"
        className="flex flex-col xl:flex-row xl:items-end justify-between gap-5"
      >
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#2AAA8A] font-semibold">
            {todayLabel} · {t(language, 'shopName')}
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#263B35] mt-1">
            {t(language, 'greetingOwner')}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="primary" size="md" onClick={() => setSaleModalOpen(true)}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{t(language, 'recordSaleBtn')}</span>
          </Button>
          <Link href="/voice" className={buttonClasses({ variant: 'emerald', size: 'md' })}>
            <Mic className="w-4 h-4" aria-hidden="true" />
            <span>{t(language, 'navVoice')}</span>
          </Link>
          <Link href="/inventory" className={buttonClasses({ variant: 'outline', size: 'md' })}>
            <PackagePlus className="w-4 h-4" aria-hidden="true" />
            <span>{t(language, 'navInventory')}</span>
          </Link>
          <Link href="/intelligence" className={buttonClasses({ variant: 'outline', size: 'md' })}>
            <Sparkles className="w-4 h-4 text-[#4D3B6E]" aria-hidden="true" />
            <span>{t(language, 'navIntelligence')}</span>
          </Link>
        </div>
      </div>

      {/* 1. Revenue Overview (Today / Weekly / Monthly + Comparison) */}
      <div data-tour="owner-revenue" className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="p-5">
          <p className="text-xs text-[#343A36]/75 font-medium">{t(language, 'todayRevenue')}</p>
          <p className="font-serif text-3xl font-semibold text-[#263B35] tabular-nums mt-1.5">
            {formatINR(todayRevenue)}
          </p>
          <p className="text-xs text-[#2AAA8A] mt-2 font-medium">
            {transactions.filter((tx) => isSameDay(tx.timestamp)).length}{' '}
            {isTa ? 'இன்றைய பில்கள்' : 'bills recorded today'}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-[#343A36]/75 font-medium">{t(language, 'weeklyRevenue')}</p>
            <StatusLabel tone="emerald">+8.4% {isTa ? 'உயர்வு' : 'uplift'}</StatusLabel>
          </div>
          <p className="font-serif text-3xl font-semibold text-[#263B35] tabular-nums mt-1.5">
            {formatINR(weeklyRevenue)}
          </p>
          <p className="text-xs text-[#343A36]/70 mt-2">{t(language, 'revenueComparison')}</p>
        </Card>

        <Card className="p-5">
          <p className="text-xs text-[#343A36]/75 font-medium">{t(language, 'monthlyRevenue')}</p>
          <p className="font-serif text-3xl font-semibold text-[#263B35] tabular-nums mt-1.5">
            {formatINR(monthlyEstimatedRevenue)}
          </p>
          <p className="text-xs text-[#343A36]/70 mt-2">
            {isTa
              ? 'நேரடி வாரம் + மாதிரி முந்தைய வாரங்கள்'
              : 'Live week + sample prior weeks'}
          </p>
        </Card>
      </div>

      {/* 2. Sales Charts + 3. Top-Selling Products */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <Card data-tour="owner-charts" className="lg:col-span-7 p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div>
              <h3 className="font-serif text-xl font-semibold text-[#263B35]">
                {t(language, 'salesCharts')}
              </h3>
              <p className="text-xs text-[#343A36]/75">
                {chartWindow === 'weekly'
                  ? isTa
                    ? 'தினசரி விற்பனை vs கடந்த வார மாதிரி (₹)'
                    : 'Daily sales graph vs. sample prior week (₹)'
                  : isTa
                    ? 'மாதாந்திர வாராந்திர போக்கு (மாதிரி)'
                    : '4-week store turnover vs. sample prior month (₹)'}
              </p>
            </div>

            <div className="inline-flex items-center p-0.5 rounded-md bg-[#F5EFE3] border border-[#263B35]/16">
              <button
                type="button"
                onClick={() => setChartWindow('weekly')}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                  chartWindow === 'weekly'
                    ? 'bg-[#263B35] text-[#F5EFE3]'
                    : 'text-[#343A36] hover:text-[#263B35]'
                }`}
              >
                {t(language, 'weeklyFilter')}
              </button>
              <button
                type="button"
                onClick={() => setChartWindow('monthly')}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                  chartWindow === 'monthly'
                    ? 'bg-[#263B35] text-[#F5EFE3]'
                    : 'text-[#343A36] hover:text-[#263B35]'
                }`}
              >
                {t(language, 'monthlyFilter')}
              </button>
            </div>
          </div>

          <div className="h-[245px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesChartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="oliOwnerArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2AAA8A" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#2AAA8A" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(38,59,53,0.1)" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#343A36' }} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#343A36' }} axisLine={false} />
                <Tooltip
                  formatter={(value) => formatINR(Number(value ?? 0))}
                  contentStyle={{
                    backgroundColor: '#FAF7F0',
                    borderColor: 'rgba(38,59,53,0.2)',
                    borderRadius: '6px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="prior"
                  name={isTa ? 'முந்தைய காலம் (மாதிரி)' : 'Prior Period (Sample)'}
                  stroke="#D9A84E"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  fill="transparent"
                />
                <Area
                  type="monotone"
                  dataKey="current"
                  name={isTa ? 'தற்போதைய விற்பனை' : 'Current Sales'}
                  stroke="#2AAA8A"
                  strokeWidth={2.5}
                  fill="url(#oliOwnerArea)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Top-Selling Products with Units & Revenue Contribution */}
        <Card data-tour="owner-top-products" className="lg:col-span-5 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="font-serif text-xl font-semibold text-[#263B35]">
                  {t(language, 'topSellingProducts')}
                </h3>
                <p className="text-xs text-[#343A36]/75">
                  {isTa ? 'வாராந்திர அலகுகள் & வருமானப் பங்கு' : 'Weekly units moved & revenue contribution'}
                </p>
              </div>
              <TrendingUp className="w-4 h-4 text-[#2AAA8A]" aria-hidden="true" />
            </div>

            <div className="space-y-3.5">
              {topProducts.map((item) => {
                const widthPct = Math.max(18, Math.round((item.revenueContribution / maxTopRevenue) * 100));
                return (
                  <div key={item.id} className="space-y-1">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <Link
                        href={`/inventory/${item.id}`}
                        className="font-medium text-[#263B35] hover:text-[#2AAA8A] hover:underline truncate"
                      >
                        {isTa ? item.tamilName : item.name}
                      </Link>
                      <span className="font-mono font-semibold text-[#263B35] tabular-nums shrink-0">
                        {item.weeklySoldUnits} {tUnit(language, 'units')} ·{' '}
                        {formatINR(item.revenueContribution)}
                      </span>
                    </div>
                    <div className="h-2 w-full bg-[#263B35]/8 rounded-xs overflow-hidden">
                      <div
                        className="h-full bg-[#263B35] rounded-xs transition-all"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </div>

      {/* 4. Low-Stock Alerts & 5. Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <Card data-tour="owner-low-stock" className="p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#84382A]" aria-hidden="true" />
              <h3 className="font-serif text-xl font-semibold text-[#263B35]">
                {t(language, 'lowStockAlerts')}
              </h3>
            </div>
            <Link
              href="/inventory"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#2AAA8A] hover:underline"
            >
              <span>{isTa ? 'சரக்கு பக்கம்' : 'Manage Stock'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          {lowStockProducts.length === 0 ? (
            <p className="text-sm text-[#343A36]/75">
              {isTa ? 'அனைத்து பொருட்களும் போதுமான அளவில் உள்ளன.' : 'All staples are comfortably stocked.'}
            </p>
          ) : (
            <div className="divide-y divide-[#263B35]/10">
              {lowStockProducts.slice(0, 5).map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/inventory/${item.id}`}
                      className="text-sm font-medium text-[#263B35] hover:text-[#2AAA8A] hover:underline truncate block"
                    >
                      {isTa ? item.tamilName : item.name}
                    </Link>
                    <p className="text-xs text-[#343A36]/70">
                      {isTa
                        ? `குறைந்தபட்ச அளவு: ${item.reorderLevel} · பரிந்துரை: +${item.suggestedRestock}`
                        : `Alert threshold: ${item.reorderLevel} · Suggested: +${item.suggestedRestock}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusLabel tone={item.quantity === 0 ? 'rose' : 'gold'}>
                      {item.quantity === 0
                        ? t(language, 'outOfStock')
                        : `${item.quantity} ${isTa ? 'உள்ளது' : 'left'}`}
                    </StatusLabel>
                    <button
                      type="button"
                      onClick={() =>
                        adjustStock(item.id, item.suggestedRestock, 'Owner quick restock', 'Sundararajan')
                      }
                      className="px-2 py-1 text-[11px] font-medium rounded bg-[#263B35] text-[#F5EFE3] hover:bg-[#1e2f2a] cursor-pointer"
                    >
                      +{item.suggestedRestock}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card data-tour="owner-transactions" className="p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="font-serif text-xl font-semibold text-[#263B35]">
              {t(language, 'recentTransactions')}
            </h3>
            <Link
              href="/transactions"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#2AAA8A] hover:underline"
            >
              <span>{isTa ? 'அனைத்தையும் பார்' : 'View All'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="divide-y divide-[#263B35]/10">
            {transactions.slice(0, 5).map((tx) => (
              <div key={tx.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/transactions/${tx.id}`}
                      className="font-mono text-xs font-semibold text-[#263B35] hover:text-[#2AAA8A] hover:underline"
                    >
                      {tx.id}
                    </Link>
                    <span className="text-xs text-[#343A36]/80 truncate">
                      {isTa
                        ? tx.customerNameTa ?? tx.customerName ?? t(language, 'walkInCustomer')
                        : tx.customerName ?? t(language, 'walkInCustomer')}
                    </span>
                    {tx.source === 'Voice' && (
                      <StatusLabel tone="sky">{isTa ? 'குரல்' : 'Voice'}</StatusLabel>
                    )}
                  </div>
                  <p className="text-xs text-[#343A36]/70 truncate mt-0.5">
                    {tx.items
                      .map((i) => `${i.quantity}× ${(isTa ? i.tamilName : i.productName).split(' (')[0]}`)
                      .join(', ')}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <div className="text-right">
                    <p className="text-sm font-mono font-semibold tabular-nums text-[#263B35]">
                      {formatINR(tx.totalAmount)}
                    </p>
                    <p className="text-[11px] text-[#343A36]/70">
                      {tPaymentMethod(language, tx.paymentMethod)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReceiptTxn(tx)}
                    className="px-2.5 py-1 text-xs font-medium rounded border border-[#263B35]/20 text-[#263B35] hover:bg-[#263B35]/6 cursor-pointer"
                  >
                    {t(language, 'viewReceipt')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* 6. Business Insights (Demo Predictions) + 7. GST & Billing Summary + 8. Staff Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <Card
          data-tour="owner-insights"
          className="p-6 bg-[#B9A8D0]/16 border-[#9D89BA]/35 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#4D3B6E]" aria-hidden="true" />
                <h3 className="font-serif text-xl font-semibold text-[#263B35]">
                  {t(language, 'businessInsights')}
                </h3>
              </div>
              <StatusLabel tone="lilac">{t(language, 'demoPredictionTag')}</StatusLabel>
            </div>

            <div className="space-y-3 text-xs text-[#343A36] leading-relaxed">
              <div className="p-3 rounded-md bg-[#FAF7F0] border border-[#9D89BA]/30">
                <p className="font-semibold text-[#263B35]">
                  {isTa ? featuredFestival.tamilName : featuredFestival.festivalName}
                </p>
                <p className="text-[#4D3B6E] font-medium mt-0.5">
                  {isTa ? featuredFestival.projectedUpliftTa : featuredFestival.projectedUplift}
                </p>
                <p className="mt-1 text-[#343A36]/85">
                  {isTa ? featuredFestival.recommendationTa : featuredFestival.recommendation}
                </p>
              </div>
              <p className="text-[11px] text-[#343A36]/75">
                {isTa ? featuredFestival.sampleBasisTa : featuredFestival.sampleBasis}
              </p>
            </div>
          </div>

          <Link
            href="/intelligence"
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#4D3B6E] hover:underline"
          >
            <span>{isTa ? 'முழு நுண்ணறிவைத் திற' : 'Open Full Business Insights'}</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </Card>

        <Card data-tour="owner-gst" className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-[#2AAA8A]" aria-hidden="true" />
                <h3 className="font-serif text-xl font-semibold text-[#263B35]">
                  {t(language, 'gstBillingSummary')}
                </h3>
              </div>
              <StatusLabel tone="emerald">{transactions.length} {isTa ? 'பில்கள்' : 'Invoices'}</StatusLabel>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between py-1.5 border-b border-[#263B35]/10">
                <span className="text-[#343A36]/80">
                  {isTa ? 'வரிக்கு முந்தைய மதிப்பு' : 'Taxable Subtotal'}
                </span>
                <span className="font-mono font-semibold text-[#263B35] tabular-nums">
                  {formatINR(gstSummary.taxableSubtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-[#263B35]/10">
                <span className="text-[#343A36]/80">
                  {isTa ? 'மதிப்பீட்டு GST வரி' : 'Estimated GST Collected'}
                </span>
                <span className="font-mono font-semibold text-[#1E7E66] tabular-nums">
                  {formatINR(gstSummary.totalGst)}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-[#263B35]/10">
                <span className="text-[#343A36]/80">UPI / {isTa ? 'ரொக்கம்' : 'Cash'}</span>
                <span className="font-mono font-medium text-[#263B35] tabular-nums">
                  {formatINR(gstSummary.upiTotal)} / {formatINR(gstSummary.cashTotal)}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-[#343A36]/80">{isTa ? 'கடன் பில்கள்' : 'Credit Bills'}</span>
                <span className="font-mono font-medium text-[#84382A] tabular-nums">
                  {formatINR(gstSummary.creditTotal)}
                </span>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-[#343A36]/65 pt-3 border-t border-[#263B35]/10 mt-3">
            {isTa
              ? 'அரிசி, பால் 0% GST; எண்ணெய், டீ 5%; சோப்பு 18% அடிப்படையில்.'
              : 'Computed from item GST slabs (0% staples, 5% oils/tea, 12–18% packaged).'}
          </p>
        </Card>

        <Card data-tour="owner-staff-activity" className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <ClipboardList className="w-4 h-4 text-[#263B35]" aria-hidden="true" />
              <h3 className="font-serif text-xl font-semibold text-[#263B35]">
                {t(language, 'staffActivity')}
              </h3>
            </div>

            <div className="divide-y divide-[#263B35]/10">
              {staffActivityItems.map((act) => (
                <div key={act.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#263B35]">{act.actor}</span>
                    <span className="text-[10px] font-mono text-[#343A36]/60">
                      {formatDateTime(act.timestamp, language)}
                    </span>
                  </div>
                  <p className="text-xs text-[#343A36]/80 mt-0.5 leading-snug">{act.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <RecordSaleModal
        open={saleModalOpen}
        onClose={() => setSaleModalOpen(false)}
        onSaleRecorded={(txn) => setReceiptTxn(txn)}
      />
      <ReceiptPreviewModal transaction={receiptTxn} onClose={() => setReceiptTxn(null)} />
    </div>
  );
};
