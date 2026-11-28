import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ProductVisualType } from '../types';
import { ROYAL_EASE } from './MotionPrimitives';

export function BrandLogo({ className = 'w-8 h-8 rounded-lg' }: { className?: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <CrownMark className="w-5 h-5 text-[#B88A32] shrink-0" />;
  }

  return (
    <motion.img
      src="/pwa-192x192.png"
      alt="Queens Makeover Logo"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      whileHover={{ scale: 1.07, rotate: -2 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      className={`object-cover select-none ${className}`}
    />
  );
}

export function CrownMark({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 32 24"
      fill="none"
      className={className}
      aria-hidden="true"
      whileHover={{ scale: 1.12, rotate: -4 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
    >
      <path
        d="M3 19L5.5 6.5L11.5 12L16 3.5L20.5 12L26.5 6.5L29 19H3Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 22H27.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="16" cy="2.5" r="1.4" fill="currentColor" />
      <circle cx="5.2" cy="5.5" r="1.2" fill="currentColor" />
      <circle cx="26.8" cy="5.5" r="1.2" fill="currentColor" />
    </motion.svg>
  );
}

const GOLD_MOTES = [
  { left: '16%', top: '26%', size: 4, duration: 5.2, delay: 0 },
  { left: '78%', top: '20%', size: 5, duration: 6.4, delay: 0.7 },
  { left: '24%', top: '62%', size: 3.5, duration: 5.8, delay: 1.4 },
  { left: '84%', top: '56%', size: 4.5, duration: 6.8, delay: 0.4 },
  { left: '48%', top: '14%', size: 3.5, duration: 4.8, delay: 1.1 },
  { left: '66%', top: '74%', size: 4, duration: 6.1, delay: 1.8 },
  { left: '34%', top: '38%', size: 3, duration: 5.5, delay: 2.2 },
];

export function HeroEditorialVisual() {
  return (
    <div className="relative w-full h-full min-h-[380px] lg:min-h-[540px] bg-[#141114] overflow-hidden select-none">
      {/* Breathing candlelight & royal rose radial illumination */}
      <div
        className="absolute inset-0 animate-gentle-glow"
        style={{
          background:
            'radial-gradient(circle at 65% 32%, rgba(190, 24, 93, 0.40), transparent 55%), radial-gradient(circle at 30% 80%, rgba(184, 138, 50, 0.34), transparent 55%), linear-gradient(155deg, #1A1318 0%, #110F12 58%, #23141C 100%)',
        }}
      />

      {/* Floating Ambient Gold Stardust Motes */}
      <div className="absolute inset-0 z-10 pointer-events-none" aria-hidden="true">
        {GOLD_MOTES.map((mote, i) => (
          <motion.span
            key={i}
            style={{
              left: mote.left,
              top: mote.top,
              width: mote.size,
              height: mote.size,
            }}
            animate={{
              y: [0, -28, 0],
              opacity: [0.2, 0.85, 0.2],
              scale: [0.85, 1.35, 0.85],
            }}
            transition={{
              duration: mote.duration,
              delay: mote.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute rounded-full bg-[#E8D5AE]"
          />
        ))}
      </div>

      <motion.svg
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: ROYAL_EASE }}
        viewBox="0 0 640 720"
        className="relative z-10 w-full h-full object-cover"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Queens Makeover Royal Bridal Editorial Illustration"
      >
        <defs>
          <linearGradient id="goldFoil" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F3E2BA" />
            <stop offset="48%" stopColor="#C89B3C" />
            <stop offset="100%" stopColor="#8E6720" />
          </linearGradient>
          <linearGradient id="crimsonSilk" x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#BE185D" />
            <stop offset="52%" stopColor="#7F103A" />
            <stop offset="100%" stopColor="#3B081B" />
          </linearGradient>
          <linearGradient id="veilGlow" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FCE7F3" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#C89B3C" stopOpacity="0.03" />
          </linearGradient>
        </defs>

        {/* Ornate Royal Palace Jharokha Arch Frame with Path Draw */}
        <motion.path
          initial={{ pathLength: 0, opacity: 0.2 }}
          animate={{ pathLength: 1, opacity: 0.7 }}
          transition={{ duration: 1.4, ease: ROYAL_EASE }}
          d="M90 690 V250 C90 155 180 120 265 92 C295 82 312 64 320 48 C328 64 345 82 375 92 C460 120 550 155 550 250 V690"
          fill="none"
          stroke="url(#goldFoil)"
          strokeWidth="1.5"
        />
        <path
          d="M114 690 V260 C114 176 196 144 272 118 C298 109 312 94 320 80 C328 94 342 109 368 118 C444 144 526 176 526 260 V690"
          fill="url(#veilGlow)"
          stroke="url(#goldFoil)"
          strokeWidth="0.7"
          strokeOpacity="0.4"
        />

        {/* Slowly Rotating Royal Filigree Mandala Halo */}
        <g transform="translate(320, 265)" opacity="0.38">
          <g className="animate-slow-spin" stroke="url(#goldFoil)" fill="none">
            <circle r="134" strokeWidth="0.7" strokeDasharray="3 5" />
            <circle r="108" strokeWidth="0.8" />
            <circle r="84" strokeWidth="0.5" strokeDasharray="1.5 4" />
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <path
                key={deg}
                d="M0 -84 Q10 -110 0 -132 Q-10 -110 0 -84"
                transform={`rotate(${deg})`}
                strokeWidth="0.75"
              />
            ))}
          </g>
        </g>

        {/* Stylized Royal Bridal Veil & Couture Silhouette */}
        <motion.g
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.15, ease: ROYAL_EASE }}
        >
          <path
            d="M232 238 C210 340 164 490 128 690 H512 C476 490 430 340 408 238 C392 176 362 152 320 152 C278 152 248 176 232 238 Z"
            fill="url(#veilGlow)"
            stroke="url(#goldFoil)"
            strokeWidth="0.8"
            strokeOpacity="0.45"
          />

          <ellipse cx="320" cy="242" rx="42" ry="54" fill="#23161C" stroke="url(#goldFoil)" strokeWidth="1" />
          <circle cx="320" cy="186" r="26" fill="#180F14" stroke="url(#goldFoil)" strokeWidth="0.9" />
          <path d="M298 188 Q320 170 342 188" fill="none" stroke="url(#goldFoil)" strokeWidth="1.6" />
          <line x1="320" y1="186" x2="320" y2="215" stroke="url(#goldFoil)" strokeWidth="1.2" />
          <path d="M320 214 L326 222 L320 230 L314 222 Z" fill="url(#goldFoil)" />

          <path d="M277 252 L271 268 H283 Z" fill="url(#goldFoil)" opacity="0.9" />
          <path d="M363 252 L357 268 H369 Z" fill="url(#goldFoil)" opacity="0.9" />

          <path
            d="M286 312 Q320 336 354 312"
            fill="none"
            stroke="url(#goldFoil)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M276 322 Q320 388 364 322"
            fill="none"
            stroke="url(#goldFoil)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
          <circle cx="320" cy="356" r="5" fill="url(#goldFoil)" />

          <path
            d="M278 326 L362 326 L382 422 L258 422 Z"
            fill="url(#crimsonSilk)"
            stroke="url(#goldFoil)"
            strokeWidth="1"
          />
          <path
            d="M256 432 C226 520 176 610 142 690 H498 C464 610 414 520 384 432 Z"
            fill="url(#crimsonSilk)"
            stroke="url(#goldFoil)"
            strokeWidth="1.2"
          />
          {[-120, -72, -24, 24, 72, 120].map((offset, i) => (
            <path
              key={i}
              d={`M${320 + offset * 0.4} 432 Q${320 + offset * 0.85} 560 ${320 + offset * 1.35} 690`}
              fill="none"
              stroke="url(#goldFoil)"
              strokeWidth="0.7"
              strokeOpacity="0.5"
            />
          ))}
          <path
            d="M160 646 Q320 662 480 646"
            fill="none"
            stroke="url(#goldFoil)"
            strokeWidth="2.4"
            strokeOpacity="0.85"
          />
          <path
            d="M150 664 Q320 680 490 664"
            fill="none"
            stroke="url(#goldFoil)"
            strokeWidth="1.2"
            strokeDasharray="5 4"
          />
        </motion.g>

        <path d="M36 36 H76 M36 36 V76" stroke="url(#goldFoil)" strokeWidth="1" strokeOpacity="0.55" />
        <path d="M604 36 H564 M604 36 V76" stroke="url(#goldFoil)" strokeWidth="1" strokeOpacity="0.55" />
      </motion.svg>

      {/* Bottom Scrim & Editorial Signature */}
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/80 via-black/35 to-transparent pointer-events-none" />
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.35, ease: ROYAL_EASE }}
        className="absolute bottom-6 left-6 right-6 z-20 flex items-end justify-between text-white"
      >
        <div>
          <p className="text-[11px] tracking-[0.22em] uppercase text-[#E8D5AE]">
            Atelier Bridal Couture · 2026 Collection
          </p>
          <p className="font-serif text-2xl font-medium tracking-wide text-white mt-0.5">
            Maharani Bridal Suite
          </p>
        </div>
        <span className="text-xs text-white/80 tabular-nums">Studio &amp; Destination</span>
      </motion.div>
    </div>
  );
}

