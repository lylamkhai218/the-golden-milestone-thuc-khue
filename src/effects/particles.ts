import { prefersReducedMotion } from "../utils/motion-preference.ts";

interface Particle {
  x: number;
  y: number;
  radius: number;
  color: string;
  speedY: number;
  speedX: number;
  opacity: number;
  phase: number;
  pulseSpeed: number;
  depth: number;
}

/**
 * Twinkling golden starfield with smooth pointer parallax
 * (inspired by mymommacalled.com sparkles.js, tuned for sunlit gold editorial theme).
 */
export function initParticles(canvasId: string): () => void {
  const canvas = document.getElementById(canvasId) as HTMLCanvasElement | null;
  if (!canvas || prefersReducedMotion()) {
    return () => {};
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  let animationFrameId = 0;
  let isRunning = true;
  let viewportWidth = window.innerWidth;
  let viewportHeight = window.innerHeight;
  let targetParallaxX = 0;
  let targetParallaxY = 0;
  let parallaxX = 0;
  let parallaxY = 0;

  const colors = ["#D49B27", "#E8BA46", "#F5DF9D", "#C88A12"];
  const particles: Particle[] = [];

  function applyCanvasSize(w: number, h: number) {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function handleResize() {
    const newW = window.innerWidth;
    const newH = window.innerHeight;
    if (newW === viewportWidth && Math.abs(newH - viewportHeight) < 120) {
      return;
    }
    viewportWidth = newW;
    viewportHeight = newH;
    applyCanvasSize(viewportWidth, viewportHeight);
  }

  function handlePointerMove(e: PointerEvent) {
    if (e.pointerType === "touch") return;
    targetParallaxX = (e.clientX / Math.max(1, viewportWidth) - 0.5) * 18;
    targetParallaxY = (e.clientY / Math.max(1, viewportHeight) - 0.5) * 18;
  }

  window.addEventListener("resize", handleResize);
  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  applyCanvasSize(viewportWidth, viewportHeight);

  const particleCount = viewportWidth < 768 ? 26 : 46;

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * viewportWidth,
      y: Math.random() * viewportHeight,
      radius: Math.random() * 2.1 + 0.8,
      color: colors[Math.floor(Math.random() * colors.length)],
      speedY: -(Math.random() * 0.28 + 0.08),
      speedX: (Math.random() - 0.5) * 0.16,
      opacity: Math.random() * 0.45 + 0.25,
      phase: Math.random() * Math.PI * 2,
      pulseSpeed: Math.random() * 0.02 + 0.008,
      depth: Math.random() * 0.7 + 0.3,
    });
  }

  function draw() {
    if (!isRunning || !ctx) return;
    ctx.clearRect(0, 0, viewportWidth, viewportHeight);

    parallaxX += (targetParallaxX - parallaxX) * 0.03;
    parallaxY += (targetParallaxY - parallaxY) * 0.03;

    for (const p of particles) {
      p.y += p.speedY;
      p.x += p.speedX;
      p.phase += p.pulseSpeed;

      if (p.y < -12) {
        p.y = viewportHeight + 12;
        p.x = Math.random() * viewportWidth;
      }
      if (p.x < -12) p.x = viewportWidth + 12;
      if (p.x > viewportWidth + 12) p.x = -12;

      const currentOpacity = p.opacity * (0.6 + 0.4 * Math.sin(p.phase));
      const drawX = p.x + parallaxX * (1 - p.depth) * 1.4;
      const drawY = p.y + parallaxY * (1 - p.depth) * 1.4;

      ctx.beginPath();
      ctx.arc(drawX, drawY, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0.1, Math.min(0.8, currentOpacity));
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    animationFrameId = requestAnimationFrame(draw);
  }

  const handleVisibilityChange = () => {
    if (document.hidden) {
      isRunning = false;
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    } else if (!isRunning && !prefersReducedMotion()) {
      isRunning = true;
      animationFrameId = requestAnimationFrame(draw);
    }
  };

  document.addEventListener("visibilitychange", handleVisibilityChange);
  animationFrameId = requestAnimationFrame(draw);

  return () => {
    isRunning = false;
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    window.removeEventListener("resize", handleResize);
    window.removeEventListener("pointermove", handlePointerMove);
    document.removeEventListener("visibilitychange", handleVisibilityChange);
  };
}
