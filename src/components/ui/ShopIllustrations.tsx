'use client';

import React, { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';

export const HeroShopIllustration: React.FC<{ className?: string }> = ({ className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 20 });

  const parallaxFrontX = useTransform(smoothX, [-1, 1], [-5, 5]);
  const parallaxFrontY = useTransform(smoothY, [-1, 1], [-4, 4]);
  const parallaxBackX = useTransform(smoothX, [-1, 1], [3, -3]);
  const parallaxBackY = useTransform(smoothY, [-1, 1], [2.5, -2.5]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    mouseX.set(Math.max(-1, Math.min(1, nx)));
    mouseY.set(Math.max(-1, Math.min(1, ny)));
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative w-full ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 560 490"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto"
      >
        {/* Warm Archival Backdrop Frame */}
        <circle
          cx="282"
          cy="255"
          r="196"
          fill="#FAF7F0"
          stroke="#263B35"
          strokeOpacity="0.14"
          strokeWidth="1.2"
        />
        <motion.circle
          cx="282"
          cy="255"
          r="178"
          stroke="#FCCF7B"
          strokeOpacity="0.58"
          strokeWidth="1.1"
          strokeDasharray="4 6"
          style={{ transformOrigin: '282px 255px' }}
          animate={prefersReducedMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 54, repeat: Infinity, ease: 'linear' }}
        />

        {/* Subtle Botanical Details — Left Jasmine & Curry Leaf Sprig */}
        <motion.g
          opacity="0.92"
          style={{ transformOrigin: '88px 408px' }}
          animate={prefersReducedMotion ? undefined : { rotate: [-1.4, 1.4, -1.4] }}
          transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path
            d="M 88 408 C 82 355, 92 315, 114 282"
            stroke="#2AAA8A"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M 90 368 C 72 364, 68 348, 86 346 C 91 352, 92 360, 90 368 Z"
            fill="#2AAA8A"
            fillOpacity="0.18"
            stroke="#263B35"
            strokeWidth="1.2"
          />
          <path
            d="M 96 336 C 78 330, 76 314, 94 314 C 98 321, 98 329, 96 336 Z"
            fill="#2AAA8A"
            fillOpacity="0.18"
            stroke="#263B35"
            strokeWidth="1.2"
          />
          <path
            d="M 105 306 C 122 302, 126 288, 110 285 C 106 291, 105 299, 105 306 Z"
            fill="#2AAA8A"
            fillOpacity="0.18"
            stroke="#263B35"
            strokeWidth="1.2"
          />
          <circle cx="116" cy="276" r="4" fill="#FCCF7B" stroke="#263B35" strokeWidth="1.1" />
        </motion.g>

        {/* Subtle Botanical Details — Right Banana Leaf & Blossom */}
        <motion.g
          opacity="0.92"
          style={{ transformOrigin: '468px 408px' }}
          animate={prefersReducedMotion ? undefined : { rotate: [1.3, -1.3, 1.3] }}
          transition={{ duration: 6.8, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
        >
          <path
            d="M 468 408 C 474 352, 464 310, 444 276"
            stroke="#263B35"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M 466 364 C 486 358, 490 342, 470 342 C 466 348, 465 357, 466 364 Z"
            fill="#DCA99A"
            fillOpacity="0.32"
            stroke="#263B35"
            strokeWidth="1.2"
          />
          <path
            d="M 458 332 C 476 324, 478 308, 459 310 C 456 316, 456 325, 458 332 Z"
            fill="#2AAA8A"
            fillOpacity="0.18"
            stroke="#263B35"
            strokeWidth="1.2"
          />
          <circle cx="442" cy="271" r="4.5" fill="#DCA99A" stroke="#263B35" strokeWidth="1.1" />
        </motion.g>

        {/* Main Indian Neighbourhood Grocery Shop */}
        <motion.g
          style={
            prefersReducedMotion
              ? undefined
              : { x: parallaxBackX, y: parallaxBackY }
          }
        >
          {/* Heritage Veranda Ogee Arch Crown */}
          <path
            d="M 152 178 C 152 132, 206 112, 244 95 C 262 87, 274 75, 282 62 C 290 75, 302 87, 320 95 C 358 112, 412 132, 412 178"
            fill="#F5EFE3"
            stroke="#263B35"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 176 178 C 176 144, 218 127, 250 113 C 264 106, 274 97, 282 87 C 290 97, 300 106, 314 113 C 346 127, 388 144, 388 178"
            stroke="#263B35"
            strokeOpacity="0.35"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          {/* Deepam Finial & Warm Breathing Flame */}
          <motion.path
            d="M 282 96 C 287 103, 288 109, 282 115 C 276 109, 277 103, 282 96 Z"
            fill="#FCCF7B"
            stroke="#263B35"
            strokeWidth="1.3"
            animate={prefersReducedMotion ? undefined : { opacity: [0.8, 1, 0.8], scale: [0.97, 1.05, 0.97] }}
            style={{ transformOrigin: '282px 106px' }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* Timber Shop Signboard */}
          <rect x="192" y="138" width="180" height="28" rx="3" fill="#263B35" />
          <rect
            x="196"
            y="142"
            width="172"
            height="20"
            rx="2"
            stroke="#FCCF7B"
            strokeOpacity="0.6"
            strokeWidth="0.9"
          />
          <text
            x="282"
            y="156"
            textAnchor="middle"
            fill="#FCCF7B"
            fontFamily="Georgia, serif"
            fontSize="11.5"
            fontWeight="600"
            letterSpacing="1.4"
          >
            KAVERI STORE · மளிகை
          </text>

          {/* Shop Walls & Pillars */}
          <rect x="148" y="198" width="268" height="204" fill="#FAF7F0" stroke="#263B35" strokeWidth="2.4" />
          <line x1="164" y1="218" x2="164" y2="402" stroke="#263B35" strokeWidth="2" />
          <line x1="400" y1="218" x2="400" y2="402" stroke="#263B35" strokeWidth="2" />

          {/* Striped Scalloped Shop Awning with Gentle Breeze Sway */}
          <motion.g
            style={{ transformOrigin: '282px 176px' }}
            animate={prefersReducedMotion ? undefined : { scaleY: [1, 1.018, 1] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path
              d="M 134 176 L 430 176 L 438 206 L 126 206 Z"
              fill="#F5EFE3"
              stroke="#263B35"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M 176 176 L 172 206 L 216 206 L 216 176 Z" fill="#2AAA8A" fillOpacity="0.28" />
            <path d="M 260 176 L 260 206 L 304 206 L 304 176 Z" fill="#2AAA8A" fillOpacity="0.28" />
            <path d="M 348 176 L 348 206 L 392 206 L 388 176 Z" fill="#2AAA8A" fillOpacity="0.28" />
            <path
              d="M 126 206 Q 148 225 170 206 Q 192 225 214 206 Q 237 225 260 206 Q 282 225 304 206 Q 326 225 348 206 Q 371 225 394 206 Q 416 225 438 206"
              fill="#FAF7F0"
              stroke="#263B35"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </motion.g>

          {/* Left Display Counter & Glass Jars */}
          <rect x="176" y="242" width="118" height="68" rx="3" fill="#F5EFE3" stroke="#263B35" strokeWidth="1.8" />
          <line x1="176" y1="278" x2="294" y2="278" stroke="#263B35" strokeWidth="1.2" />
          <rect x="188" y="250" width="16" height="24" rx="3" fill="#FCCF7B" fillOpacity="0.5" stroke="#263B35" strokeWidth="1.3" />
          <rect x="210" y="248" width="16" height="26" rx="3" fill="#2AAA8A" fillOpacity="0.3" stroke="#263B35" strokeWidth="1.3" />
          <rect x="232" y="252" width="16" height="22" rx="3" fill="#DCA99A" fillOpacity="0.45" stroke="#263B35" strokeWidth="1.3" />
          <rect x="254" y="249" width="26" height="25" rx="3" fill="#81D1EC" fillOpacity="0.32" stroke="#263B35" strokeWidth="1.3" />
          <rect x="190" y="284" width="24" height="22" rx="2" fill="#263B35" fillOpacity="0.1" stroke="#263B35" strokeWidth="1.2" />
          <rect x="224" y="284" width="26" height="22" rx="2" fill="#FCCF7B" fillOpacity="0.35" stroke="#263B35" strokeWidth="1.2" />
          <rect x="260" y="286" width="22" height="20" rx="2" fill="#2AAA8A" fillOpacity="0.22" stroke="#263B35" strokeWidth="1.2" />

          {/* Arched Veranda Doorway with Pulsing Acoustic Wave */}
          <path
            d="M 314 402 L 314 274 C 314 252, 336 244, 351 236 C 366 244, 388 252, 388 274 L 388 402 Z"
            fill="#263B35"
            fillOpacity="0.08"
            stroke="#263B35"
            strokeWidth="2"
          />
          <motion.path
            d="M 326 318 C 331 318, 333 306, 338 306 C 343 306, 345 329, 351 296 C 357 329, 359 306, 364 306 C 369 306, 371 318, 376 318"
            stroke="#2AAA8A"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ transformOrigin: '351px 312px' }}
            animate={prefersReducedMotion ? undefined : { scaleY: [0.9, 1.15, 0.9] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.path
            d="M 337 336 Q 351 330 365 336"
            stroke="#81D1EC"
            strokeWidth="2.2"
            strokeLinecap="round"
            animate={prefersReducedMotion ? undefined : { opacity: [0.55, 1, 0.55] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* Ponni Rice Sacks at Counter Base */}
          <path
            d="M 182 402 L 182 356 C 182 344, 224 344, 224 356 L 224 402 Z"
            fill="#F5EFE3"
            stroke="#263B35"
            strokeWidth="1.8"
          />
          <path d="M 192 349 Q 203 356 214 349" stroke="#263B35" strokeWidth="1.3" />
          <text x="203" y="382" textAnchor="middle" fill="#263B35" fontSize="9" fontFamily="Georgia, serif" fontWeight="600">
            PONNI
          </text>

          <path
            d="M 232 402 L 232 364 C 232 354, 270 354, 270 364 L 270 402 Z"
            fill="#FCCF7B"
            fillOpacity="0.38"
            stroke="#263B35"
            strokeWidth="1.8"
          />
          <text x="251" y="386" textAnchor="middle" fill="#263B35" fontSize="8.5" fontFamily="Georgia, serif" fontWeight="600">
            DAL
          </text>

          {/* Grounded Threshold Plinth */}
          <rect x="116" y="402" width="332" height="12" rx="2" fill="#263B35" />
          <line x1="68" y1="414" x2="492" y2="414" stroke="#263B35" strokeWidth="1.8" strokeLinecap="round" />
        </motion.g>

        {/* FLOATING OBJECT 1: Voice Microphone Medallion with Expanding Voice Rings (Top Left) */}
        <motion.g
          style={
            prefersReducedMotion
              ? undefined
              : { x: parallaxFrontX, y: parallaxFrontY }
          }
        >
          <motion.g
            animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <rect x="44" y="106" width="84" height="84" rx="14" fill="#FAF7F0" stroke="#263B35" strokeWidth="1.8" />
            {/* Expanding Voice Wave Ring 1 */}
            {!prefersReducedMotion && (
              <motion.circle
                cx="86"
                cy="148"
                r="24"
                stroke="#81D1EC"
                strokeWidth="1.6"
                fill="none"
                style={{ transformOrigin: '86px 148px' }}
                animate={{ scale: [0.85, 1.48], opacity: [0.75, 0] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeOut' }}
              />
            )}
            {/* Expanding Voice Wave Ring 2 */}
            {!prefersReducedMotion && (
              <motion.circle
                cx="86"
                cy="148"
                r="24"
                stroke="#2AAA8A"
                strokeWidth="1.3"
                fill="none"
                style={{ transformOrigin: '86px 148px' }}
                animate={{ scale: [0.85, 1.48], opacity: [0.6, 0] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeOut', delay: 1.3 }}
              />
            )}
            <motion.circle
              cx="86"
              cy="148"
              r="27"
              fill="#81D1EC"
              fillOpacity="0.24"
              stroke="#2AAA8A"
              strokeWidth="1.3"
              strokeDasharray="3 3"
              style={{ transformOrigin: '86px 148px' }}
              animate={prefersReducedMotion ? undefined : { scale: [1, 1.05, 1] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            />
            {/* Hand-drawn Vintage Microphone */}
            <rect x="78" y="129" width="16" height="24" rx="8" fill="#263B35" />
            <line x1="81" y1="137" x2="91" y2="137" stroke="#FCCF7B" strokeWidth="1.3" />
            <line x1="81" y1="142" x2="91" y2="142" stroke="#FCCF7B" strokeWidth="1.3" />
            <path d="M 73 145 C 73 156, 99 156, 99 145" stroke="#263B35" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="86" y1="154" x2="86" y2="164" stroke="#263B35" strokeWidth="1.8" />
            <line x1="78" y1="164" x2="94" y2="164" stroke="#263B35" strokeWidth="1.8" strokeLinecap="round" />
            {/* Flowing Wave Arc Connecting to Shop */}
            <motion.path
              d="M 134 148 Q 150 138 164 148"
              stroke="#2AAA8A"
              strokeWidth="2"
              strokeLinecap="round"
              animate={prefersReducedMotion ? undefined : { opacity: [0.45, 1, 0.45] }}
              transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
            />
          </motion.g>

          {/* FLOATING OBJECT 2: Thermal Receipt Slip (Top Right) */}
          <motion.g
            animate={prefersReducedMotion ? undefined : { y: [0, 6, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
          >
            <path
              d="M 432 88 L 512 88 L 512 178 L 502 172 L 492 178 L 482 172 L 472 178 L 462 172 L 452 178 L 442 172 L 432 178 Z"
              fill="#FAF7F0"
              stroke="#263B35"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <line x1="446" y1="106" x2="498" y2="106" stroke="#263B35" strokeWidth="2" strokeLinecap="round" />
            <line x1="446" y1="120" x2="486" y2="120" stroke="#2AAA8A" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="446" y1="132" x2="496" y2="132" stroke="#263B35" strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round" />
            <line x1="446" y1="144" x2="490" y2="144" stroke="#263B35" strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round" />
            <text x="446" y="162" fill="#263B35" fontSize="11" fontFamily="monospace" fontWeight="700">
              ₹525.00
            </text>
          </motion.g>

          {/* FLOATING OBJECT 3: Bound Khata Ledger Book (Bottom Left) */}
          <motion.g
            animate={prefersReducedMotion ? undefined : { y: [0, -5, 0] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
          >
            <rect x="48" y="236" width="76" height="62" rx="6" fill="#263B35" stroke="#263B35" strokeWidth="1.8" />
            <rect x="54" y="242" width="64" height="50" rx="3" fill="#FAF7F0" />
            <line x1="86" y1="242" x2="86" y2="292" stroke="#DCA99A" strokeWidth="1.4" />
            <line x1="62" y1="254" x2="80" y2="254" stroke="#263B35" strokeWidth="1.4" />
            <line x1="62" y1="264" x2="80" y2="264" stroke="#263B35" strokeOpacity="0.5" strokeWidth="1.2" />
            <line x1="92" y1="254" x2="110" y2="254" stroke="#2AAA8A" strokeWidth="1.4" />
            <line x1="92" y1="264" x2="110" y2="264" stroke="#263B35" strokeOpacity="0.5" strokeWidth="1.2" />
            <path d="M 96 292 L 96 306 L 101 301 L 106 306 L 106 292 Z" fill="#FCCF7B" stroke="#263B35" strokeWidth="1.1" />
          </motion.g>

          {/* FLOATING OBJECT 4: Groceries Vignette (Right) */}
          <motion.g
            animate={prefersReducedMotion ? undefined : { y: [0, 5, 0] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
          >
            <rect x="442" y="218" width="78" height="62" rx="10" fill="#FAF7F0" stroke="#263B35" strokeWidth="1.7" />
            <path d="M 462 234 L 470 234 L 472 242 L 472 268 L 460 268 L 460 242 Z" fill="#FCCF7B" fillOpacity="0.6" stroke="#263B35" strokeWidth="1.4" />
            <rect x="482" y="242" width="22" height="26" rx="2" fill="#2AAA8A" fillOpacity="0.28" stroke="#263B35" strokeWidth="1.4" />
            <line x1="486" y1="252" x2="500" y2="252" stroke="#263B35" strokeWidth="1.3" />
          </motion.g>

          {/* FLOATING OBJECT 5: Stacked Rupee Coins (Bottom Right) */}
          <motion.g
            animate={prefersReducedMotion ? undefined : { y: [0, -4, 0] }}
            transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut', delay: 1.1 }}
          >
            <ellipse cx="478" cy="402" rx="22" ry="7" fill="#FCCF7B" stroke="#263B35" strokeWidth="1.6" />
            <ellipse cx="478" cy="394" rx="22" ry="7" fill="#FCCF7B" stroke="#263B35" strokeWidth="1.6" />
            <ellipse cx="478" cy="386" rx="22" ry="7" fill="#FAF7F0" stroke="#263B35" strokeWidth="1.6" />
            <text x="478" y="390" textAnchor="middle" fill="#263B35" fontSize="11" fontWeight="700">
              ₹
            </text>
          </motion.g>

          {/* FLOATING OBJECT 6: Sky Blue Voice Waveform Strip (Bottom Center-Left) */}
          <motion.g
            animate={prefersReducedMotion ? undefined : { y: [0, 4, 0] }}
            transition={{ duration: 3.9, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
          >
            <rect x="64" y="428" width="128" height="36" rx="8" fill="#263B35" />
            <motion.path
              d="M 82 446 C 88 446, 90 437, 96 437 C 102 437, 104 455, 110 434 C 116 455, 118 437, 124 437 C 130 437, 132 446, 138 446 C 144 446, 146 439, 152 439 C 158 439, 160 446, 174 446"
              stroke="#81D1EC"
              strokeWidth="2.2"
              strokeLinecap="round"
              style={{ transformOrigin: '128px 446px' }}
              animate={prefersReducedMotion ? undefined : { scaleY: [0.85, 1.2, 0.85] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            />
          </motion.g>
        </motion.g>
      </svg>
    </div>
  );
};

export const ProblemSalesIllustration: React.FC = () => (
  <svg viewBox="0 0 120 72" fill="none" className="w-24 h-14" aria-hidden="true">
    <rect x="14" y="16" width="54" height="44" rx="4" fill="#F5EFE3" stroke="#263B35" strokeWidth="1.6" />
    <line x1="22" y1="28" x2="58" y2="28" stroke="#2AAA8A" strokeWidth="1.8" strokeLinecap="round" />
    <line x1="22" y1="38" x2="50" y2="38" stroke="#263B35" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="22" y1="48" x2="44" y2="48" stroke="#263B35" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="84" cy="44" r="16" fill="#FCCF7B" fillOpacity="0.6" stroke="#263B35" strokeWidth="1.6" />
    <text x="84" y="49" textAnchor="middle" fill="#263B35" fontSize="14" fontWeight="700">₹</text>
  </svg>
);

export const ProblemStockIllustration: React.FC = () => (
  <svg viewBox="0 0 120 72" fill="none" className="w-24 h-14" aria-hidden="true">
    <line x1="14" y1="58" x2="106" y2="58" stroke="#263B35" strokeWidth="1.6" strokeLinecap="round" />
    <rect x="20" y="24" width="22" height="34" rx="3" fill="#2AAA8A" fillOpacity="0.22" stroke="#263B35" strokeWidth="1.5" />
    <rect x="48" y="16" width="24" height="42" rx="3" fill="#FCCF7B" fillOpacity="0.45" stroke="#263B35" strokeWidth="1.5" />
    <rect x="78" y="30" width="22" height="28" rx="3" fill="#DCA99A" fillOpacity="0.4" stroke="#263B35" strokeWidth="1.5" />
    <circle cx="96" cy="22" r="7" fill="#FAF7F0" stroke="#84382A" strokeWidth="1.5" />
    <line x1="96" y1="19" x2="96" y2="23" stroke="#84382A" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const ProblemCreditIllustration: React.FC = () => (
  <svg viewBox="0 0 120 72" fill="none" className="w-24 h-14" aria-hidden="true">
    <rect x="22" y="12" width="62" height="48" rx="4" fill="#FAF7F0" stroke="#263B35" strokeWidth="1.6" />
    <line x1="34" y1="12" x2="34" y2="60" stroke="#DCA99A" strokeWidth="1.6" />
    <line x1="42" y1="25" x2="74" y2="25" stroke="#263B35" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="42" y1="35" x2="70" y2="35" stroke="#263B35" strokeOpacity="0.5" strokeWidth="1.4" strokeLinecap="round" />
    <line x1="42" y1="45" x2="64" y2="45" stroke="#2AAA8A" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M 88 22 L 98 14 L 103 19 L 93 27 L 86 29 Z" fill="#FCCF7B" stroke="#263B35" strokeWidth="1.3" />
  </svg>
);

export const HeritageStorefrontMotif: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 360 112"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path d="M 28 96 C 28 72, 34 58, 46 46" stroke="#2AAA8A" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M 33 74 C 22 72, 20 62, 31 61 C 34 65, 34 70, 33 74 Z" stroke="#2AAA8A" strokeWidth="1.2" fill="rgba(42,170,138,0.12)" />
    <path d="M 39 59 C 50 58, 52 48, 42 47 C 39 51, 39 55, 39 59 Z" stroke="#2AAA8A" strokeWidth="1.2" fill="rgba(42,170,138,0.12)" />
    <path d="M 88 96 L 88 42 L 272 42 L 272 96" stroke="#263B35" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M 78 42 L 282 42 L 276 28 L 84 28 Z" fill="rgba(252,207,123,0.22)" stroke="#263B35" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M 80 42 Q 100 53 120 42 Q 140 53 160 42 Q 180 53 200 42 Q 220 53 240 42 Q 260 53 280 42" stroke="#263B35" strokeWidth="1.5" strokeLinecap="round" />
    <rect x="130" y="14" width="100" height="14" rx="2" fill="#263B35" />
    <line x1="145" y1="21" x2="215" y2="21" stroke="#FCCF7B" strokeWidth="1.5" strokeLinecap="round" />
    <rect x="104" y="56" width="56" height="26" rx="2" stroke="#263B35" strokeWidth="1.3" fill="#F5EFE3" />
    <rect x="114" y="65" width="9" height="12" rx="1.5" stroke="#2AAA8A" strokeWidth="1.2" />
    <rect x="128" y="62" width="10" height="15" rx="1.5" stroke="#DCA99A" strokeWidth="1.2" />
    <rect x="143" y="67" width="8" height="10" rx="1.5" stroke="#263B35" strokeWidth="1.2" />
    <path d="M 180 96 L 180 65 C 180 57, 198 54, 206 65 L 206 96" stroke="#263B35" strokeWidth="1.5" fill="rgba(129,209,236,0.14)" />
    <path d="M 224 74 C 228 74, 230 67, 234 67 C 238 67, 240 81, 244 63 C 248 81, 250 67, 254 67 C 258 67, 260 74, 264 74" stroke="#2AAA8A" strokeWidth="1.8" strokeLinecap="round" />
    <line x1="16" y1="96" x2="344" y2="96" stroke="#263B35" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);
