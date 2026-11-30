'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Minus, Plus, Search, ShoppingCart, Trash2 } from 'lucide-react';
import type { PaymentMethod, Transaction } from '../../data/mock/seedData';
import { useStore } from '../../data/services/storeContext';
import { t, tPaymentMethod, tUnit } from '../../lib/i18n/translations';
import { formatINR } from '../../lib/utils/format';
import { useNavigation } from '../../lib/navigation/NavigationContext';
import { Button, Card, StatusLabel } from '../../components/ui/Primitives';

interface CartItem {
  productId: string;
  quantity: number;
}

export const QuickBillingPOS: React.FC<{
  standalone?: boolean;
  onSaleCompleted?: (txn: Transaction) => void;
}> = ({ standalone = false, onSaleCompleted }) => {
  const { navigate } = useNavigation();
  const { language, role, products, customers, recordSale } = useStore();
  const isTa = language === 'ta';

  const [billSearch, setBillSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([
    { productId: 'prod-rice', quantity: 1 },
    { productId: 'prod-milk', quantity: 2 },
  ]);
  const [billCustomerId, setBillCustomerId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [billError, setBillError] = useState<string | null>(null);

  const catalogMatches = useMemo(() => {
    const q = billSearch.trim().toLowerCase();
    return products
      .filter(
        (p) =>
          p.quantity > 0 &&
          (!q || p.name.toLowerCase().includes(q) || p.tamilName.includes(billSearch.trim()))
      )
      .slice(0, standalone ? 10 : 6);
  }, [products, billSearch, standalone]);

  const resolvedCart = useMemo(() => {
    return cart
      .map((line) => {
        const product = products.find((p) => p.id === line.productId);
        return product ? { ...line, product } : null;
      })
      .filter(
        (x): x is { productId: string; quantity: number; product: (typeof products)[number] } =>
          x !== null
      );
  }, [cart, products]);

  const cartTotals = useMemo(() => {
    const total = resolvedCart.reduce(
      (s, line) => s + line.product.sellingPrice * line.quantity,
      0
    );
    const gst = resolvedCart.reduce(
      (s, line) =>
        s + Math.round((line.product.sellingPrice * line.quantity * line.product.gstRate) / 100),
      0
    );
    return {
      subtotal: Math.max(0, total - gst),
      gst,
      grandTotal: total,
    };
  }, [resolvedCart]);

  const addToCart = (productId: string) => {
    setBillError(null);
    const prod = products.find((p) => p.id === productId);
    if (!prod || prod.quantity <= 0) return;
    setCart((prev) => {
      const existing = prev.find((c) => c.productId === productId);
      if (existing) {
        return prev.map((c) =>
          c.productId === productId
            ? { ...c, quantity: Math.min(prod.quantity, c.quantity + 1) }
            : c
        );
      }
      return [...prev, { productId, quantity: 1 }];
    });
  };

  const updateCartQty = (productId: string, delta: number) => {
    setBillError(null);
    const prod = products.find((p) => p.id === productId);
    const maxQty = prod?.quantity ?? 99;
    setCart((prev) =>
      prev
        .map((c) =>
          c.productId === productId
            ? { ...c, quantity: Math.min(maxQty, c.quantity + delta) }
            : c
        )
        .filter((c) => c.quantity > 0)
    );
  };

  const handleCompleteSale = () => {
    setBillError(null);
    if (resolvedCart.length === 0) {
      setBillError(isTa ? 'பில் செய்ய பொருட்களைச் சேர்க்கவும்.' : 'Add at least one item to the bill.');
      return;
    }
    if (paymentMethod === 'Credit' && !billCustomerId) {
      setBillError(
        isTa ? 'கடன் பில்லுக்கு வாடிக்கையாளரைத் தேர்வு செய்யவும்.' : 'Select a customer for Credit billing.'
      );
      return;
    }
    for (const line of resolvedCart) {
      if (line.quantity > line.product.quantity) {
        setBillError(
          isTa
            ? `${line.product.tamilName}: ${line.product.quantity} மட்டுமே உள்ளது.`
            : `Only ${line.product.quantity} left for ${line.product.name}.`
        );
        return;
      }
    }

    const txn = recordSale({
      items: resolvedCart.map((c) => ({ productId: c.productId, quantity: c.quantity })),
      customerId: billCustomerId || null,
      paymentMethod,
      source: 'Counter',
      handledBy: role === 'staff' ? 'Kavitha' : 'Sundararajan',
    });

    if (txn) {
      setCart([]);
      setBillCustomerId('');
      if (onSaleCompleted) {
        onSaleCompleted(txn);
      } else {
        navigate(`/transactions/${txn.id}`);
      }
    }
  };

  return (
    <Card className="p-6 flex flex-col justify-between space-y-5 h-full">
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-[#2AAA8A]" aria-hidden="true" />
            <h3 className="font-serif text-xl font-semibold text-[#263B35]">
              {t(language, 'quickBillingTitle')}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {!standalone && (
              <Link
                href="/billing"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#2AAA8A] hover:underline"
              >
                <span>{isTa ? 'முழு திரை' : 'Open POS'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            )}
            <StatusLabel tone="sky">{t(language, 'roleStaffBadge')}</StatusLabel>
          </div>
        </div>

        {/* Product Search & Quick Pick Chips */}
        <div className="relative mb-3">
          <Search
            className="w-4 h-4 text-[#343A36]/60 absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={billSearch}
            onChange={(e) => setBillSearch(e.target.value)}
            placeholder={t(language, 'searchProducts')}
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#F5EFE3] border border-[#263B35]/18 rounded-md text-[#263B35]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {catalogMatches.map((prod) => (
            <button
              key={prod.id}
              type="button"
              onClick={() => addToCart(prod.id)}
              className="px-2.5 py-1.5 text-xs rounded-md bg-[#F5EFE3] border border-[#263B35]/16 hover:border-[#2AAA8A] text-[#263B35] cursor-pointer transition-colors"
            >
              + {(isTa ? prod.tamilName : prod.name).split(' (')[0]} ·{' '}
              <span className="font-mono font-semibold">{formatINR(prod.sellingPrice)}</span>
            </button>
          ))}
        </div>

        {/* Active Cart Lines */}
        <div className="border border-[#263B35]/12 rounded-md bg-[#F5EFE3]/60 divide-y divide-[#263B35]/10">
          {resolvedCart.length === 0 ? (
            <p className="p-4 text-xs text-[#343A36]/75 text-center">
              {isTa
                ? 'பில் போட மேலே உள்ள பொருட்களைத் தட்டவும்.'
                : 'Tap products above to add them to the counter bill.'}
            </p>
          ) : (
            resolvedCart.map((line) => (
              <div
                key={line.productId}
                className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-medium text-[#263B35] truncate">
                    {isTa ? line.product.tamilName : line.product.name}
                  </p>
                  <p className="text-[#343A36]/70 font-mono">
                    {formatINR(line.product.sellingPrice)} / {tUnit(language, line.product.unit)}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="inline-flex items-center border border-[#263B35]/20 rounded bg-[#FAF7F0]">
                    <button
                      type="button"
                      onClick={() => updateCartQty(line.productId, -1)}
                      className="p-1.5 text-[#263B35] hover:bg-[#263B35]/8 cursor-pointer"
                      aria-label={isTa ? 'அளவைக் குறை' : 'Decrease quantity'}
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="px-2.5 font-mono font-semibold tabular-nums">
                      {line.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(line.productId, 1)}
                      className="p-1.5 text-[#263B35] hover:bg-[#263B35]/8 cursor-pointer"
                      aria-label={isTa ? 'அளவைக் கூட்டு' : 'Increase quantity'}
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <span className="font-mono font-semibold text-[#263B35] tabular-nums w-14 text-right">
                    {formatINR(line.product.sellingPrice * line.quantity)}
                  </span>

                  <button
                    type="button"
                    onClick={() => updateCartQty(line.productId, -line.quantity)}
                    className="p-1 text-[#84382A] hover:bg-[#DCA99A]/25 rounded cursor-pointer"
                    aria-label={isTa ? 'பொருளை நீக்கு' : 'Remove item'}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Customer, Payment Mode & Complete Sale */}
      <div className="space-y-3 pt-2 border-t border-[#263B35]/12">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select
            value={billCustomerId}
            onChange={(e) => setBillCustomerId(e.target.value)}
            className="px-3 py-2 text-xs bg-[#F5EFE3] border border-[#263B35]/18 rounded-md text-[#263B35]"
            aria-label={isTa ? 'வாடிக்கையாளர்' : 'Customer'}
          >
            <option value="">{t(language, 'walkInCustomer')}</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {isTa ? c.tamilName : c.name}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-3 gap-1.5">
            {(['UPI', 'Cash', 'Credit'] as PaymentMethod[]).map((method) => (
              <button
                key={method}
                type="button"
                onClick={() => setPaymentMethod(method)}
                className={`py-2 text-xs font-medium rounded-md border cursor-pointer transition-colors ${
                  paymentMethod === method
                    ? 'bg-[#263B35] text-[#F5EFE3] border-[#263B35]'
                    : 'bg-[#F5EFE3] text-[#263B35] border-[#263B35]/18'
                }`}
              >
                {tPaymentMethod(language, method)}
              </button>
            ))}
          </div>
        </div>

        {billError && (
          <p className="text-xs text-[#84382A] bg-[#DCA99A]/25 px-3 py-2 rounded-md">
            {billError}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-xs text-[#343A36]/80 space-y-0.5">
            <p>
              {isTa ? 'துணை மொத்தம்' : 'Subtotal'}:{' '}
              <span className="font-mono font-medium">{formatINR(cartTotals.subtotal)}</span> ·{' '}
              {isTa ? 'வரி (GST)' : 'GST'}:{' '}
              <span className="font-mono font-medium">{formatINR(cartTotals.gst)}</span>
            </p>
            <p className="font-serif text-2xl font-semibold text-[#263B35] tabular-nums">
              {formatINR(cartTotals.grandTotal)}
            </p>
          </div>
          <Button type="button" variant="primary" onClick={handleCompleteSale}>
            {t(language, 'completeSaleBtn')}
          </Button>
        </div>
      </div>
    </Card>
  );
};
