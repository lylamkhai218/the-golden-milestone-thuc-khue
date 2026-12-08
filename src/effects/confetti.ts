import { prefersReducedMotion } from "../utils/motion-preference.ts";

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  hw: number;
  hh: number;
  color: string;
  rot: number;
  vRot: number;
  age: number;
  life: number;
}

const MULTI_COLOR_PALETTE = [
  "#F4B400", // Sunlit Gold
  "#FDE047", // Bright Canary
  "#FB7185", // Warm Coral Rose
  "#38BDF8", // Sky Blue
  "#34D399", // Emerald Mint
  "#FDBA74", // Warm Apricot
  "#F97316", // Tangerine
  "#FFFDF7", // Warm Ivory
];

let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let viewW = 0;
let viewH = 0;
let rafId = 0;
let lastTime = 0;
const pieces: ConfettiPiece[] = [];

function syncSize() {
  if (!canvas) return;
  viewW = window.innerWidth;
  viewH = window.innerHeight;
  // Use 1x pixel backing store for confetti ribbons: crisp in motion & 4x-9x faster on Retina/mobile
  canvas.width = viewW;
  canvas.height = viewH;
}

function ensureCanvas(): boolean {
  if (canvas && ctx) return true;

  canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.position = "fixed";
  canvas.style.inset = "0";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.pointerEvents = "none";
  canvas.style.zIndex = "999";
  document.body.appendChild(canvas);

  ctx = canvas.getContext("2d", { desynchronized: true }) || canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    canvas = null;
    return false;
  }

  syncSize();
  window.addEventListener("resize", syncSize, { passive: true });
  return true;
}

function spawnCannonBurst(originXRatio: number, originYRatio: number, baseAngle: number, count: number) {
  const paletteLen = MULTI_COLOR_PALETTE.length;
  for (let i = 0; i < count; i++) {
    const spread = (Math.random() - 0.5) * 1.1;
    const angle = baseAngle + spread;
    const speed = Math.random() * 11 + 6.5;
    const w = Math.random() * 8 + 5;
    const h = Math.random() * 4.5 + 3;
    pieces.push({
      x: viewW * originXRatio + (Math.random() - 0.5) * 20,
      y: viewH * originYRatio,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - Math.random() * 2.5,
      w,
      h,
      hw: w * 0.5,
      hh: h * 0.5,
      color: MULTI_COLOR_PALETTE[(Math.random() * paletteLen) | 0],
      rot: Math.random() * 6.283,
      vRot: (Math.random() - 0.5) * 0.22,
      age: 0,
      life: 2500 + Math.random() * 900,
    });
  }
}

function step(now: number) {
  if (!ctx || !canvas) return;
  const dt = lastTime ? Math.min(32, now - lastTime) : 16.67;
  const scale = dt * 0.06; // dt / 16.67
  const drag = 1 - 0.015 * scale;
  const grav = 0.29 * scale;
  lastTime = now;

  // Reset transform and clear full canvas cleanly
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, viewW, viewH);

  let i = pieces.length;
  while (i--) {
    const p = pieces[i];
    p.age += dt;
    p.x += p.vx * scale;
    p.y += p.vy * scale;
    p.vy += grav;
    p.vx *= drag;
    p.rot += p.vRot * scale;

    if (p.age >= p.life || p.y > viewH + 30) {
      // O(1) swap-and-pop removal
      const last = pieces.pop()!;
      if (i < pieces.length) {
        pieces[i] = last;
      }
      continue;
    }

    const progress = p.age / p.life;
    const alpha = progress > 0.72 ? (1 - progress) * 3.57 : 1;
    const cos = Math.cos(p.rot);
    const sin = Math.sin(p.rot);

    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    // Direct transform avoids expensive ctx.save() / ctx.restore() stack overhead
    ctx.setTransform(cos, sin, -sin, cos, p.x, p.y);
    ctx.fillRect(-p.hw, -p.hh, p.w, p.h);
  }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;

  if (pieces.length > 0) {
    rafId = requestAnimationFrame(step);
  } else {
    rafId = 0;
    lastTime = 0;
    window.removeEventListener("resize", syncSize);
    canvas.remove();
    canvas = null;
    ctx = null;
  }
}

/**
 * Triggers a lightweight, 60fps independent multi-color burst.
 * Repeated clicks append new bursts smoothly without restarting active pieces.
 */
export function triggerCelebrationConfetti(): void {
  if (prefersReducedMotion()) return;
  if (!ensureCanvas()) return;

  const isMobile = viewW < 768;
  const maxPieces = isMobile ? 96 : 150;
  const perSide = isMobile ? 16 : 22;
  const centerCount = isMobile ? 10 : 14;
  const incoming = perSide * 2 + centerCount;

  // Keep total particles bounded so spamming clicks stays silky 60fps
  if (pieces.length + incoming > maxPieces) {
    pieces.splice(0, pieces.length + incoming - maxPieces);
  }

  spawnCannonBurst(0.2, 0.65, -Math.PI / 2.6, perSide);
  spawnCannonBurst(0.8, 0.65, -Math.PI + Math.PI / 2.6, perSide);
  spawnCannonBurst(0.5, 0.6, -Math.PI / 2, centerCount);

  if (!rafId) {
    lastTime = performance.now();
    rafId = requestAnimationFrame(step);
  }
}
