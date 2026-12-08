'use client';

import { animate, useInView, useMotionValue, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

export function Counter({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.65 });
  const reduceMotion = useReducedMotion();
  const target = Number(value.replace(/[^0-9.]/g, '')) || 0;
  const suffix = value.replace(/[0-9.,]/g, '');
  const progress = useMotionValue(0);
  const [display, setDisplay] = useState(`0${suffix}`);

  useEffect(() => {
    if (!inView || reduceMotion) return;

    const controls = animate(progress, target, {
      duration: 1.25,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        const rounded = target >= 1000 ? Math.round(latest).toLocaleString('en-IE') : Math.round(latest).toString();
        setDisplay(`${rounded}${suffix}`);
      },
    });

    return () => controls.stop();
  }, [inView, progress, reduceMotion, suffix, target]);

  return <span ref={ref}>{reduceMotion ? value : display}</span>;
}
