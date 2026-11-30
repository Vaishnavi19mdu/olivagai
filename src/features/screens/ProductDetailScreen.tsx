'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Edit3, Package, Plus } from 'lucide-react';
import { useStore } from '../../data/services/storeContext';
import { t, tActor, tCategory, tUnit } from '../../lib/i18n/translations';
import { formatDateTime, formatINR, getStockStatus } from '../../lib/utils/format';
import { BackButton } from '../../components/ui/BackButton';
import { Button, Card, StatusLabel } from '../../components/ui/Primitives';
import { ProductFormModal } from '../interactions/ProductFormModal';

export const ProductDetailScreen: React.FC<{ productId: string }> = ({ productId }) => {
  const { language, products, stockAdjustments, adjustStock } = useStore();
  const isTa = language === 'ta';

  const product = useMemo(
    () => products.find((p) => p.id === productId) ?? null,
    [products, productId]
  );

  const productHistory = useMemo(
    () => stockAdjustments.filter((adj) => adj.productId === productId),
    [stockAdjustments, productId]
  );

  const [delta, setDelta] = useState(10);
  const [reason, setReason] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  if (!product) {
    return (
      <Card className="max-w-lg mx-auto my-10 p-8 text-center space-y-4">
        <Package className="w-8 h-8 text-[#263B35]/60 mx-auto" aria-hidden="true" />
        <h2 className="font-serif text-2xl font-semibold text-[#263B35]">
          {isTa ? 'பொருள் கிடைக்கவில்லை' : 'Product Not Found'}
        </h2>
        <p className="text-sm text-[#343A36]/80">
          {isTa
            ? 'இந்தப் பொருள் பட்டியலில் இல்லை அல்லது நீக்கப்பட்டுள்ளது.'
            : 'This item is not in your store catalogue.'}
        </p>
        <div className="flex justify-center gap-3">
          <BackButton fallbackRoute="/inventory" variant="primary" />
        </div>
      </Card>
    );
  }

  const status = getStockStatus(product.quantity, product.reorderLevel);

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (delta === 0) return;
    const cleanReason =
      reason.trim() || (isTa ? 'சரக்கு விவரப் பக்க மாற்றம்' : 'Product detail stock update');
    adjustStock(product.id, delta, cleanReason);
    setNotice(
      isTa
        ? `${product.tamilName} இருப்பு ${delta > 0 ? `+${delta}` : delta} புதுப்பிக்கப்பட்டது.`
        : `Updated stock by ${delta > 0 ? `+${delta}` : delta}.`
    );
    setReason('');
    window.setTimeout(() => setNotice(null), 2600);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <BackButton fallbackRoute="/inventory" variant="inline" />

          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#263B35]">
              {isTa ? product.tamilName : product.name}
            </h2>
            <StatusLabel
              tone={status === 'in-stock' ? 'emerald' : status === 'low-stock' ? 'gold' : 'rose'}
            >
              {status === 'in-stock'
                ? t(language, 'inStock')
                : status === 'low-stock'
                  ? t(language, 'lowStock')
                  : t(language, 'outOfStock')}
            </StatusLabel>
          </div>
          <p className="text-sm text-[#2AAA8A] font-medium">
            {isTa ? product.name : product.tamilName} · {tCategory(language, product.category)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t(language, 'editProductBtn')}</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() =>
              adjustStock(
                product.id,
                product.suggestedRestock,
                isTa ? 'பரிந்துரைக்கப்பட்ட சரக்கு நிரப்பு' : 'Suggested restock'
              )
            }
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {isTa ? 'விரைவு சேர்ப்பு' : 'Restock'} +{product.suggestedRestock}
            </span>
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <p className="text-xs text-[#343A36]/75">{isTa ? 'விற்பனை விலை' : 'Selling Price'}</p>
          <p className="font-serif text-3xl font-semibold text-[#263B35] tabular-nums mt-1">
            {formatINR(product.sellingPrice)}
          </p>
          <p className="text-xs text-[#343A36]/65 mt-1">
            / {tUnit(language, product.unit)} · GST {product.gstRate}%
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-xs text-[#343A36]/75">{isTa ? 'தற்போதைய கையிருப்பு' : 'On Hand Stock'}</p>
          <p className="font-serif text-3xl font-semibold text-[#263B35] tabular-nums mt-1">
            {product.quantity}
          </p>
          <p className="text-xs text-[#343A36]/65 mt-1">{tUnit(language, product.unit)}</p>
        </Card>

        <Card className="p-5">
          <p className="text-xs text-[#343A36]/75">{isTa ? 'எச்சரிக்கை அளவு' : 'Reorder Level'}</p>
          <p className="font-serif text-3xl font-semibold text-[#263B35] tabular-nums mt-1">
            {product.reorderLevel}
          </p>
          <p className="text-xs text-[#343A36]/65 mt-1">
            {isTa ? `பரிந்துரை: +${product.suggestedRestock}` : `Suggested: +${product.suggestedRestock}`}
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-xs text-[#343A36]/75">{isTa ? 'வார விற்பனை' : 'Weekly Velocity'}</p>
          <p className="font-serif text-3xl font-semibold text-[#2AAA8A] tabular-nums mt-1">
            {product.weeklySoldUnits}
          </p>
          <p className="text-xs text-[#343A36]/65 mt-1">
            {isTa ? 'கடந்த 7 நாட்களில் விற்றது' : 'Units sold this week'}
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-5 p-6">
          <h3 className="font-serif text-xl font-semibold text-[#263B35] mb-4">
            {t(language, 'stockAdjustmentTitle')}
          </h3>
          <form onSubmit={handleAdjustSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#263B35] mb-1.5">
                {isTa ? 'அளவு மாற்றம் (+/-)' : 'Quantity Adjustment (+/-)'}
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {[-5, -1, 5, 10, 25].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setDelta(val)}
                    className={`px-2.5 py-1.5 text-xs font-mono rounded border cursor-pointer ${
                      delta === val
                        ? 'bg-[#263B35] text-[#F5EFE3] border-[#263B35]'
                        : 'bg-[#F5EFE3] text-[#263B35] border-[#263B35]/18'
                    }`}
                  >
                    {val > 0 ? `+${val}` : val}
                  </button>
                ))}
                <input
                  type="number"
                  value={delta}
                  onChange={(e) => setDelta(parseInt(e.target.value || '0', 10))}
                  className="w-20 px-2.5 py-1.5 text-xs font-mono bg-[#F5EFE3] border border-[#263B35]/18 rounded text-center"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#263B35] mb-1.5">
                {isTa ? 'காரணம்' : 'Reason'}
              </label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={t(language, 'adjustmentReasonPlaceholder')}
                className="w-full px-3 py-2 text-sm bg-[#F5EFE3] border border-[#263B35]/18 rounded-md text-[#263B35]"
              />
            </div>

            {notice && (
              <p className="text-xs font-medium text-[#1E7E66] bg-[#2AAA8A]/10 px-3 py-2 rounded-md">
                {notice}
              </p>
            )}

            <Button type="submit" variant="primary" className="w-full">
              {t(language, 'adjustStockBtn')}
            </Button>
          </form>
        </Card>

        <Card className="lg:col-span-7 p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="font-serif text-xl font-semibold text-[#263B35]">
              {t(language, 'stockHistoryTitle')}
            </h3>
            <Link href="/inventory" className="text-xs font-medium text-[#2AAA8A] hover:underline">
              {t(language, 'backToInventory')}
            </Link>
          </div>

          {productHistory.length === 0 ? (
            <p className="text-sm text-[#343A36]/75">
              {isTa
                ? 'இந்தப் பொருளுக்குச் சமீபத்திய சரக்கு மாற்றங்கள் இல்லை.'
                : 'No recent manual stock adjustments recorded for this item.'}
            </p>
          ) : (
            <div className="divide-y divide-[#263B35]/10">
              {productHistory.map((adj) => (
                <div key={adj.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <p className="font-medium text-[#263B35]">
                      {isTa ? adj.reasonTa ?? adj.reason : adj.reason}
                    </p>
                    <p className="text-[#343A36]/65 mt-0.5">
                      {tActor(language, adj.staffName)} · {formatDateTime(adj.timestamp, language)}
                    </p>
                  </div>
                  <StatusLabel tone={adj.delta >= 0 ? 'emerald' : 'rose'}>
                    {adj.delta > 0 ? `+${adj.delta}` : adj.delta} {tUnit(language, product.unit)}
                  </StatusLabel>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <ProductFormModal open={editOpen} onClose={() => setEditOpen(false)} editingProduct={product} />
    </div>
  );
};
