'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { Calendar, Info, Package, Sparkles, TrendingUp, Users } from 'lucide-react';
import { FESTIVAL_TRENDS } from '../../data/mock/seedData';
import { useStore } from '../../data/services/storeContext';
import { t } from '../../lib/i18n/translations';
import { formatINR } from '../../lib/utils/format';
import { buttonClasses, Card, StatusLabel } from '../../components/ui/Primitives';

export const IntelligenceScreen: React.FC = () => {
  const { language, products, customers, transactions, adjustStock } = useStore();
  const isTa = language === 'ta';

  const frequentCustomers = useMemo(
    () => customers.filter((c) => c.visitCount >= 20).sort((a, b) => b.visitCount - a.visitCount),
    [customers]
  );

  const highValueCustomers = useMemo(
    () => customers.filter((c) => c.totalSpent >= 15000).sort((a, b) => b.totalSpent - a.totalSpent),
    [customers]
  );

  const decliningCustomers = useMemo(
    () =>
      customers.filter((c) => {
        const days = Math.floor(
          (Date.now() - new Date(c.lastPurchaseDate).getTime()) / (1000 * 60 * 60 * 24)
        );
        return days >= 14;
      }),
    [customers]
  );

  const creditPatterns = useMemo(
    () =>
      customers
        .filter((c) => c.outstandingCredit > 0)
        .sort((a, b) => b.outstandingCredit - a.outstandingCredit),
    [customers]
  );

  const fastMoving = useMemo(
    () => [...products].sort((a, b) => b.weeklySoldUnits - a.weeklySoldUnits).slice(0, 4),
    [products]
  );

  const slowMoving = useMemo(
    () => [...products].sort((a, b) => a.weeklySoldUnits - b.weeklySoldUnits).slice(0, 3),
    [products]
  );

  const lowOrOutStock = useMemo(
    () => products.filter((p) => p.quantity <= p.reorderLevel),
    [products]
  );

  const avgTicket = useMemo(() => {
    if (transactions.length === 0) return 0;
    return Math.round(
      transactions.reduce((s, tx) => s + tx.totalAmount, 0) / transactions.length
    );
  }, [transactions]);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#263B35]">
          {t(language, 'intelligenceTitle')}
        </h2>
        <p className="text-sm text-[#343A36]/85 mt-1">
          {isTa
            ? 'வாடிக்கையாளர் போக்குகள், சரக்கு வேகம், பண்டிகை தேவை மற்றும் செயலூக்க குறிப்புகள்.'
            : 'Customer patterns, inventory velocity, festival calendar guidance, and proactive notes.'}
        </p>
      </div>

      {/* Explicit Demo Prediction Disclaimer */}
      <div className="p-4 rounded-lg bg-[#B9A8D0]/20 border border-[#9D89BA]/45 flex items-start gap-3">
        <Info className="w-4 h-4 text-[#4D3B6E] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs text-[#263B35] leading-relaxed">{t(language, 'demoNotice')}</p>
      </div>

      {/* 1. Customer Intelligence */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-[#DCA99A]" aria-hidden="true" />
          <h3 className="font-serif text-2xl font-semibold text-[#263B35]">
            {isTa ? '1. வாடிக்கையாளர் நுண்ணறிவு' : '1. Customer Intelligence'}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-serif text-lg font-semibold text-[#263B35]">
                {isTa ? 'வழக்கமான & உயர் மதிப்பு வாடிக்கையாளர்கள்' : 'Frequent & High-Value Regulars'}
              </h4>
              <StatusLabel tone="emerald">{isTa ? 'நேரடி தரவு' : 'Live Store Data'}</StatusLabel>
            </div>
            <p className="text-xs text-[#343A36]/80 mb-3">
              {isTa
                ? 'வாரந்தோறும் தொடர்ந்து வாங்கும் அண்டை குடும்பங்கள்.'
                : 'Repeat neighbourhood households driving consistent weekly basket turnover.'}
            </p>
            <div className="space-y-2.5">
              {highValueCustomers.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between text-xs py-1.5 border-b border-[#263B35]/10 last:border-0"
                >
                  <div>
                    <span className="font-semibold text-[#263B35]">
                      {isTa ? c.tamilName : c.name}
                    </span>
                    <span className="text-[#343A36]/70 ml-2">
                      ({c.visitCount} {isTa ? 'வருகைகள்' : 'visits'})
                    </span>
                  </div>
                  <span className="font-mono font-semibold text-[#263B35] tabular-nums">
                    {formatINR(c.totalSpent)}
                  </span>
                </div>
              ))}
              {frequentCustomers.length === 0 && (
                <p className="text-xs text-[#343A36]/70">
                  {isTa ? 'தற்போது இல்லை.' : 'No frequent customers yet.'}
                </p>
              )}
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-serif text-lg font-semibold text-[#263B35]">
                {isTa ? 'வருகை குறைவு & கடன் நிலை' : 'Visit Decline & Credit Patterns'}
              </h4>
              <StatusLabel tone="rose">{isTa ? 'கவனம்' : 'Attention'}</StatusLabel>
            </div>
            <p className="text-xs text-[#343A36]/80 mb-3">
              {isTa
                ? '14+ நாட்களாக வராத வாடிக்கையாளர்கள் மற்றும் நிலுவை கடன் விவரம்.'
                : 'Regulars who have not visited in 14+ days alongside highest pending balances.'}
            </p>
            <div className="space-y-2.5">
              {decliningCustomers.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between text-xs py-1.5 border-b border-[#263B35]/10"
                >
                  <span className="text-[#263B35] font-medium">
                    {isTa ? c.tamilName : c.name}
                  </span>
                  <StatusLabel tone="gold">
                    {isTa ? '14+ நாட்கள் வரவில்லை' : '14+ days inactive'}
                  </StatusLabel>
                </div>
              ))}
              {creditPatterns.slice(0, 2).map((c) => (
                <div
                  key={`cr-${c.id}`}
                  className="flex items-center justify-between text-xs py-1.5 border-b border-[#263B35]/10 last:border-0"
                >
                  <span className="text-[#263B35] font-medium">
                    {isTa ? c.tamilName : c.name} ({isTa ? 'கடன்' : 'Credit'})
                  </span>
                  <span className="font-mono font-semibold text-[#84382A] tabular-nums">
                    {formatINR(c.outstandingCredit)}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>

      {/* 2. Inventory Intelligence */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Package className="w-4 h-4 text-[#2AAA8A]" aria-hidden="true" />
          <h3 className="font-serif text-2xl font-semibold text-[#263B35]">
            {isTa ? '2. சரக்கு நுண்ணறிவு' : '2. Inventory Intelligence'}
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Card className="p-5">
            <h4 className="font-serif text-lg font-semibold text-[#263B35] mb-1">
              {isTa ? 'வேகமாக விற்கும் பொருட்கள்' : 'Fast-Moving Staples'}
            </h4>
            <p className="text-xs text-[#343A36]/75 mb-3">
              {isTa
                ? 'அதிக வாராந்திர விற்பனை — இருப்பில் கட்டாயம் வைத்திருக்கவும்.'
                : 'Highest weekly unit velocity — prioritize shelf availability.'}
            </p>
            <div className="space-y-2">
              {fastMoving.map((p) => (
                <div
                  key={p.id}
                  className="flex justify-between text-xs py-1 border-b border-[#263B35]/8 last:border-0"
                >
                  <span className="font-medium text-[#263B35] truncate">
                    {isTa ? p.tamilName : p.name}
                  </span>
                  <span className="font-mono font-semibold text-[#1E7E66] tabular-nums shrink-0">
                    {p.weeklySoldUnits}/{isTa ? 'வாரம்' : 'wk'}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h4 className="font-serif text-lg font-semibold text-[#263B35] mb-1">
              {isTa ? 'மறுநிரப்பு பரிந்துரைகள்' : 'Suggested Restock Actions'}
            </h4>
            <p className="text-xs text-[#343A36]/75 mb-3">
              {isTa
                ? 'குறைந்தபட்ச அளவுக்குக் கீழ் உள்ள பொருட்கள்.'
                : 'Items currently below reorder threshold with recommended order sizes.'}
            </p>
            <div className="space-y-2">
              {lowOrOutStock.slice(0, 4).map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-2 text-xs py-1">
                  <span className="font-medium text-[#263B35] truncate">
                    {(isTa ? p.tamilName : p.name).split(' (')[0]} ({p.quantity})
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustStock(p.id, p.suggestedRestock, 'Intelligence restock')}
                    className="px-2 py-0.5 text-[11px] font-medium rounded bg-[#263B35] text-[#F5EFE3] cursor-pointer shrink-0"
                  >
                    +{p.suggestedRestock}
                  </button>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h4 className="font-serif text-lg font-semibold text-[#263B35] mb-1">
              {isTa ? 'மெதுவாக விற்கும் பொருட்கள்' : 'Slow-Moving Shelf Watch'}
            </h4>
            <p className="text-xs text-[#343A36]/75 mb-3">
              {isTa
                ? 'குறைந்த வார விற்பனை — தற்போதைய இருப்பு தீரும் வரை காத்திருக்கவும்.'
                : 'Lower weekly turnover — avoid over-ordering until current stock clears.'}
            </p>
            <div className="space-y-2">
              {slowMoving.map((p) => (
                <div
                  key={p.id}
                  className="flex justify-between text-xs py-1 border-b border-[#263B35]/8 last:border-0"
                >
                  <span className="font-medium text-[#263B35] truncate">
                    {isTa ? p.tamilName : p.name}
                  </span>
                  <span className="font-mono text-[#343A36]/75 tabular-nums shrink-0">
                    {p.weeklySoldUnits}/{isTa ? 'வாரம்' : 'wk'}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>

      {/* 3. Festival Demand Intelligence */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#4D3B6E]" aria-hidden="true" />
            <h3 className="font-serif text-2xl font-semibold text-[#263B35]">
              {isTa ? '3. பண்டிகை தேவை நுண்ணறிவு' : '3. Festival Demand Intelligence'}
            </h3>
          </div>
          <StatusLabel tone="lilac">{t(language, 'demoPredictionTag')}</StatusLabel>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {FESTIVAL_TRENDS.map((fest) => (
            <Card key={fest.id} className="p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-baseline justify-between gap-2 mb-1">
                  <h4 className="font-serif text-xl font-semibold text-[#263B35]">
                    {isTa ? fest.tamilName : fest.festivalName}
                  </h4>
                  <span className="text-xs text-[#2AAA8A]">
                    {isTa ? fest.festivalName : fest.tamilName}
                  </span>
                </div>
                <p className="text-xs text-[#343A36]/70 mb-3">
                  {isTa ? fest.upcomingWindowTa : fest.upcomingWindow}
                </p>
                <p className="text-xs font-semibold text-[#4D3B6E] mb-2">
                  {isTa ? fest.projectedUpliftTa : fest.projectedUplift}
                </p>
                <p className="text-xs text-[#343A36]/90 leading-relaxed mb-3">
                  {isTa ? fest.recommendationTa : fest.recommendation}
                </p>
              </div>
              <p className="text-[11px] text-[#343A36]/65 pt-3 border-t border-[#263B35]/10">
                {isTa ? fest.sampleBasisTa : fest.sampleBasis}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* 4. Proactive Shop Assistant */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#2AAA8A]" aria-hidden="true" />
          <h3 className="font-serif text-2xl font-semibold text-[#263B35]">
            {isTa ? '4. செயலூக்க கடை உதவியாளர்' : '4. Proactive Shop Assistant'}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Card className="p-5 flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="w-4 h-4 text-[#2AAA8A]" aria-hidden="true" />
                <h4 className="font-serif text-lg font-semibold text-[#263B35]">
                  {isTa ? 'சராசரி பில் மதிப்பு' : 'Basket Size Observation'}
                </h4>
              </div>
              <p className="text-xs text-[#343A36]/85 leading-relaxed">
                {isTa ? 'தற்போதைய சராசரி பில் மதிப்பு ' : 'Your current average transaction value is '}
                <strong className="font-mono">{formatINR(avgTicket)}</strong>.{' '}
                {isTa
                  ? 'காலை நேரத்தில் பில்டர் காபியுடன் மேரி கோல்ட் பிஸ்கட்டை இணைத்து வழங்கினால் பில் மதிப்பு உயரும்.'
                  : 'Bundling Filter Coffee with Marie Gold Biscuits near the counter can lift morning walk-in bills.'}
              </p>
            </div>
            <Link
              href="/transactions"
              className={buttonClasses({ variant: 'outline', size: 'sm', className: 'shrink-0' })}
            >
              {isTa ? 'பில்களைப் பார்' : 'View Bills'}
            </Link>
          </Card>

          <Card className="p-5 flex items-start justify-between gap-4">
            <div>
              <h4 className="font-serif text-lg font-semibold text-[#263B35] mb-1">
                {isTa ? 'கடன் நினைவூட்டல்' : 'Credit Follow-up Reminder'}
              </h4>
              <p className="text-xs text-[#343A36]/85 leading-relaxed">
                {creditPatterns.length}{' '}
                {isTa ? 'வாடிக்கையாளர்களிடம் மொத்த கடன் ' : 'customers currently carry '}
                <strong className="font-mono">
                  {formatINR(creditPatterns.reduce((s, c) => s + c.outstandingCredit, 0))}
                </strong>
                {isTa
                  ? ' நிலுவையில் உள்ளது. குரல் உதவியாளர் மூலம் வரவைப் பதிவு செய்யலாம்.'
                  : ' in pending credit. Follow up calmly or record repayments via Voice Assistant.'}
              </p>
            </div>
            <Link
              href="/customers"
              className={buttonClasses({ variant: 'primary', size: 'sm', className: 'shrink-0' })}
            >
              {isTa ? 'கணக்கைத் திற' : 'Open Ledger'}
            </Link>
          </Card>
        </div>
      </section>
    </div>
  );
};
