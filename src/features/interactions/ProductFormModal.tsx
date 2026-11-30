'use client';

import React, { useEffect, useState } from 'react';
import type { Product } from '../../data/mock/seedData';
import { useStore } from '../../data/services/storeContext';
import { t, tCategory } from '../../lib/i18n/translations';
import { Button, Modal } from '../../components/ui/Primitives';

const CATEGORIES: Product['category'][] = [
  'Grains & Staples',
  'Dairy & Beverages',
  'Oils & Cooking',
  'Snacks & Biscuits',
  'Personal Care',
];

export const ProductFormModal: React.FC<{
  open: boolean;
  onClose: () => void;
  editingProduct: Product | null;
}> = ({ open, onClose, editingProduct }) => {
  const { language, addProduct, updateProduct } = useStore();
  const isTa = language === 'ta';

  const [name, setName] = useState('');
  const [tamilName, setTamilName] = useState('');
  const [category, setCategory] = useState<Product['category']>('Grains & Staples');
  const [unit, setUnit] = useState('packet');
  const [sellingPrice, setSellingPrice] = useState('50');
  const [quantity, setQuantity] = useState('20');
  const [reorderLevel, setReorderLevel] = useState('8');

  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name);
      setTamilName(editingProduct.tamilName);
      setCategory(editingProduct.category);
      setUnit(editingProduct.unit);
      setSellingPrice(String(editingProduct.sellingPrice));
      setQuantity(String(editingProduct.quantity));
      setReorderLevel(String(editingProduct.reorderLevel));
    } else {
      setName('');
      setTamilName('');
      setCategory('Grains & Staples');
      setUnit('packet');
      setSellingPrice('60');
      setQuantity('20');
      setReorderLevel('8');
    }
  }, [editingProduct, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const priceNum = Math.max(1, Number(sellingPrice) || 0);
    const qtyNum = Math.max(0, Number(quantity) || 0);
    const reorderNum = Math.max(1, Number(reorderLevel) || 5);

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: name.trim(),
        tamilName: tamilName.trim() || name.trim(),
        category,
        unit: unit.trim() || 'unit',
        sellingPrice: priceNum,
        quantity: qtyNum,
        reorderLevel: reorderNum,
      });
    } else {
      addProduct({
        name: name.trim(),
        tamilName: tamilName.trim() || name.trim(),
        category,
        unit: unit.trim() || 'unit',
        sellingPrice: priceNum,
        quantity: qtyNum,
        reorderLevel: reorderNum,
        suggestedRestock: Math.max(15, reorderNum * 2),
      });
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        editingProduct
          ? isTa
            ? 'பொருளைத் திருத்து'
            : 'Edit Product'
          : isTa
            ? 'புதிய பொருளைச் சேர்'
            : 'Add New Product'
      }
      subtitle={
        isTa
          ? 'மாற்றங்கள் பில்லிங், குரல் மற்றும் சரக்கு எச்சரிக்கைகளில் உடனே பிரதிபலிக்கும்.'
          : 'Changes synchronize immediately across billing, voice, and stock alerts.'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#343A36] mb-1">
              {isTa ? 'பொருள் பெயர் (English)' : 'Product Name (English)'}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Gold Winner Sunflower Oil (1L)"
              className="w-full px-3 py-2 text-sm bg-[#F5EFE3] border border-[#263B35]/20 rounded-md text-[#263B35]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#343A36] mb-1">
              {isTa ? 'தமிழ் பெயர்' : 'Tamil Name (தமிழ் பெயர்)'}
            </label>
            <input
              type="text"
              value={tamilName}
              onChange={(e) => setTamilName(e.target.value)}
              placeholder="எ.கா., சமையல் எண்ணெய்"
              className="w-full px-3 py-2 text-sm font-tamil bg-[#F5EFE3] border border-[#263B35]/20 rounded-md text-[#263B35]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#343A36] mb-1">
              {isTa ? 'வகை' : 'Category'}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Product['category'])}
              className="w-full px-3 py-2 text-sm bg-[#F5EFE3] border border-[#263B35]/20 rounded-md text-[#263B35]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {tCategory(language, cat)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#343A36] mb-1">
              {isTa ? 'அலகு' : 'Unit'}
            </label>
            <input
              type="text"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="packet / bottle / bar"
              className="w-full px-3 py-2 text-sm bg-[#F5EFE3] border border-[#263B35]/20 rounded-md text-[#263B35]"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#343A36] mb-1">
              {isTa ? 'விலை (₹)' : 'Price (₹)'}
            </label>
            <input
              type="number"
              min={1}
              required
              value={sellingPrice}
              onChange={(e) => setSellingPrice(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F5EFE3] border border-[#263B35]/20 rounded-md text-[#263B35]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#343A36] mb-1">
              {isTa ? 'கையிருப்பு' : 'Stock Qty'}
            </label>
            <input
              type="number"
              min={0}
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F5EFE3] border border-[#263B35]/20 rounded-md text-[#263B35]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#343A36] mb-1">
              {isTa ? 'எச்சரிக்கை அளவு' : 'Alert At'}
            </label>
            <input
              type="number"
              min={1}
              required
              value={reorderLevel}
              onChange={(e) => setReorderLevel(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F5EFE3] border border-[#263B35]/20 rounded-md text-[#263B35]"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#263B35]/12 flex justify-end gap-2.5">
          <Button type="button" variant="outline" onClick={onClose}>
            {t(language, 'cancel')}
          </Button>
          <Button type="submit" variant="primary">
            {editingProduct ? t(language, 'save') : t(language, 'addProduct')}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
