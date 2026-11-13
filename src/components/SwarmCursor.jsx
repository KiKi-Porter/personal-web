'use client';

import { useEffect, useRef } from 'react';
import './SwarmCursor.css';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/**
 * SwarmCursor（Canvas2D 版）
 * 保持 React Bits 的 props 形态；用 2D canvas 绘制带拖尾的群集粒子，
 * 在所有浏览器都能稳定显示。
 */
const SwarmCursor = ({
  count = 800,
  size = 2.6,
  shape = 'dot',
  color,
  accentColor,
  spread = 90,
  speed = 1,
  swirl = 0.6,
  tail = 0.5,
  trail = 0.6,
  wander = 0.5,
  depth = 0.7,
  targets = 'a, button, [data-swarm-target]',
  idle = 'roam',
  clickEffect = 'burst',
  hideCursor = false,
  intro = true,
  enabled = true,
  lightMode = false,
  dpr,
  children,
  className = '',
  style,
  ...rest
}) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const settingsRef = useRef(null);
  const ink = lightMode ? '#18181b' : '#ffffff';
  settingsRef.current = {
    count: clamp(Math.round(count), 1, 2000),
    size: clamp(size, 0.5, 16),
    color: color || ink,
    accentColor: accentColor || color || ink,
    spread: clamp(spread, 20, 400),
    speed: clamp(speed, 0, 4),
    swirl: clamp(swirl, 0, 1),
    tail: clamp(tail, 0, 1),
    trail: clamp(trail, 0, 3),
    wander: clamp(wander, 0, 2),
    depth: clamp(depth, 0, 1),
    idle,
    clickEffect,
    hideCursor,
    intro,
    enabled,
    lightMode,
    dpr
  };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const params = new URLSearchParams(window.location.search);
    const forcedX = params.get('sx');
    const forcedY = params.get('sy');
    const pointer = { x: 0, y: 0, inside: false, vx: 0, vy: 0, last: 0 };
    const anchor = { x: 0, y: 0, lastX: 0, lastY: 0, vx: 0, vy: 0 };
    const view = { w: 1, h: 1, ratio: 1 };
    let introClock = settingsRef.current.intro && !reduce ? 0 : 1;
    let time = 0;
    let last = 0;
    let raf = 0;
    let clickAge = 10;
    let pulse = { age: 10, x: 0, y: 0 };

    const rand = (() => {
      let st = 11;
      return () => {
        st ^= st << 13; st ^= st >>> 17; st ^= st << 5;
        return (st >>> 0) / 4294967296;
      };
    })();

    const particles = [];
    const build = () => {
      const cfg = settingsRef.current;
      particles.length = 0;
      for (let i = 0; i < cfg.count; i++) {
        particles.push({
          x: view.w * 0.5 + (rand() - 0.5) * cfg.spread * 2,
          y: view.h * 0.5 + (rand() - 0.5) * cfg.spread * 2,
          px: 0, py: 0,
          ang: rand() * Math.PI * 2,
          home: 0.15 + 0.85 * Math.sqrt(rand()),
          dir: rand() > 0.5 ? 1 : -1,
          phase: rand() * Math.PI * 2,
          wobble: 0.6 + rand() * 1.4,
          heft: 0.5 + rand() * 0.9
        });
      }
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      view.w = Math.max(1, rect.width);
      view.h = Math.max(1, rect.height);
      view.ratio = Math.min(settingsRef.current.dpr || window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(view.w * view.ratio);
      canvas.height = Math.round(view.h * view.ratio);
      ctx.setTransform(view.ratio, 0, 0, view.ratio, 0, 0);
      if (!particles.length) build();
    };

    const onMove = (e) => {
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const now = performance.now();
      if (pointer.inside && pointer.last) {
        const dt = Math.max(0.008, (now - pointer.last) / 1000);
        pointer.vx = (x - pointer.x) / dt;
        pointer.vy = (y - pointer.y) / dt;
      }
      pointer.x = x; pointer.y = y; pointer.last = now;
      pointer.inside = x >= 0 && y >= 0 && x <= view.w && y <= view.h;
    };

    const onDown = (e) => {
      const cfg = settingsRef.current;
      if (cfg.clickEffect === 'none') return;
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (cfg.clickEffect === 'pulse') {
        pulse = { age: 0, x, y };
      } else {
        clickAge = 0;
      }
    };

    const onLeave = () => { pointer.inside = false; };

    const frame = (now) => {
      const cfg = settingsRef.current;
      const dt = last ? clamp((now - last) / 1000, 0.001, 1 / 30) : 1 / 60;
      last = now;
      time += dt;
      clickAge += dt;
      pulse.age += dt;
      if (introClock < 1) introClock = Math.min(1, introClock + dt / 1.4);
      const ease = introClock * introClock * (3 - 2 * introClock);

      if (forcedX !== null && forcedY !== null) {
        pointer.x = parseFloat(forcedX) * view.w;
        pointer.y = parseFloat(forcedY) * view.h;
        pointer.inside = true;
      }

      // 锚点
      let goal = 1;
      if (pointer.inside) {
        anchor.vx = pointer.vx || 0;
        const tx = pointer.x;
        const ty = pointer.y;
        anchor.x += (tx - anchor.x) * 0.4;
        anchor.y += (ty - anchor.y) * 0.4;
      } else if (cfg.idle === 'gather') {
        anchor.x += (view.w * 0.5 - anchor.x) * 0.06;
        anchor.y += (view.h * 0.5 - anchor.y) * 0.06;
      } else if (cfg.idle === 'hide') {
        goal = 0;
      } else {
        const tx = view.w * (0.5 + 0.32 * Math.sin(time * 0.2) + 0.06 * Math.sin(time * 0.53 + 1.7));
        const ty = view.h * (0.5 + 0.26 * Math.sin(time * 0.27 + 0.8) + 0.05 * Math.sin(time * 0.71));
        anchor.x += (tx - anchor.x) * 0.02;
        anchor.y += (ty - anchor.y) * 0.02;
      }
      if (!pointer.inside && anchor.x === 0 && anchor.y === 0) {
        anchor.x = view.w * 0.5; anchor.y = view.h * 0.5;
      }
      anchor.vx += (pointer.vx || 0 - anchor.vx) * 0.1;

      const base = hexToRgb(cfg.color);
      const accent = hexToRgb(cfg.accentColor);
      ctx.clearRect(0, 0, view.w, view.h);
      if (!cfg.enabled) { raf = requestAnimationFrame(frame); return; }

      const spread = cfg.spread;
      const follow = 0.045 + cfg.speed * 0.04;
      const spinBase = (0.3 + cfg.swirl * 2.8) * (0.5 + 0.5 * cfg.speed);
      const speedNow = Math.hypot(pointer.vx || 0, pointer.vy || 0);

      ctx.lineCap = 'round';

      for (const p of particles) {
        p.px = p.x; p.py = p.y;
        p.ang += spinBase * p.dir * dt * (0.7 + 0.3 * p.wobble);
        const radius = spread * p.home;
        const wob = Math.sin(time * p.wobble + p.phase) * spread * 0.09 * (0.4 + cfg.wander);
        const tx = anchor.x + Math.cos(p.ang) * (radius + wob);
        const ty = anchor.y + Math.sin(p.ang) * (radius + wob);
        const pull = follow * (0.8 + 0.4 * p.heft);
        p.x += (tx - p.x) * pull;
        p.y += (ty - p.y) * pull;

        // 拖尾：快速移动时拉出尾迹
        const trailLen = 0.6 + cfg.tail * 1.8;
        p.x -= (pointer.vx || 0) * dt * cfg.tail * 0.05;
        p.y -= (pointer.vy || 0) * dt * cfg.tail * 0.05;

        const dist = Math.hypot(p.x - anchor.x, p.y - anchor.y);
        const near = 1 - clamp(dist / Math.max(spread, 1), 0, 1);
        const sizePx = cfg.size * (0.6 + cfg.depth * 0.9 * near) * (0.7 + 0.3 * p.wobble);
        const tint = clamp(speedNow / 1600, 0, 0.9) + (clickAge < 0.3 ? 0.4 : 0);
        const c = mixRgb(base, accent, clamp(tint, 0, 1));
        const alpha = clamp((0.68 - cfg.depth * 0.2 * (1 - near)) * goal * ease, 0, 1);

        // 尾迹线
        const dx = p.x - p.px;
        const dy = p.y - p.py;
        const vlen = Math.hypot(dx, dy);
        if (vlen > 0.2) {
          ctx.beginPath();
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(p.x, p.y);
          ctx.strokeStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${alpha * 0.4})`;
          ctx.lineWidth = Math.max(0.5, sizePx * 0.8);
          ctx.stroke();
        }
        ctx.save();
        ctx.shadowColor = `rgba(${accent[0] | 0},${accent[1] | 0},${accent[2] | 0},0.5)`;
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.5, sizePx * 0.6), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${alpha})`;
        ctx.fill();
        ctx.restore();
      }

      if (pulse.age < 1.2) {
        const r = pulse.age * spread * 3.2;
        const a = (1 - pulse.age / 1.2) * 0.35;
        ctx.beginPath();
        ctx.arc(pulse.x, pulse.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${accent[0] | 0},${accent[1] | 0},${accent[2] | 0},${a})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      raf = requestAnimationFrame(frame);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(container);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    resize();
    anchor.x = view.w * 0.5; anchor.y = view.h * 0.5;
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`swarm-cursor${className ? ` ${className}` : ''}`}
      style={{ cursor: hideCursor ? 'none' : undefined, ...style }}
      {...rest}
    >
      <canvas ref={canvasRef} className="swarm-cursor-canvas" aria-hidden="true" />
      {children ? <div className="swarm-cursor-content">{children}</div> : null}
    </div>
  );
};

function hexToRgb(hex) {
  let h = String(hex || '#000').trim();
  if (h[0] === '#') h = h.slice(1);
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (h.length !== 6) return [0, 0, 0];
  const n = parseInt(h, 16);
  if (Number.isNaN(n)) return [0, 0, 0];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixRgb(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

export default SwarmCursor;
