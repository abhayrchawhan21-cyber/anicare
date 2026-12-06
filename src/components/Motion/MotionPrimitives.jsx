import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';

export const EASE_SMOOTH = [0.22, 1, 0.36, 1];

export const VIEWPORT_ONCE = { once: true, amount: 0.12 };

// 1. Page / View Transition Wrapper
export function PageTransition({ children, className = '', motionKey }) {
  return (
    <motion.div
      key={motionKey}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28, ease: EASE_SMOOTH }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// 2. Scroll-Based Section Reveal (fires once)
export function RevealSection({ children, className = '', delay = 0, y = 22 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: 0.45, delay, ease: EASE_SMOOTH }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// 3. Stagger Container & Item
export function StaggerContainer({ children, className = '', staggerDelay = 0.06, immediate = false }) {
  const variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: staggerDelay,
        delayChildren: 0.04
      }
    }
  };

  if (immediate) {
    return (
      <motion.div
        variants={variants}
        initial="hidden"
        animate="visible"
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = '', y = 16 }) {
  const itemVariants = {
    hidden: { opacity: 0, y },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.38, ease: EASE_SMOOTH }
    }
  };

  return (
    <motion.div variants={itemVariants} className={className}>
      {children}
    </motion.div>
  );
}

// 4. Interactive Hover Card
export function MotionCard({ children, className = '', onClick, lift = -4 }) {
  return (
    <motion.div
      onClick={onClick}
      whileHover={{ y: lift, transition: { duration: 0.22, ease: EASE_SMOOTH } }}
      whileTap={onClick ? { scale: 0.99 } : undefined}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// 5. Tactile Interactive Button
export function MotionButton({ children, className = '', onClick, type = 'button', disabled = false, ...rest }) {
  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      whileHover={disabled ? undefined : { scale: 1.02 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.16, ease: EASE_SMOOTH }}
      className={className}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

// 6. Staggered Word-by-Word Heading Reveal
export function StaggeredWords({ text, className = '', delayStart = 0.05 }) {
  const words = text.split(' ');
  return (
    <span className={`inline-flex flex-wrap gap-x-[0.26em] ${className}`}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.42,
            delay: delayStart + idx * 0.055,
            ease: EASE_SMOOTH
          }}
          className="inline-block"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
}

// 7. Viewport-Triggered Animated Counter
export function CountUpNumber({ value, suffix = '', prefix = '', duration = 1100 }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });
  const [display, setDisplay] = useState(0);
  const numericValue = Number(value) || 0;

  useEffect(() => {
    if (!isInView) return;
    let rafId;
    let startTime = null;

    const tick = (now) => {
      if (!startTime) startTime = now;
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * numericValue));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, numericValue, duration]);

  return (
    <span ref={ref}>
      {prefix}
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

// 8. Animated Progress Bar
export function AnimatedProgressBar({ percent = 0, className = 'bg-[#07865F]', heightClass = 'h-2', trackClass = 'bg-[#EFF3F7]' }) {
  const clamped = Math.max(0, Math.min(100, Number(percent) || 0));
  return (
    <div className={`w-full ${trackClass} ${heightClass} rounded-full overflow-hidden`}>
      <motion.div
        initial={{ width: 0 }}
        whileInView={{ width: `${clamped}%` }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: 0.7, ease: EASE_SMOOTH }}
        className={`h-full rounded-full ${className}`}
      />
    </div>
  );
}

// 9. Animated SVG Success Checkmark
export function SuccessCheckmark({ size = 56, className = '' }) {
  return (
    <motion.div
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      className={`inline-flex items-center justify-center rounded-full bg-[#CFF7E8] text-[#07865F] ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        width={Math.round(size * 0.56)}
        height={Math.round(size * 0.56)}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <motion.path
          d="M5 13l4 4L19 7"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.45, delay: 0.15, ease: EASE_SMOOTH }}
        />
      </svg>
    </motion.div>
  );
}

// 10. Animated Skeleton Card for Loading States
export function SkeletonCard({ lines = 3, className = '' }) {
  return (
    <div className={`bg-white rounded-3xl p-5 border border-[#E5E9EC] space-y-3 ${className}`}>
      <div className="flex items-center gap-3">
        <div className="w-14 h-14 rounded-2xl shimmer-bg shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-3.5 w-2/3 rounded-lg shimmer-bg" />
          <div className="h-2.5 w-1/2 rounded-lg shimmer-bg" />
        </div>
      </div>
      {Array.from({ length: lines }).map((_, idx) => (
        <div key={idx} className={`h-2.5 rounded-lg shimmer-bg ${idx === lines - 1 ? 'w-3/4' : 'w-full'}`} />
      ))}
    </div>
  );
}
