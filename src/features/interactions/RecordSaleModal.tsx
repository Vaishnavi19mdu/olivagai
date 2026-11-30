'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useStore } from '../../data/services/storeContext';
import type { PaymentMethod, Transaction } from '../../data/mock/seedData';
import { t, tPaymentMethod } from '../../lib/i18n/translations';
import { formatINR } from '../../lib/utils/format';
import { Button, Modal } from '../../components/ui/Primitives';

interface LineDraft {
  productId: string;
  quantity: number;
}

export const RecordSaleModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onSaleRecorded?: (txn: Transaction) => void;
}> = ({ open, onClose, onSaleRecorded }) => {
  const { language, products, customers, recordSale } = useStore();
  const isTa = language === 'ta';
  const availableProducts = useMemo(() => products.filter((p) => p.quantity > 0), [products]);

  const [lines, setLines] = useState<LineDraft[]>(() => [
    { productId: availableProducts[0]?.id ?? '', quantity: 1 },
  ]);
  const [customerId, setCustomerId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [error, setError] = useState<string | null>(null);

  const validLines = lines
    .map((line) => {
      const product = products.find((p) => p.id === line.productId);
      return product ? { ...line, product } : null;
    })
    .filter((x): x is { productId: string; quantity: number; product: (typeof products)[number] } => x !== null);

  const grandTotal = validLines.reduce(
    (sum, item) => sum + item.product.sellingPrice * item.quantity,
    0
  );

  const handleAddLine = () => {
    const unused = availableProducts.find((p) => !lines.some((l) => l.productId === p.id));
    if (!unused && availableProducts.length === 0) return;
    setLines((prev) => [
      ...prev,
      { productId: (unused ?? availableProducts[0]).id, quantity: 1 },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (validLines.length === 0 || grandTotal <= 0) {
      setError(isTa ? 'குறைந்தது ஒரு பொருளைத் தேர்வு செய்யவும்.' : 'Select at least one in-stock product.');
      return;
    }

    for (const item of validLines) {
      if (item.quantity > item.product.quantity) {
        setError(
          isTa
            ? `${item.product.tamilName}: ${item.product.quantity} மட்டுமே உள்ளது.`
            : `Only ${item.product.quantity} available for ${item.product.name}.`
        );
        return;
      }
    }

    if (paymentMethod === 'Credit' && !customerId) {
      setError(
        isTa
          ? 'கடன் விற்பனைக்கு வாடிக்கையாளரைத் தேர்வு செய்யவும்.'
          : 'Please select a known customer to record a Credit sale.'
      );
      return;
    }

    const txn = recordSale({
      items: validLines.map((l) => ({ productId: l.productId, quantity: l.quantity })),
      customerId: customerId || null,
      paymentMethod,
      source: 'Counter',
    });

    if (txn) {
      onSaleRecorded?.(txn);
      setLines([{ productId: availableProducts[0]?.id ?? '', quantity: 1 }]);
      setCustomerId('');
      setPaymentMethod('UPI');
      onClose();
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t(language, 'recordSaleBtn')}
      subtitle={
        isTa
          ? 'பில் பதிவு செய்யப்பட்டு சரக்கு இருப்பும் வாடிக்கையாளர் கணக்கும் உடனே புதுப்பிக்கப்படும்.'
          : 'Updates transaction ledger, reduces stock, and syncs customer totals.'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#343A36]/80">
              {isTa ? 'பொருட்கள்' : 'Items'}
            </label>
            <Button type="button" variant="outline" size="sm" onClick={handleAddLine}>
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isTa ? 'பொருள் சேர்' : 'Add Item'}</span>
            </Button>
          </div>

          {lines.map((line, index) => {
            const selected = products.find((p) => p.id === line.productId);
            return (
              <div
                key={`${line.productId}-${index}`}
                className="grid grid-cols-12 gap-2.5 items-center bg-[#F5EFE3] p-3 rounded-md border border-[#263B35]/12"
              >
                <div className="col-span-7">
                  <select
                    value={line.productId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setLines((prev) =>
                        prev.map((item, idx) =>
                          idx === index ? { ...item, productId: nextId, quantity: 1 } : item
                        )
                      );
                    }}
                    className="w-full px-2.5 py-1.5 text-sm bg-[#FAF7F0] border border-[#263B35]/20 rounded-md text-[#263B35]"
                  >
                    {availableProducts.map((prod) => (
                      <option key={prod.id} value={prod.id}>
                        {isTa ? prod.tamilName : prod.name} — {formatINR(prod.sellingPrice)} (
                        {prod.quantity})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-3">
                  <input
                    type="number"
                    min={1}
                    max={selected?.quantity ?? 99}
                    value={line.quantity}
                    onChange={(e) => {
                      const q = Math.max(1, parseInt(e.target.value || '1', 10));
                      setLines((prev) =>
                        prev.map((item, idx) => (idx === index ? { ...item, quantity: q } : item))
                      );
                    }}
                    className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-[#FAF7F0] border border-[#263B35]/20 rounded-md text-[#263B35]"
                    aria-label="Quantity"
                  />
                </div>

                <div className="col-span-2 flex items-center justify-end gap-1">
                  <span className="text-xs font-mono font-medium tabular-nums text-[#263B35]">
                    {selected ? formatINR(selected.sellingPrice * line.quantity) : '—'}
                  </span>
                  {lines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setLines((prev) => prev.filter((_, idx) => idx !== index))}
                      className="p-1 text-[#84382A] hover:bg-[#DCA99A]/25 rounded cursor-pointer"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#343A36]/80 mb-1.5">
              {isTa ? 'வாடிக்கையாளர் (விருப்பம்)' : 'Customer (Optional)'}
            </label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#F5EFE3] border border-[#263B35]/20 rounded-md text-[#263B35]"
            >
              <option value="">{t(language, 'walkInCustomer')}</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.tamilName})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#343A36]/80 mb-1.5">
              {isTa ? 'கட்டண முறை' : 'Payment Method'}
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['UPI', 'Cash', 'Credit'] as PaymentMethod[]).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                    paymentMethod === method
                      ? 'bg-[#263B35] text-[#F5EFE3] border-[#263B35]'
                      : 'bg-[#F5EFE3] text-[#263B35] border-[#263B35]/20 hover:border-[#263B35]/50'
                  }`}
                >
                  {tPaymentMethod(language, method)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {error && (
          <p className="text-xs text-[#84382A] bg-[#DCA99A]/25 border border-[#C68674]/40 px-3 py-2 rounded-md">
            {error}
          </p>
        )}

        <div className="pt-4 border-t border-[#263B35]/14 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#343A36]/70">
              {isTa ? 'மொத்த பில் தொகை' : 'Total Bill Amount'}
            </p>
            <p className="font-serif text-2xl font-semibold text-[#263B35] tabular-nums">
              {formatINR(grandTotal)}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Button type="button" variant="outline" onClick={onClose}>
              {t(language, 'cancel')}
            </Button>
            <Button type="submit" variant="primary">
              {isTa ? 'விற்பனையை உறுதி செய்' : 'Confirm Sale'}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
