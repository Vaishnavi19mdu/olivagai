'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, Edit3, PackagePlus, Plus, Search } from 'lucide-react';
import type { Product } from '../../data/mock/seedData';
import { useStore } from '../../data/services/storeContext';
import { t, tCategory, tUnit } from '../../lib/i18n/translations';
import { formatINR, getStockStatus } from '../../lib/utils/format';
import { Button, Card, StatusLabel } from '../../components/ui/Primitives';
import { ProductFormModal } from '../interactions/ProductFormModal';

export const InventoryScreen: React.FC = () => {
  const { language, products, adjustStock } = useStore();
  const isTa = language === 'ta';
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category))),
    [products]
  );

  const lowStockItems = useMemo(
    () => products.filter((p) => p.quantity > 0 && p.quantity <= p.reorderLevel),
    [products]
  );

  const outOfStockItems = useMemo(
    () => products.filter((p) => p.quantity === 0),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.tamilName.includes(search.trim()) ||
        p.category.toLowerCase().includes(q);
      const matchesCat = categoryFilter === 'ALL' || p.category === categoryFilter;
      const matchesStock =
        stockFilter === 'all'
          ? true
          : stockFilter === 'low'
            ? p.quantity > 0 && p.quantity <= p.reorderLevel
            : p.quantity === 0;
      return matchesSearch && matchesCat && matchesStock;
    });
  }, [products, search, categoryFilter, stockFilter]);

  const totalUnits = useMemo(
    () => products.reduce((sum, p) => sum + p.quantity, 0),
    [products]
  );

  const inventoryValue = useMemo(
    () => products.reduce((sum, p) => sum + p.quantity * p.sellingPrice, 0),
    [products]
  );

  const restockSuggestions = useMemo(
    () => products.filter((p) => p.quantity <= p.reorderLevel),
    [products]
  );

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#263B35]">
            {t(language, 'inventoryTitle')}
          </h2>
          <p className="text-sm text-[#343A36]/80 mt-1">
            {isTa
              ? `${products.length} பொருட்கள் · ${lowStockItems.length} குறைந்த இருப்பு · ${outOfStockItems.length} இருப்பு இல்லை`
              : `${products.length} tracked SKUs · ${lowStockItems.length} low stock · ${outOfStockItems.length} out of stock`}
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => {
            setEditingProduct(null);
            setModalOpen(true);
          }}
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{t(language, 'addProduct')}</span>
        </Button>
      </div>

      {/* Inventory Overview Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs text-[#343A36]/75">
            {isTa ? 'மொத்த பொருட்கள்' : 'Total Products'}
          </p>
          <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#263B35] tabular-nums mt-1">
            {products.length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[#343A36]/75">
            {isTa ? 'மொத்த கையிருப்பு அலகுகள்' : 'Total Units in Stock'}
          </p>
          <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#263B35] tabular-nums mt-1">
            {totalUnits}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[#343A36]/75">
            {isTa ? 'சரக்கு மதிப்பு' : 'Stock Valuation'}
          </p>
          <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#2AAA8A] tabular-nums mt-1">
            {formatINR(inventoryValue)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[#343A36]/75">
            {isTa ? 'நிரப்ப வேண்டியவை' : 'Items Needing Restock'}
          </p>
          <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#84382A] tabular-nums mt-1">
            {restockSuggestions.length}
          </p>
        </Card>
      </div>

      {/* Low Stock & Out of Stock Quick Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-serif text-lg font-semibold text-[#263B35]">
              {t(language, 'lowStockTab')} ({lowStockItems.length})
            </h3>
            <button
              type="button"
              onClick={() => setStockFilter((f) => (f === 'low' ? 'all' : 'low'))}
              className="text-xs font-medium text-[#2AAA8A] hover:underline cursor-pointer"
            >
              {stockFilter === 'low'
                ? isTa
                  ? 'அனைத்தையும் காட்டு'
                  : 'Show All'
                : isTa
                  ? 'குறைந்தவை மட்டும்'
                  : 'Filter Low Stock'}
            </button>
          </div>
          {lowStockItems.length === 0 ? (
            <p className="text-xs text-[#343A36]/75">
              {isTa ? 'குறைந்த சரக்கு பொருட்கள் இல்லை.' : 'No items currently below reorder level.'}
            </p>
          ) : (
            <div className="space-y-2">
              {lowStockItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-[#263B35]/8 last:border-0"
                >
                  <Link
                    href={`/inventory/${item.id}`}
                    className="font-medium text-[#263B35] hover:text-[#2AAA8A] hover:underline truncate"
                  >
                    {isTa ? item.tamilName : item.name}
                  </Link>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusLabel tone="gold">
                      {item.quantity} {isTa ? 'உள்ளது' : 'left'}
                    </StatusLabel>
                    <button
                      type="button"
                      onClick={() => adjustStock(item.id, item.suggestedRestock, 'Quick restock')}
                      className="px-2 py-0.5 text-[11px] font-medium rounded bg-[#263B35] text-[#F5EFE3] hover:bg-[#1e2f2a] cursor-pointer"
                    >
                      +{item.suggestedRestock}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#84382A]" aria-hidden="true" />
              <h3 className="font-serif text-lg font-semibold text-[#263B35]">
                {t(language, 'outOfStockTab')} ({outOfStockItems.length})
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setStockFilter((f) => (f === 'out' ? 'all' : 'out'))}
              className="text-xs font-medium text-[#2AAA8A] hover:underline cursor-pointer"
            >
              {stockFilter === 'out'
                ? isTa
                  ? 'அனைத்தையும் காட்டு'
                  : 'Show All'
                : isTa
                  ? 'இருப்பற்றவை மட்டும்'
                  : 'Filter Out of Stock'}
            </button>
          </div>
          {outOfStockItems.length === 0 ? (
            <p className="text-xs text-[#343A36]/75">
              {isTa ? 'இருப்பில்லாத பொருட்கள் எதுவுமில்லை.' : 'No out-of-stock items right now.'}
            </p>
          ) : (
            <div className="space-y-2">
              {outOfStockItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-[#263B35]/8 last:border-0"
                >
                  <Link
                    href={`/inventory/${item.id}`}
                    className="font-medium text-[#263B35] hover:text-[#2AAA8A] hover:underline truncate"
                  >
                    {isTa ? item.tamilName : item.name}
                  </Link>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusLabel tone="rose">0 {isTa ? 'உள்ளது' : 'left'}</StatusLabel>
                    <button
                      type="button"
                      onClick={() => adjustStock(item.id, item.suggestedRestock, 'Restocked out-of-stock item')}
                      className="px-2 py-0.5 text-[11px] font-medium rounded bg-[#2AAA8A] text-white hover:bg-[#239377] cursor-pointer"
                    >
                      +{item.suggestedRestock}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Search & Category Filters */}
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
              placeholder={t(language, 'searchProducts')}
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#F5EFE3] border border-[#263B35]/18 rounded-md text-[#263B35]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setCategoryFilter('ALL');
                setStockFilter('all');
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                categoryFilter === 'ALL' && stockFilter === 'all'
                  ? 'bg-[#263B35] text-[#F5EFE3]'
                  : 'bg-[#F5EFE3] text-[#343A36] hover:text-[#263B35]'
              }`}
            >
              {t(language, 'allCategories')}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[#263B35] text-[#F5EFE3]'
                    : 'bg-[#F5EFE3] text-[#343A36] hover:text-[#263B35]'
                }`}
              >
                {tCategory(language, cat)}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Product Catalogue Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F5EFE3] border-b border-[#263B35]/14 text-[11px] uppercase tracking-wider text-[#343A36]/75">
                <th className="py-3 px-4 font-semibold">{isTa ? 'பொருள்' : 'Product'}</th>
                <th className="py-3 px-4 font-semibold">{isTa ? 'வகை' : 'Category'}</th>
                <th className="py-3 px-4 font-semibold text-right">{isTa ? 'விலை' : 'Price'}</th>
                <th className="py-3 px-4 font-semibold text-right">{isTa ? 'கையிருப்பு' : 'Available'}</th>
                <th className="py-3 px-4 font-semibold">{isTa ? 'நிலை' : 'Status'}</th>
                <th className="py-3 px-4 font-semibold text-right">
                  {isTa ? 'மாற்றம் & திருத்தம்' : 'Quick Stock & Edit'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#263B35]/10 text-sm">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-[#343A36]/75">
                    {isTa
                      ? 'தேடலுக்குப் பொருந்தும் பொருட்கள் எதுவுமில்லை.'
                      : 'No products match your search or filter.'}
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const status = getStockStatus(product.quantity, product.reorderLevel);
                  return (
                    <tr key={product.id} className="hover:bg-[#F5EFE3]/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <Link
                          href={`/inventory/${product.id}`}
                          className="font-medium text-[#263B35] hover:text-[#2AAA8A] hover:underline block"
                        >
                          {isTa ? product.tamilName : product.name}
                        </Link>
                        <p className="text-xs text-[#2AAA8A] mt-0.5">
                          {isTa ? product.name : product.tamilName}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#343A36]/85">
                        {tCategory(language, product.category)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums text-[#263B35]">
                        {formatINR(product.sellingPrice)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#263B35]">
                        {product.quantity}{' '}
                        <span className="text-xs text-[#343A36]/65">
                          {tUnit(language, product.unit)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        {status === 'in-stock' && (
                          <StatusLabel tone="emerald">{t(language, 'inStock')}</StatusLabel>
                        )}
                        {status === 'low-stock' && (
                          <StatusLabel tone="gold">{t(language, 'lowStock')}</StatusLabel>
                        )}
                        {status === 'out-of-stock' && (
                          <StatusLabel tone="rose">{t(language, 'outOfStock')}</StatusLabel>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => adjustStock(product.id, -1, 'Quick -1 adjustment')}
                            disabled={product.quantity <= 0}
                            className="px-2 py-1 text-xs font-mono rounded border border-[#263B35]/20 hover:bg-[#263B35]/8 disabled:opacity-35 cursor-pointer"
                            aria-label={`Decrease ${product.name}`}
                          >
                            -1
                          </button>
                          <button
                            type="button"
                            onClick={() => adjustStock(product.id, 1, 'Quick +1 adjustment')}
                            className="px-2 py-1 text-xs font-mono rounded border border-[#263B35]/20 hover:bg-[#263B35]/8 cursor-pointer"
                            aria-label={`Increase ${product.name}`}
                          >
                            +1
                          </button>
                          <button
                            type="button"
                            onClick={() => adjustStock(product.id, 10, 'Quick +10 restock')}
                            className="px-2 py-1 text-xs font-mono rounded bg-[#2AAA8A]/12 text-[#1E7E66] border border-[#2AAA8A]/30 hover:bg-[#2AAA8A]/20 cursor-pointer"
                          >
                            +10
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProduct(product);
                              setModalOpen(true);
                            }}
                            className="p-1.5 rounded border border-[#263B35]/18 text-[#263B35] hover:bg-[#263B35]/8 cursor-pointer"
                            aria-label={`Edit ${product.name}`}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Restock Suggestions Strip */}
      {restockSuggestions.length > 0 && (
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-3">
            <PackagePlus className="w-4 h-4 text-[#2AAA8A]" aria-hidden="true" />
            <h3 className="font-serif text-xl font-semibold text-[#263B35]">
              {t(language, 'restockSuggestions')}
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {restockSuggestions.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-md bg-[#F5EFE3] border border-[#263B35]/12 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#263B35] truncate">
                    {isTa ? item.tamilName : item.name}
                  </p>
                  <p className="text-[11px] text-[#343A36]/75">
                    {isTa
                      ? `வார விற்பனை: ${item.weeklySoldUnits} · சேர்க்க: +${item.suggestedRestock}`
                      : `Weekly velocity: ${item.weeklySoldUnits} · Add ${item.suggestedRestock}`}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => adjustStock(item.id, item.suggestedRestock, 'Suggested restock')}
                >
                  +{item.suggestedRestock}
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      <ProductFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editingProduct={editingProduct}
      />
    </div>
  );
};
