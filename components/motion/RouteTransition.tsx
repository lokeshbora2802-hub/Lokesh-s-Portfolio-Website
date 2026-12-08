'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { usePathname } from 'next/navigation';

const easing = [0.76, 0, 0.24, 1] as const;

export function RouteTransition() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  if (reduceMotion) return null;

  return (
    <div className="route-transition" aria-hidden="true">
      <AnimatePresence mode="popLayout">
        <motion.div
          className="route-transition-panel"
          key={pathname}
          initial={{ scaleY: 1 }}
          animate={{ scaleY: 0 }}
          exit={{ scaleY: 0 }}
          transition={{ duration: 0.82, ease: easing }}
        >
          <span>LOKESH BORA</span>
          <i />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
