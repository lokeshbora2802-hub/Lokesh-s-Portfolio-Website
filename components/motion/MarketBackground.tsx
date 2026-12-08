'use client';

import { useEffect, useRef } from 'react';

/**
 * A quiet, finance-themed animated backdrop: a faint grid, slow-moving
 * market lines and drifting data points that react gently to the pointer.
 * It sits behind the content, pauses when the tab is hidden and draws a
 * single still frame for visitors who prefer reduced motion.
 */

type Series = {
  color: string;
  alpha: number;
  width: number;
  baseline: number; // 0..1 of height
  amplitude: number; // px
  speed: number;
  seed: number;
  fill: boolean;
};

type Node = { x: number; y: number; vx: number; vy: number; r: number };

const SERIES: Series[] = [
  { color: '26, 100, 255', alpha: 0.16, width: 1.6, baseline: 0.38, amplitude: 70, speed: 0.00011, seed: 1.7, fill: true },
  { color: '7, 23, 44', alpha: 0.08, width: 1.1, baseline: 0.58, amplitude: 55, speed: 0.00008, seed: 4.2, fill: false },
  { color: '26, 100, 255', alpha: 0.09, width: 1, baseline: 0.74, amplitude: 45, speed: 0.00014, seed: 7.9, fill: false },
];

function noise(x: number, seed: number) {
  return (
    Math.sin(x * 1.3 + seed) * 0.5 +
    Math.sin(x * 2.9 + seed * 1.7) * 0.28 +
    Math.sin(x * 6.1 + seed * 0.6) * 0.14 +
    Math.sin(x * 13.7 + seed * 2.3) * 0.08
  );
}

export function MarketBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let nodes: Node[] = [];
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      canvas!.style.width = `${width}px`;
      canvas!.style.height = `${height}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(46, (width * height) / 32000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18,
        r: Math.random() * 1.4 + 0.8,
      }));
    }

    function drawGrid(t: number) {
      const step = 64;
      const offset = (t * 0.006) % step;
      ctx!.lineWidth = 1;
      ctx!.strokeStyle = 'rgba(7, 23, 44, 0.035)';
      ctx!.beginPath();
      for (let x = -offset; x < width; x += step) {
        ctx!.moveTo(x, 0);
        ctx!.lineTo(x, height);
      }
      for (let y = 0; y < height; y += step) {
        ctx!.moveTo(0, y);
        ctx!.lineTo(width, y);
      }
      ctx!.stroke();
    }

    function drawSeries(t: number) {
      for (const s of SERIES) {
        const points: [number, number][] = [];
        const shift = t * s.speed;
        for (let x = 0; x <= width + 12; x += 12) {
          const y = height * s.baseline + noise(x / 260 + shift * 10, s.seed) * s.amplitude;
          points.push([x, y]);
        }

        if (s.fill) {
          const gradient = ctx!.createLinearGradient(0, height * s.baseline - s.amplitude, 0, height);
          gradient.addColorStop(0, `rgba(${s.color}, ${s.alpha * 0.45})`);
          gradient.addColorStop(1, `rgba(${s.color}, 0)`);
          ctx!.beginPath();
          ctx!.moveTo(points[0][0], points[0][1]);
          for (const [x, y] of points) ctx!.lineTo(x, y);
          ctx!.lineTo(width, height);
          ctx!.lineTo(0, height);
          ctx!.closePath();
          ctx!.fillStyle = gradient;
          ctx!.fill();
        }

        ctx!.beginPath();
        ctx!.moveTo(points[0][0], points[0][1]);
        for (const [x, y] of points) ctx!.lineTo(x, y);
        ctx!.strokeStyle = `rgba(${s.color}, ${s.alpha})`;
        ctx!.lineWidth = s.width;
        ctx!.stroke();

        // A "live price" marker travelling along the main line.
        if (s.fill) {
          const px = ((t * 0.03) % (width + 200)) - 100;
          const py = height * s.baseline + noise(px / 260 + shift * 10, s.seed) * s.amplitude;
          ctx!.beginPath();
          ctx!.arc(px, py, 3.2, 0, Math.PI * 2);
          ctx!.fillStyle = 'rgba(26, 100, 255, 0.45)';
          ctx!.fill();
          ctx!.beginPath();
          ctx!.arc(px, py, 9 + Math.sin(t / 380) * 2.5, 0, Math.PI * 2);
          ctx!.strokeStyle = 'rgba(201, 244, 91, 0.55)';
          ctx!.lineWidth = 1.2;
          ctx!.stroke();
        }
      }
    }

    function drawNodes(move: boolean) {
      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;
      const linkDistance = 130;

      for (const node of nodes) {
        if (move) {
          node.x += node.vx;
          node.y += node.vy;
          if (node.x < -20) node.x = width + 20;
          if (node.x > width + 20) node.x = -20;
          if (node.y < -20) node.y = height + 20;
          if (node.y > height + 20) node.y = -20;
          // Points ease away from the pointer slightly.
          const dx = node.x - pointer.x;
          const dy = node.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 140 && dist > 0) {
            node.x += (dx / dist) * 0.6;
            node.y += (dy / dist) * 0.6;
          }
        }
      }

      ctx!.lineWidth = 1;
      for (let i = 0; i < nodes.length; i += 1) {
        for (let j = i + 1; j < nodes.length; j += 1) {
          const a = nodes[i];
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < linkDistance) {
            ctx!.strokeStyle = `rgba(26, 100, 255, ${0.09 * (1 - dist / linkDistance)})`;
            ctx!.beginPath();
            ctx!.moveTo(a.x, a.y);
            ctx!.lineTo(b.x, b.y);
            ctx!.stroke();
          }
        }
      }

      for (const node of nodes) {
        const near = Math.hypot(node.x - pointer.x, node.y - pointer.y) < 180;
        ctx!.beginPath();
        ctx!.arc(node.x, node.y, node.r, 0, Math.PI * 2);
        ctx!.fillStyle = near ? 'rgba(26, 100, 255, 0.5)' : 'rgba(7, 23, 44, 0.18)';
        ctx!.fill();
      }

      if (pointer.x > -1000) {
        const glow = ctx!.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 260);
        glow.addColorStop(0, 'rgba(26, 100, 255, 0.07)');
        glow.addColorStop(1, 'rgba(26, 100, 255, 0)');
        ctx!.fillStyle = glow;
        ctx!.fillRect(pointer.x - 260, pointer.y - 260, 520, 520);
      }
    }

    function render(t: number, move = true) {
      ctx!.clearRect(0, 0, width, height);
      drawGrid(t);
      drawSeries(t);
      drawNodes(move);
    }

    function loop(t: number) {
      render(t);
      frame = window.requestAnimationFrame(loop);
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return;
      pointer.tx = event.clientX;
      pointer.ty = event.clientY;
      if (pointer.x < -1000) {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
      }
    }

    function onPointerLeave() {
      pointer.tx = -9999;
      pointer.ty = -9999;
      pointer.x = -9999;
      pointer.y = -9999;
    }

    function onVisibility() {
      window.cancelAnimationFrame(frame);
      if (!document.hidden && !reduceMotion) frame = window.requestAnimationFrame(loop);
    }

    function onResize() {
      resize();
      if (reduceMotion) render(0, false);
    }

    resize();
    if (reduceMotion) {
      render(0, false);
    } else {
      frame = window.requestAnimationFrame(loop);
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onPointerLeave);
      document.addEventListener('visibilitychange', onVisibility);
    }
    window.addEventListener('resize', onResize);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="market-background" aria-hidden="true" />;
}
