'use client';

import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '../../data/services/storeContext';
import { useI18n } from '../../lib/i18n';
import { useNavigation } from '../../lib/navigation/NavigationContext';
import { cn } from '../../lib/utils/format';
import { buttonClasses } from './Primitives';

export interface BackButtonProps {
  fallbackRoute?: string;
  label?: string;
  variant?: 'header' | 'icon' | 'inline' | 'primary';
  className?: string;
}

export const BackButton: React.FC<BackButtonProps> = ({
  fallbackRoute,
  label,
  variant = 'header',
  className,
}) => {
  const { role } = useStore();
  const { t } = useI18n();
  const { goBack } = useNavigation();

  const resolvedLabel = label ?? t('backBtn');

  const handleClick = () => {
    goBack(fallbackRoute, role);
  };

  if (variant === 'primary') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={resolvedLabel}
        data-testid="back-button"
        className={buttonClasses({ variant: 'primary', size: 'md', className })}
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>{resolvedLabel}</span>
      </button>
    );
  }

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={resolvedLabel}
        data-testid="back-button"
        className={cn(
          'p-2 rounded-md bg-[#FAF7F0] border border-[#263B35]/18 text-[#263B35] hover:border-[#263B35]/45 hover:bg-[#F5EFE3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#263B35] transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center shrink-0',
          className
        )}
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
      </button>
    );
  }

  if (variant === 'inline') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={resolvedLabel}
        data-testid="back-button"
        className={cn(
          'inline-flex items-center gap-1.5 text-xs font-medium text-[#263B35] hover:text-[#2AAA8A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#263B35] rounded px-1 py-0.5 -ml-1 transition-colors cursor-pointer',
          className
        )}
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{resolvedLabel}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={resolvedLabel}
      data-testid="back-button"
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md bg-[#FAF7F0] border border-[#263B35]/18 text-[#263B35] hover:border-[#263B35]/45 hover:bg-[#F5EFE3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#263B35] transition-colors cursor-pointer shrink-0',
        className
      )}
    >
      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
      <span>{resolvedLabel}</span>
    </button>
  );
};