const MAKEUP_PALETTES: Record<
  string,
  { bg: string; glow: string; lip: string; metal: string; label: string }
> = {
  crimson: {
    bg: '#230F17',
    glow: 'rgba(190, 24, 93, 0.45)',
    lip: '#9F1239',
    metal: '#D4AF37',
    label: 'Bridal Signature',
  },
  rose: {
    bg: '#2A121D',
    glow: 'rgba(219, 39, 119, 0.38)',
    lip: '#BE185D',
    metal: '#E5C573',
    label: '4K HD Finish',
  },
  champagne: {
    bg: '#1E1A18',
    glow: 'rgba(212, 175, 55, 0.36)',
    lip: '#B4535A',
    metal: '#E8D5AE',
    label: 'Silicone Airbrush',
  },
  blush: {
    bg: '#331A26',
    glow: 'rgba(244, 114, 182, 0.34)',
    lip: '#DB2777',
    metal: '#F1D9A7',
    label: 'Soft Rose Glam',
  },
  gold: {
    bg: '#1A1612',
    glow: 'rgba(184, 138, 50, 0.42)',
    lip: '#881337',
    metal: '#D4AF37',
    label: 'Evening Luxe',
  },
  onyx: {
    bg: '#141418',
    glow: 'rgba(190, 24, 93, 0.28)',
    lip: '#BE185D',
    metal: '#E5C573',
    label: 'Velvet Party',
  },
  marigold: {
    bg: '#281F10',
    glow: 'rgba(217, 119, 6, 0.38)',
    lip: '#C2594A',
    metal: '#F5D06B',
    label: 'Sunlit Haldi',
  },
  emerald: {
    bg: '#11221B',
    glow: 'rgba(16, 185, 129, 0.3)',
    lip: '#BE185D',
    metal: '#D4AF37',
    label: 'Mehndi Glow',
  },
};

