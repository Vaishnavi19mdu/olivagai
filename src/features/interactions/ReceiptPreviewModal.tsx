'use client';

import React from 'react';
import { Download, Printer } from 'lucide-react';
import type { Transaction } from '../../data/mock/seedData';
import { useStore } from '../../data/services/storeContext';
import { t, tPaymentMethod, tPaymentStatus } from '../../lib/i18n/translations';
import { formatDateTime, formatINR } from '../../lib/utils/format';
import { OliVagaiLockup } from '../../components/ui/OliVagaiLogo';
import { Button, Modal } from '../../components/ui/Primitives';
import { downloadTextReceipt } from '../screens/CustomerDashboardScreen';

export const ReceiptPreviewModal: React.FC<{
  transaction: Transaction | null;
  onClose: () => void;
}> = ({ transaction, onClose }) => {
  const { language } = useStore();
  const isTa = language === 'ta';

  if (!transaction) return null;

  return (
    <Modal
      open={Boolean(transaction)}
      onClose={onClose}
      title={isTa ? 'தெர்மல் ரசீது முன்னோட்டம்' : 'Thermal Receipt Preview'}
      subtitle={
        isTa
          ? '58மிமீ ஒற்றை மை கவுண்டர் ரசீது · ஒலிவகை வடிவமைப்பு.'
          : 'Monochrome 58mm counter receipt formatted with OliVagai single-ink identity.'
      }
      maxWidthClass="max-w-md"
    >
      <div className="space-y-5">
        {/* Printable 58mm Thermal Receipt Area */}
        <div
          id="olivagai-printable-receipt"
          className="mx-auto max-w-[320px] bg-[#FAF7F0] border border-dashed border-[#343A36]/40 p-5 text-[#343A36] font-mono text-xs shadow-xs"
        >
          <div className="flex flex-col items-center text-center pb-3 border-b border-dashed border-[#343A36]/35">
            <OliVagaiLockup variant="mono" emblemSize={34} />
            <p className="font-sans font-semibold text-[#343A36] text-xs mt-2.5">
              Kaveri Provision Store · காவேரி மளிகை
            </p>
            <p className="font-sans text-[11px] text-[#343A36]/75">
              18 South Mada St, Mylapore, Chennai
            </p>
          </div>

          <div className="py-2.5 border-b border-dashed border-[#343A36]/35 space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span>{isTa ? 'பில் எண்:' : 'Bill No:'}</span>
              <span className="font-semibold">{transaction.id}</span>
            </div>
            <div className="flex justify-between">
              <span>{isTa ? 'தேதி:' : 'Date:'}</span>
              <span>{formatDateTime(transaction.timestamp, language)}</span>
            </div>
            <div className="flex justify-between">
              <span>{isTa ? 'வாடிக்கையாளர்:' : 'Customer:'}</span>
              <span>
                {(isTa
                  ? transaction.customerNameTa ?? transaction.customerName
                  : transaction.customerName) ?? t(language, 'walkInCustomer')}
              </span>
            </div>
            <div className="flex justify-between">
              <span>{isTa ? 'முறை:' : 'Mode:'}</span>
              <span>
                {tPaymentMethod(language, transaction.paymentMethod)} (
                {tPaymentStatus(language, transaction.paymentStatus)})
              </span>
            </div>
          </div>

          <div className="py-2.5 border-b border-dashed border-[#343A36]/35">
            <div className="flex justify-between font-semibold pb-1.5 text-[11px]">
              <span>{isTa ? 'பொருள்' : 'Item'}</span>
              <span>{isTa ? 'அளவு × விலை = தொகை' : 'Qty × Rate = Amt'}</span>
            </div>
            <div className="space-y-1.5">
              {transaction.items.map((item) => (
                <div key={item.productId} className="space-y-0.5">
                  <div className="font-sans text-[11px] font-medium text-[#343A36]">
                    {isTa ? item.tamilName : item.productName}
                  </div>
                  <div className="flex justify-between text-[11px] tabular-nums text-[#343A36]/85">
                    <span>
                      {item.quantity} × {formatINR(item.unitPrice)}
                    </span>
                    <span className="font-semibold text-[#343A36]">
                      {formatINR(item.subtotal)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="py-3 border-b border-dashed border-[#343A36]/35 flex items-baseline justify-between">
            <span className="font-sans font-semibold text-xs">
              {isTa ? 'மொத்தத் தொகை' : 'GRAND TOTAL'}
            </span>
            <span className="text-base font-bold tabular-nums">
              {formatINR(transaction.totalAmount, true)}
            </span>
          </div>

          <div className="pt-3 text-center space-y-1">
            <p className="font-tamil text-xs font-medium">நன்றி · மீண்டும் வருக</p>
            <p className="font-sans text-[10px] text-[#343A36]/70">
              Thank you · Powered by OliVagai
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 no-print">
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            {t(language, 'close')}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => downloadTextReceipt(transaction)}
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{t(language, 'downloadReceipt')}</span>
          </Button>
          <Button type="button" variant="primary" size="sm" onClick={() => window.print()}>
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>{t(language, 'printReceipt')}</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
};
