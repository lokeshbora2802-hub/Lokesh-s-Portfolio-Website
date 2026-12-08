'use client';

import Image from 'next/image';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

const easing = [0.22, 1, 0.36, 1] as const;

type ImageRevealProps = {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  caption: string;
  marker: string;
};

export function ImageReveal({
  src,
  alt,
  className = '',
  sizes = '(max-width: 800px) 100vw, 92vw',
  caption,
  marker,
}: ImageRevealProps) {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], ['-3%', '3%']);

  return (
    <motion.figure
      ref={ref}
      className={`editorial-image ${className}`}
      initial={reduceMotion ? false : { clipPath: 'inset(0 0 100% 0)' }}
      whileInView={{ clipPath: 'inset(0 0 0% 0)' }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 1.05, ease: easing }}
    >
      <motion.div className="editorial-image-motion" style={{ y: reduceMotion ? 0 : y }}>
        <Image src={src} alt={alt} fill sizes={sizes} />
      </motion.div>
      <figcaption>
        <span>{marker}</span>
        <span>{caption}</span>
      </figcaption>
    </motion.figure>
  );
}