export function MakeupPackageVisual({
  palette,
  category,
  imageUrl,
  className = 'aspect-[4/3]',
}: {
  palette: string;
  category: string;
  imageUrl?: string;
  className?: string;
}) {
  const theme = MAKEUP_PALETTES[palette] || MAKEUP_PALETTES.crimson;
  const [imgFailed, setImgFailed] = useState(false);
  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);
  const showCustomImage = Boolean(imageUrl && imageUrl.trim().length > 0 && !imgFailed);

  return (
    <div
      className={`relative w-full overflow-hidden select-none royal-sheen ${className}`}
      style={{
        background: `radial-gradient(circle at 72% 28%, ${theme.glow}, transparent 58%), linear-gradient(145deg, ${theme.bg} 0%, #121012 100%)`,
      }}
      role="img"
      aria-label={`${category} editorial artwork`}
    >
      {showCustomImage ? (
        <img
          src={imageUrl}
          alt={category}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      ) : (
        <svg
          viewBox="0 0 400 300"
          className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-105"
        >
        <path
          d="M54 275 V112 C54 64 114 38 200 38 C286 38 346 64 346 112 V275"
          fill="none"
          stroke={theme.metal}
          strokeWidth="0.9"
          strokeOpacity="0.45"
        />
        <g transform="translate(104, 86)">
          <ellipse
            cx="96"
            cy="56"
            rx="62"
            ry="34"
            fill="rgba(255,255,255,0.05)"
            stroke={theme.metal}
            strokeWidth="1.2"
          />
          <ellipse
            cx="96"
            cy="126"
            rx="62"
            ry="34"
            fill="#1D161A"
            stroke={theme.metal}
            strokeWidth="1.4"
          />
          <ellipse cx="96" cy="126" rx="48" ry="24" fill={theme.lip} opacity="0.82" />
          <ellipse cx="86" cy="121" rx="22" ry="9" fill="#FFFFFF" opacity="0.16" />
        </g>

        <g transform="translate(278, 152) rotate(-32)">
          <rect x="-4" y="18" width="8" height="86" rx="3" fill="#0B0B0D" stroke={theme.metal} strokeWidth="0.8" />
          <rect x="-5.5" y="-10" width="11" height="28" rx="1.5" fill={theme.metal} />
          <path d="M-9 -10 C-11 -36 11 -36 9 -10 Z" fill="#F5E6EC" opacity="0.9" />
        </g>

        <circle cx="88" cy="196" r="18" fill={theme.lip} opacity="0.22" />
        <circle cx="88" cy="196" r="6" fill={theme.metal} opacity="0.85" />
        <circle cx="318" cy="84" r="3.5" fill={theme.metal} opacity="0.8" />
        <circle cx="330" cy="96" r="2" fill="#FCE7F3" opacity="0.7" />
        </svg>
      )}

      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 to-transparent" />
      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
        <span className="text-[11px] tracking-[0.18em] uppercase text-[#E8D5AE]">
          {theme.label}
        </span>
        <CrownMark className="w-4 h-4 text-[#E8D5AE]/80" />
      </div>
    </div>
  );
}

