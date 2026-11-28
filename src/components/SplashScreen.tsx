import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { APP_MODE } from '../firebase';
import { ROYAL_EASE } from './MotionPrimitives';

interface SplashScreenProps {
  onFinish: () => void;
}

export function SplashScreen({ onFinish }: SplashScreenProps) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onFinish();
    }, 1850);
    return () => window.clearTimeout(timer);
  }, [onFinish]);

  const isAdmin = APP_MODE === 'admin';

  return (
    <motion.div
      role="status"
      aria-label="Loading Queens Makeover"
      onClick={onFinish}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.45, ease: ROYAL_EASE }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden select-none cursor-pointer bg-gradient-to-b from-[#2D040D] via-[#450718] to-[#1A0208] px-6"
    >
      {/* Ambient royal crimson & molten gold radial aura */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: ROYAL_EASE }}
        className="pointer-events-none absolute w-[340px] h-[340px] sm:w-[440px] sm:h-[440px] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(236, 72, 153, 0.28) 0%, rgba(251, 191, 36, 0.16) 42%, rgba(45, 4, 13, 0) 74%)',
        }}
      />

      {/* Centerpiece App Logo */}
      <motion.div
        initial={{ opacity: 0, scale: 0.78, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.65, ease: ROYAL_EASE }}
        className="relative z-10 flex flex-col items-center"
      >
        <div className="relative p-1.5 rounded-[34px] bg-gradient-to-br from-[#FDE68A]/70 via-[#EC4899]/50 to-[#B88A32]/60 shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
          <img
            src="/queens-logo.png"
            alt="Queens Makeover"
            className="w-32 h-32 sm:w-40 sm:h-40 rounded-[28px] object-cover block"
          />
        </div>

        {/* Brand Title */}
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.22, ease: ROYAL_EASE }}
          className="mt-7 font-serif text-3xl sm:text-4xl font-bold tracking-[0.18em] text-[#FFF7E6] text-center"
        >
          QUEENS MAKEOVER
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.36, ease: ROYAL_EASE }}
          className="mt-2 text-xs sm:text-sm tracking-[0.2em] uppercase text-[#FDE68A]/90 font-medium text-center"
        >
          {isAdmin ? 'Studio Admin Console' : 'Your Beauty, Our Royal Touch'}
        </motion.p>

        {/* Sleek Golden Loading Bar */}
        <div className="mt-8 w-44 sm:w-52 h-1 rounded-full bg-white/15 overflow-hidden">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '0%' }}
            transition={{ duration: 1.55, ease: ROYAL_EASE }}
            className="h-full w-full rounded-full bg-gradient-to-r from-[#F59E0B] via-[#FDE68A] to-[#EC4899]"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
