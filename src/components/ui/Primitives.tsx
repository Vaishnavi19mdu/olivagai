'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils/format';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'emerald';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function buttonClasses({
  variant = 'primary',
  size = 'md',
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  const variants: Record<ButtonVariant, string> = {
    primary:
      'bg-[#263B35] text-[#F5EFE3] border border-[#263B35] hover:bg-[#1E2F2A] hover:-translate-y-px shadow-xs',
    emerald:
      'bg-[#2AAA8A] text-white border border-[#2AAA8A] hover:bg-[#239377] hover:-translate-y-px shadow-xs',
    secondary:
      'bg-[#FCCF7B] text-[#263B35] border border-[#E5B863] hover:bg-[#F7C463] hover:-translate-y-px',
    outline:
      'bg-[#FAF7F0] text-[#263B35] border border-[#263B35]/22 hover:border-[#263B35]/55 hover:bg-[#F5EFE3]',
    ghost:
      'bg-transparent text-[#343A36] border border-transparent hover:bg-[#263B35]/6 hover:text-[#263B35]',
  };

  const sizes: Record<ButtonSize, string> = {
    sm: 'px-3 py-1.5 text-xs gap-1.5',
    md: 'px-4 py-2 text-sm gap-2',
    lg: 'px-5 py-2.5 text-sm gap-2',
  };

  return cn(
    'inline-flex items-center justify-center font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#263B35]',
    variants[variant],
    sizes[size],
    className
  );
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}) => {
  return (
    <button
      className={buttonClasses({ variant, size, className })}
      {...props}
    >
      {children}
    </button>
  );
};

export const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => {
  return (
    <div
      className={cn(
        'bg-[#FAF7F0] border border-[#263B35]/14 rounded-lg shadow-[0_1px_2px_rgba(38,59,53,0.04)]',
        className
      )}
    >
      {children}
    </div>
  );
};

export const StatusLabel: React.FC<{
  tone: 'emerald' | 'gold' | 'rose' | 'lilac' | 'sky' | 'neutral';
  children: React.ReactNode;
  className?: string;
}> = ({ tone, children, className }) => {
  const tones = {
    emerald: 'text-[#1E7E66] bg-[#2AAA8A]/12 border-[#2AAA8A]/30',
    gold: 'text-[#7A5410] bg-[#FCCF7B]/35 border-[#D6A64E]/40',
    rose: 'text-[#84382A] bg-[#DCA99A]/30 border-[#C68674]/40',
    lilac: 'text-[#4D3B6E] bg-[#B9A8D0]/28 border-[#9D89BA]/40',
    sky: 'text-[#155E75] bg-[#81D1EC]/28 border-[#5BB8D8]/40',
    neutral: 'text-[#343A36] bg-[#263B35]/6 border-[#263B35]/15',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 text-[11px] font-medium rounded border whitespace-nowrap shrink-0',
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
};

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, maxWidthClass = 'max-w-xl', children }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#263B35]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={cn(
          'w-full bg-[#FAF7F0] border border-[#263B35]/20 rounded-lg shadow-xl overflow-hidden max-h-[90vh] flex flex-col',
          maxWidthClass
        )}
      >
        <div className="px-6 py-4 bg-[#F5EFE3] border-b border-[#263B35]/12 flex items-start justify-between gap-4">
          <div>
            <h2 id="modal-title" className="font-serif text-2xl font-semibold text-[#263B35]">
              {title}
            </h2>
            {subtitle && <p className="text-xs text-[#343A36]/75 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-[#343A36] hover:bg-[#263B35]/8 transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};
