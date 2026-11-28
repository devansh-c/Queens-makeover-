import React, { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';

export const ROYAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-[calc(62.5px+env(safe-area-inset-top,0px))] sm:top-[calc(66.5px+env(safe-area-inset-top,0px))] left-0 right-0 h-[2px] origin-left z-40 pointer-events-none bg-gradient-to-r from-[#B88A32] via-[#BE185D] to-[#E8D5AE]"
      aria-hidden="true"
    />
  );
}

export function ScrollReveal({
  children,
  className = '',
  delay = 0,
  y = 22,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.55, delay, ease: ROYAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGrid({
  children,
  className = '',
  stagger = 0.08,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.06 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 24, scale: 0.98 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.48, ease: ROYAL_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedStatNumber({
  target,
  suffix = '',
  decimals = 0,
}: {
  target: number;
  suffix?: string;
  decimals?: number;
}) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const duration = 1100;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutExpo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setValue(target * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target]);

  const formatted =
    decimals > 0
      ? value.toFixed(decimals)
      : Math.round(value).toLocaleString('en-IN');

  return (
    <span className="tabular-nums">
      {formatted}
      {suffix}
    </span>
  );
}

const CELEBRATION_PETALS = [
  { x: -72, y: -48, rotate: -45, color: '#BE185D', size: 7 },
  { x: -46, y: -64, rotate: 30, color: '#D4AF37', size: 6 },
  { x: -18, y: -74, rotate: -20, color: '#F472B6', size: 5 },
  { x: 18, y: -76, rotate: 55, color: '#E8D5AE', size: 7 },
  { x: 48, y: -62, rotate: -35, color: '#BE185D', size: 6 },
  { x: 74, y: -44, rotate: 40, color: '#D4AF37', size: 6 },
  { x: -64, y: -14, rotate: 25, color: '#E8D5AE', size: 5 },
  { x: 66, y: -12, rotate: -60, color: '#F472B6', size: 6 },
  { x: -34, y: -38, rotate: 80, color: '#D4AF37', size: 5 },
  { x: 36, y: -36, rotate: -70, color: '#BE185D', size: 5 },
];

export function CelebrationBurst() {
  return (
    <div className="pointer-events-none relative w-0 h-0" aria-hidden="true">
      {CELEBRATION_PETALS.map((p, idx) => (
        <motion.span
          key={idx}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.4, rotate: 0 }}
          animate={{
            x: p.x,
            y: p.y,
            opacity: [1, 1, 0],
            scale: [0.5, 1.15, 0.7],
            rotate: p.rotate,
          }}
          transition={{
            duration: 0.95,
            delay: idx * 0.025,
            ease: ROYAL_EASE,
          }}
          style={{
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
          }}
          className="absolute rounded-xs"
        />
      ))}
    </div>
  );
}
