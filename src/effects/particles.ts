import { prefersReducedMotion } from "../utils/motion-preference.ts";

interface BubbleParticle {
  x: number;
  y: number;
  radius: number;
  color: string;
  speedY: number;
  swayAmp: number;
  swaySpeed: number;
  opacity: number;
  phase: number;
  pulseSpeed: number;
  depth: number;
  isHollowBubble: boolean;
}

/**
 * Rising golden bubbles & subtle champagne bokeh with gentle pointer parallax.
 * Stays at 1x resolution so scrolling and confetti remain 60fps.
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

  const colors = ["#D49B27", "#E8BA46", "#C88A12", "#F1C95C"];
  const particles: BubbleParticle[] = [];

  function applyCanvasSize(w: number, h: number) {
    if (!canvas) return;
    canvas.width = w;
    canvas.height = h;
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
    targetParallaxX = (e.clientX / Math.max(1, viewportWidth) - 0.5) * 16;
    targetParallaxY = (e.clientY / Math.max(1, viewportHeight) - 0.5) * 16;
  }

  window.addEventListener("resize", handleResize, { passive: true });
  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  applyCanvasSize(viewportWidth, viewportHeight);

  // Increased bubble count and clarity as requested while keeping render budget light
  const particleCount = viewportWidth < 768 ? 26 : 44;

  for (let i = 0; i < particleCount; i++) {
    const isHollowBubble = i % 3 === 0;
    particles.push({
      x: Math.random() * viewportWidth,
      y: Math.random() * viewportHeight,
      radius: isHollowBubble ? Math.random() * 4.2 + 3.2 : Math.random() * 2.4 + 1.4,
      color: colors[i % colors.length],
      speedY: -(Math.random() * 0.42 + 0.22),
      swayAmp: Math.random() * 0.28 + 0.12,
      swaySpeed: Math.random() * 0.018 + 0.008,
      opacity: isHollowBubble ? Math.random() * 0.28 + 0.34 : Math.random() * 0.34 + 0.36,
      phase: Math.random() * Math.PI * 2,
      pulseSpeed: Math.random() * 0.022 + 0.01,
      depth: Math.random() * 0.7 + 0.3,
      isHollowBubble,
    });
  }

  function draw() {
    if (!isRunning || !ctx) return;
    ctx.clearRect(0, 0, viewportWidth, viewportHeight);

    parallaxX += (targetParallaxX - parallaxX) * 0.035;
    parallaxY += (targetParallaxY - parallaxY) * 0.035;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.y += p.speedY;
      p.phase += p.pulseSpeed;
      p.x += Math.sin(p.phase * 0.9) * p.swayAmp;

      if (p.y < -16) {
        p.y = viewportHeight + 16;
        p.x = Math.random() * viewportWidth;
      }
      if (p.x < -16) p.x = viewportWidth + 16;
      if (p.x > viewportWidth + 16) p.x = -16;

      const currentOpacity = p.opacity * (0.68 + 0.32 * Math.sin(p.phase));
      const drawX = p.x + parallaxX * (1 - p.depth) * 1.25;
      const drawY = p.y + parallaxY * (1 - p.depth) * 1.25;

      ctx.globalAlpha = currentOpacity;
      ctx.beginPath();
      ctx.arc(drawX, drawY, p.radius, 0, 6.283);

      if (p.isHollowBubble) {
        ctx.fillStyle = "rgba(255, 251, 232, 0.24)";
        ctx.fill();
        ctx.lineWidth = 1.15;
        ctx.strokeStyle = p.color;
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.fill();
      }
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
