import { prefersReducedMotion } from "../utils/motion-preference.ts";

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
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
  "#FFFDF6", // Warm Ivory
];

let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let viewW = 0;
let viewH = 0;
let rafId = 0;
let lastTime = 0;
const pieces: ConfettiPiece[] = [];

function syncSize() {
  if (!canvas || !ctx) return;
  viewW = window.innerWidth;
  viewH = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(viewW * dpr);
  canvas.height = Math.floor(viewH * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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

  ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    canvas = null;
    return false;
  }

  syncSize();
  window.addEventListener("resize", syncSize);
  return true;
}

function spawnCannonBurst(originXRatio: number, originYRatio: number, baseAngle: number, count: number) {
  for (let i = 0; i < count; i++) {
    const spread = (Math.random() - 0.5) * 1.15;
    const angle = baseAngle + spread;
    const speed = Math.random() * 12 + 7;
    pieces.push({
      x: viewW * originXRatio + (Math.random() - 0.5) * 24,
      y: viewH * originYRatio,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - Math.random() * 3,
      width: Math.random() * 9 + 5,
      height: Math.random() * 5 + 3,
      color: MULTI_COLOR_PALETTE[Math.floor(Math.random() * MULTI_COLOR_PALETTE.length)],
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.2,
      opacity: 1,
      age: 0,
      life: 3200 + Math.random() * 1100,
    });
  }
}

function step(now: number) {
  if (!ctx || !canvas) return;
  const dt = lastTime ? Math.min(32, now - lastTime) : 16;
  const scale = dt / 16.67;
  lastTime = now;

  ctx.clearRect(0, 0, viewW, viewH);

  for (let i = pieces.length - 1; i >= 0; i--) {
    const p = pieces[i];
    p.age += dt;
    p.x += p.vx * scale;
    p.y += p.vy * scale;
    p.vy += 0.28 * scale; // gentle gravity
    p.vx *= Math.pow(0.986, scale); // air drag
    p.rotation += p.rotationSpeed * scale;

    const progress = p.age / p.life;
    p.opacity = progress > 0.72 ? Math.max(0, 1 - (progress - 0.72) / 0.28) : 1;

    if (p.age >= p.life || p.y > viewH + 40) {
      pieces.splice(i, 1);
      continue;
    }

    ctx.save();
    ctx.globalAlpha = p.opacity;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
    ctx.restore();
  }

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
 * Triggers an independent, multi-color celebratory burst.
 * Repeated clicks append new bursts seamlessly without interrupting active confetti.
 */
export function triggerCelebrationConfetti(): void {
  if (prefersReducedMotion()) return;
  if (!ensureCanvas()) return;

  const isMobile = viewW < 768;
  const perSide = isMobile ? 28 : 44;

  // Dual festive cannons + center fountain for rich, layered celebration
  spawnCannonBurst(0.22, 0.65, -Math.PI / 2.6, perSide);
  spawnCannonBurst(0.78, 0.65, -Math.PI + Math.PI / 2.6, perSide);
  spawnCannonBurst(0.5, 0.58, -Math.PI / 2, Math.round(perSide * 0.7));

  if (!rafId) {
    lastTime = performance.now();
    rafId = requestAnimationFrame(step);
  }
}