export function LehengaEditorialVisual({
  colorHex,
  accentHex,
  view = 'full',
  name,
  imageUrl,
  className = 'aspect-[3/4]',
}: {
  colorHex: string;
  accentHex: string;
  view?: 'full' | 'embroidery' | 'dupatta';
  name: string;
  imageUrl?: string;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);
  const showCustomImage = view === 'full' && Boolean(imageUrl && imageUrl.trim().length > 0 && !imgFailed);

  return (
    <div
      className={`relative w-full overflow-hidden select-none bg-[#F5F0EC] royal-sheen ${className}`}
      role="img"
      aria-label={`${name} - ${view} couture view`}
    >
      <div
        className="absolute inset-0 transition-colors duration-300"
        style={{
          background:
            view === 'embroidery'
              ? `radial-gradient(circle at 50% 45%, ${colorHex}, #140C10 95%)`
              : `radial-gradient(circle at 50% 25%, #FFFFFF 0%, #F2EAE4 62%, #E5DBD3 100%)`,
        }}
      />

      {showCustomImage ? (
        <img
          src={imageUrl}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="relative z-10 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      ) : (
        <>
      {view === 'full' && (
        <svg
          viewBox="0 0 360 480"
          className="relative z-10 w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        >
          <path
            d="M44 452 V146 C44 74 105 32 180 32 C255 32 316 74 316 146 V452"
            fill="none"
            stroke="#C89B3C"
            strokeOpacity="0.32"
            strokeWidth="1.2"
          />
          <line x1="180" y1="68" x2="180" y2="96" stroke="#B88A32" strokeWidth="2" />
          <circle cx="180" cy="64" r="5" fill="#B88A32" />

          <path
            d="M132 118 C92 178 72 280 68 418 L122 418 C126 300 138 200 156 128 Z"
            fill={colorHex}
            fillOpacity="0.28"
            stroke={accentHex}
            strokeWidth="1"
          />
          <path
            d="M228 118 C268 178 288 280 292 418 L238 418 C234 300 222 200 204 128 Z"
            fill={colorHex}
            fillOpacity="0.22"
            stroke={accentHex}
            strokeWidth="0.9"
          />

          <path
            d="M144 108 L180 124 L216 108 L224 176 Q180 184 136 176 Z"
            fill={colorHex}
            stroke={accentHex}
            strokeWidth="1.3"
          />
          <path
            d="M150 116 Q180 144 210 116"
            fill="none"
            stroke={accentHex}
            strokeWidth="1.5"
            strokeDasharray="3 2"
          />

          <path
            d="M136 196 Q180 202 224 196 C252 276 286 364 304 434 Q180 456 56 434 C74 364 108 276 136 196 Z"
            fill={colorHex}
            stroke={accentHex}
            strokeWidth="1.3"
          />

          {[-76, -46, -16, 16, 46, 76].map((x, idx) => (
            <path
              key={idx}
              d={`M${180 + x * 0.42} 198 Q${180 + x * 0.85} 316 ${180 + x * 1.4} 436`}
              fill="none"
              stroke={accentHex}
              strokeWidth="0.8"
              strokeOpacity="0.58"
            />
          ))}

          <path d="M72 396 Q180 416 288 396" fill="none" stroke={accentHex} strokeWidth="3.2" />
          <path
            d="M64 414 Q180 434 296 414"
            fill="none"
            stroke={accentHex}
            strokeWidth="1.4"
            strokeDasharray="5 3"
          />
          <path d="M136 196 Q180 204 224 196" fill="none" stroke={accentHex} strokeWidth="4" />
          <line x1="224" y1="198" x2="236" y2="246" stroke={accentHex} strokeWidth="1.2" />
          <circle cx="236" cy="248" r="4" fill={accentHex} />
          <circle cx="230" cy="236" r="3" fill={accentHex} />
        </svg>
      )}

      {view === 'embroidery' && (
        <svg viewBox="0 0 360 480" className="relative z-10 w-full h-full">
          <rect
            x="24"
            y="24"
            width="312"
            height="432"
            fill="none"
            stroke={accentHex}
            strokeWidth="1"
            strokeOpacity="0.45"
          />
          {[110, 240, 370].map((cy) =>
            [105, 255].map((cx) => (
              <g key={`${cx}-${cy}`} transform={`translate(${cx}, ${cy})`} stroke={accentHex} fill="none">
                <circle r="36" strokeWidth="0.8" strokeDasharray="2 3" opacity="0.7" />
                <circle r="22" strokeWidth="1.1" />
                <path
                  d="M0 -30 L8 -8 L30 0 L8 8 L0 30 L-8 8 L-30 0 L-8 -8 Z"
                  fill={accentHex}
                  fillOpacity="0.24"
                  strokeWidth="1"
                />
                <circle r="5" fill={accentHex} />
              </g>
            ))
          )}
          <g transform="translate(180, 240)" stroke={accentHex} fill="none">
            <g className="animate-slow-spin">
              <circle r="58" strokeWidth="1.2" />
              <circle r="44" strokeWidth="0.8" strokeDasharray="4 3" />
              <path
                d="M0 -44 C14 -18 18 -14 44 0 C18 14 14 18 0 44 C-14 18 -18 14 -44 0 C-18 -14 -14 -18 0 -44 Z"
                fill={accentHex}
                fillOpacity="0.28"
                strokeWidth="1.2"
              />
            </g>
            <circle r="8" fill={accentHex} />
          </g>
        </svg>
      )}

      {view === 'dupatta' && (
        <svg viewBox="0 0 360 480" className="relative z-10 w-full h-full">
          <path
            d="M0 78 C96 42 198 118 360 66 L360 368 C220 426 112 332 0 392 Z"
            fill={colorHex}
            fillOpacity="0.88"
          />
          <path
            d="M0 112 C110 74 205 154 360 104 L360 330 C210 388 120 296 0 356 Z"
            fill="#FFFFFF"
            fillOpacity="0.1"
          />
          <path
            d="M0 362 C112 302 220 396 360 338"
            fill="none"
            stroke={accentHex}
            strokeWidth="5"
          />
          <path
            d="M0 378 C112 318 220 412 360 354"
            fill="none"
            stroke={accentHex}
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />
          {[
            [72, 168],
            [154, 198],
            [248, 162],
            [118, 266],
            [216, 274],
            [298, 232],
          ].map(([x, y], i) => (
            <g key={i} transform={`translate(${x}, ${y})`}>
              <path d="M0 -8 L3 -2 L8 0 L3 2 L0 8 L-3 2 L-8 0 L-3 -2 Z" fill={accentHex} />
            </g>
          ))}
        </svg>
      )}
        </>
      )}
    </div>
  );
}

