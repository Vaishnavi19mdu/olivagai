import React from 'react';

export type LogoVariant = 'ivory' | 'forest' | 'mono';

export const OliVagaiEmblem: React.FC<{
  variant?: LogoVariant;
  size?: number;
  compact?: boolean;
  className?: string;
}> = ({ variant = 'ivory', size = 36, compact = false, className = '' }) => {
  const isForest = variant === 'forest';
  const isMono = variant === 'mono';

  const arch = isMono ? '#343A36' : isForest ? '#F5EFE3' : '#263B35';
  const awningFill = isMono
    ? 'rgba(52, 58, 54, 0.08)'
    : isForest
      ? 'rgba(252, 207, 123, 0.14)'
      : 'rgba(42, 170, 138, 0.10)';
  const wave = isMono ? '#343A36' : isForest ? '#81D1EC' : '#2AAA8A';
  const echo = isMono ? '#343A36' : isForest ? '#2AAA8A' : '#81D1EC';
  const finial = isMono ? '#343A36' : '#FCCF7B';

  const sw = compact ? 5.0 : 3.8;
  const aw = compact ? 4.6 : 3.4;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="OliVagai Emblem"
    >
      {/* Heritage Indian Ogee Arch & Crown Deepam Finial */}
      <path
        d="M 27 45 C 27 32, 41 27, 50.5 22 C 55 19.6, 58 16.5, 60 13.5 C 62 16.5, 65 19.6, 69.5 22 C 79 27, 93 32, 93 45"
        stroke={arch}
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {!compact && (
        <path
          d="M 35 45 C 35 36.5, 45 32.5, 52.5 28.5 C 56 26.5, 58.4 24.2, 60 22 C 61.6 24.2, 64 26.5, 67.5 28.5 C 75 32.5, 85 36.5, 85 45"
          stroke={arch}
          strokeWidth={1.35}
          strokeLinecap="round"
          opacity={0.42}
        />
      )}
      <path
        d="M 60 24.5 C 62.6 28.2, 63.4 31.2, 60 34.8 C 56.6 31.2, 57.4 28.2, 60 24.5 Z"
        fill={finial}
        stroke={isMono ? 'none' : arch}
        strokeWidth={isMono ? 0 : 1.1}
      />

      {/* Neighbourhood Shop Awning (3 Scallops) & Open Doorway */}
      <path
        d="M 23 45 L 97 45 L 97 49.5 Q 84.7 59.5, 72.3 49.5 Q 60 59.5, 47.7 49.5 Q 35.3 59.5, 23 49.5 Z"
        fill={awningFill}
      />
      <path d="M 20 45 L 100 45" stroke={arch} strokeWidth={aw} strokeLinecap="round" />
      <path
        d="M 23 45 L 23 49.5 Q 35.3 59, 47.7 49.5 Q 60 59, 72.3 49.5 Q 84.7 59, 97 49.5 L 97 45"
        stroke={arch}
        strokeWidth={aw}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M 27 53.5 L 27 96" stroke={arch} strokeWidth={sw} strokeLinecap="round" />
      <path d="M 93 53.5 L 93 96" stroke={arch} strokeWidth={sw} strokeLinecap="round" />
      <path d="M 19 96 L 101 96" stroke={arch} strokeWidth={sw} strokeLinecap="round" />

      {/* Flowing Acoustic Voice Wave */}
      <path
        d="M 35.5 75.5 C 39.5 75.5, 41 67, 45 67 C 49 67, 50.2 83.5, 53.8 83.5 C 57 83.5, 57.8 60, 60 60 C 62.2 60, 63 83.5, 66.2 83.5 C 69.8 83.5, 71 67, 75 67 C 79 67, 80.5 75.5, 84.5 75.5"
        stroke={wave}
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 46.5 89.2 Q 60 85 73.5 89.2"
        stroke={echo}
        strokeWidth={compact ? 3.4 : 2.5}
        strokeLinecap="round"
      />
    </svg>
  );
};

export const OliVagaiLockup: React.FC<{
  variant?: LogoVariant;
  emblemSize?: number;
  className?: string;
}> = ({ variant = 'ivory', emblemSize = 44, className = '' }) => {
  const isForest = variant === 'forest';
  const isMono = variant === 'mono';

  const primaryText = isMono ? 'text-[#343A36]' : isForest ? 'text-[#F5EFE3]' : 'text-[#263B35]';
  const tamilText = isMono ? 'text-[#343A36]/80' : isForest ? 'text-[#FCCF7B]' : 'text-[#2AAA8A]';
  const dividerBg = isMono
    ? 'bg-[#343A36]/30'
    : isForest
      ? 'bg-[#F5EFE3]/25'
      : 'bg-[#FCCF7B]';

  return (
    <div className={`inline-flex items-center gap-3 shrink-0 ${className}`}>
      <OliVagaiEmblem variant={variant} size={emblemSize} compact={emblemSize <= 34} />
      <span className={`w-px h-8 ${dividerBg}`} aria-hidden="true" />
      <div className="flex flex-col leading-none">
        <span
          className={`font-serif font-semibold tracking-[-0.02em] whitespace-nowrap ${primaryText}`}
          style={{ fontSize: Math.max(20, Math.round(emblemSize * 0.56)) }}
        >
          OliVagai
        </span>
        <span
          className={`font-tamil font-medium tracking-[0.06em] mt-1 whitespace-nowrap ${tamilText}`}
          style={{ fontSize: Math.max(11, Math.round(emblemSize * 0.27)) }}
        >
          ஒலிவகை
        </span>
      </div>
    </div>
  );
};