export function CosmeticProductVisual({
  visualType,
  accentHex,
  brand,
  name,
  imageUrl,
  className = 'aspect-[4/3]',
}: {
  visualType: ProductVisualType;
  accentHex: string;
  brand: string;
  name: string;
  imageUrl?: string;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);
  const showCustomImage = Boolean(imageUrl && imageUrl.trim().length > 0 && !imgFailed);

  return (
    <div
      className={`relative w-full overflow-hidden select-none royal-sheen ${className}`}
      style={{
        background: 'linear-gradient(160deg, #FBF9F7 0%, #F1EAE4 100%)',
      }}
      role="img"
      aria-label={`${brand} ${name}`}
    >
      {showCustomImage ? (
        <>
          <img
            src={imageUrl}
            alt={`${brand} ${name}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="relative z-10 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div className="absolute top-3 left-3 z-20 px-2 py-0.5 rounded bg-white/90 text-[10px] tracking-[0.18em] uppercase text-[#121215] font-medium">
            {brand}
          </div>
        </>
      ) : (
        <>
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#E5DBD3]/75 to-transparent" />

          <svg
            viewBox="0 0 360 270"
            className="relative z-10 w-full h-full transition-transform duration-500 ease-out group-hover:scale-105 group-hover:-translate-y-1"
          >
        <ellipse cx="180" cy="222" rx="76" ry="12" fill="#18181B" fillOpacity="0.1" />

        {visualType === 'lipstick' && (
          <g transform="translate(148, 44)">
            <rect x="6" y="106" width="52" height="72" rx="3" fill="#141417" />
            <rect x="11" y="64" width="42" height="44" rx="2" fill="#CFA144" />
            <rect x="16" y="64" width="8" height="44" fill="#F2DFA9" opacity="0.45" />
            <path d="M17 64 V24 C17 12 39 4 47 16 V64 Z" fill={accentHex} />
            <path d="M21 24 C25 14 39 10 43 18 L21 38 Z" fill="#FFFFFF" opacity="0.18" />
            <rect x="74" y="102" width="38" height="76" rx="3" fill="#18181B" />
            <rect x="74" y="102" width="38" height="6" fill="#CFA144" />
          </g>
        )}

        {visualType === 'foundation' && (
          <g transform="translate(132, 36)">
            <rect x="16" y="62" width="64" height="122" rx="6" fill="#E6C7A8" stroke="#D1AD8A" strokeWidth="1" />
            <rect x="24" y="68" width="12" height="110" rx="4" fill="#FFFFFF" opacity="0.28" />
            <rect x="24" y="96" width="48" height="58" rx="2" fill="#FFFFFF" fillOpacity="0.92" />
            <line x1="34" y1="114" x2="62" y2="114" stroke="#B88A32" strokeWidth="1.5" />
            <line x1="30" y1="126" x2="66" y2="126" stroke="#18181B" strokeWidth="1.2" opacity="0.7" />
            <line x1="36" y1="136" x2="60" y2="136" stroke="#18181B" strokeWidth="0.9" opacity="0.45" />
            <rect x="34" y="48" width="28" height="14" rx="2" fill="#CFA144" />
            <rect x="38" y="24" width="20" height="24" rx="3" fill="#141417" />
            <path d="M58 29 H70 V35 H58 Z" fill="#141417" />
          </g>
        )}

        {visualType === 'kajal' && (
          <g transform="translate(88, 128) rotate(-18)">
            <rect x="24" y="0" width="148" height="16" rx="3" fill="#141417" />
            <rect x="136" y="0" width="26" height="16" fill="#CFA144" />
            <polygon points="24,0 24,16 0,8" fill="#2A2628" />
            <polygon points="8,5.3 8,10.7 0,8" fill="#09090B" />
            <g transform="translate(18, 34)">
              <rect x="14" y="0" width="136" height="14" rx="7" fill="#1C191C" />
              <rect x="14" y="0" width="48" height="14" rx="7" fill="#CFA144" />
              <line x1="78" y1="7" x2="128" y2="7" stroke="#E8D5AE" strokeWidth="1" opacity="0.7" />
            </g>
          </g>
        )}

        {visualType === 'serum' && (
          <g transform="translate(136, 38)">
            <path d="M36 18 C36 6 52 6 52 18 V38 H36 Z" fill="#18181B" />
            <rect x="32" y="38" width="24" height="14" rx="2" fill="#CFA144" />
            <path
              d="M24 64 C24 54 32 52 34 52 H54 C56 52 64 54 64 64 V174 C64 180 60 184 54 184 H34 C28 184 24 180 24 174 Z"
              fill={accentHex}
              fillOpacity="0.82"
            />
            <rect x="30" y="62" width="7" height="114" rx="3.5" fill="#FFFFFF" opacity="0.28" />
            <rect x="28" y="96" width="32" height="58" rx="1.5" fill="#FAF8F6" />
            <circle cx="44" cy="112" r="5" fill="none" stroke="#B88A32" strokeWidth="1.2" />
            <line x1="34" y1="128" x2="54" y2="128" stroke="#18181B" strokeWidth="1.2" />
            <line x1="37" y1="138" x2="51" y2="138" stroke="#18181B" strokeWidth="0.9" opacity="0.5" />
          </g>
        )}

        {visualType === 'facewash' && (
          <g transform="translate(134, 42)">
            <path d="M18 14 H74 L66 154 H26 Z" fill="#FFFFFF" stroke="#E2D9D2" strokeWidth="1.2" />
            <rect x="18" y="14" width="56" height="14" fill={accentHex} fillOpacity="0.16" />
            <rect x="32" y="154" width="28" height="24" rx="3" fill="#CFA144" />
            <circle cx="46" cy="72" r="14" fill={accentHex} fillOpacity="0.14" stroke={accentHex} strokeWidth="1.1" />
            <line x1="32" y1="104" x2="60" y2="104" stroke="#18181B" strokeWidth="1.4" />
            <line x1="36" y1="116" x2="56" y2="116" stroke="#18181B" strokeWidth="1" opacity="0.5" />
          </g>
        )}

        {visualType === 'moisturizer' && (
          <g transform="translate(114, 92)">
            <rect x="18" y="34" width="96" height="82" rx="12" fill="#FFFFFF" stroke="#E2D8D0" strokeWidth="1.3" />
            <rect x="14" y="10" width="104" height="28" rx="6" fill="#CFA144" />
            <rect x="24" y="10" width="16" height="28" fill="#F4E2B5" opacity="0.45" />
            <rect x="34" y="54" width="64" height="42" rx="2" fill="#FAF8F6" stroke="#E7DFD8" strokeWidth="0.8" />
            <line x1="46" y1="70" x2="86" y2="70" stroke="#B88A32" strokeWidth="1.5" />
            <line x1="52" y1="82" x2="80" y2="82" stroke="#18181B" strokeWidth="1" opacity="0.6" />
          </g>
        )}

        {visualType === 'palette' && (
          <g transform="translate(88, 66)">
            <rect x="0" y="0" width="184" height="132" rx="8" fill="#161418" stroke="#CFA144" strokeWidth="1.6" />
            {[
              ['#F3D5DE', '#D47B96', '#BE185D', '#7F1D3A'],
              ['#F2DEC0', '#CFA144', '#A66F38', '#4A2B20'],
              ['#E8D5AE', '#C48A92', '#8B4A5B', '#24181E'],
            ].map((row, rIdx) =>
              row.map((hex, cIdx) => (
                <rect
                  key={`${rIdx}-${cIdx}`}
                  x={16 + cIdx * 40}
                  y={16 + rIdx * 36}
                  width="32"
                  height="28"
                  rx="3"
                  fill={hex}
                  stroke="#E8D5AE"
                  strokeOpacity="0.28"
                  strokeWidth="0.8"
                />
              ))
            )}
          </g>
        )}

        {visualType === 'brushes' && (
          <g transform="translate(104, 42)">
            {[
              { x: 24, w: 18, h: 42 },
              { x: 68, w: 26, h: 52 },
              { x: 118, w: 14, h: 36 },
            ].map((b, i) => (
              <g key={i} transform={`translate(${b.x}, 0)`}>
                <path
                  d={`M${-b.w / 2} 66 C${-b.w / 2 - 4} ${66 - b.h} ${b.w / 2 + 4} ${66 - b.h} ${b.w / 2} 66 Z`}
                  fill={i === 1 ? '#BE185D' : '#3B2830'}
                  opacity="0.85"
                />
                <rect x={-b.w / 3} y="66" width={(b.w * 2) / 3} height="28" fill="#CFA144" />
                <rect x={-b.w / 3.5} y="94" width={(b.w * 2) / 3.5} height="86" rx="4" fill="#141417" />
              </g>
            ))}
          </g>
        )}
      </svg>

      <div className="absolute top-3 left-3.5 text-[10px] tracking-[0.2em] uppercase text-[#6B5F58] font-medium">
        {brand}
      </div>
        </>
      )}
    </div>
  );
}
