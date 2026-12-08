// Stylesheets
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/layout.css";
import "./styles/components.css";
import "./styles/motion.css";

// Components & Effects
import { renderBrowserHelp, showExternalBrowserModal } from "./components/BrowserHelp.ts";
import { renderHero } from "./components/Hero.ts";
import { renderInspiration } from "./components/Inspiration.ts";
import { renderMessageCard } from "./components/MessageCard.ts";
import { renderFooter } from "./components/Signature.ts";
import { Icons } from "./components/icons.ts";
import { initParticles } from "./effects/particles.ts";
import { initScroll3DFrames } from "./effects/card-3d.ts";
import { triggerCelebrationConfetti } from "./effects/confetti.ts";
import { copyLinkToClipboard, getCleanPageUrl, tryOpenExternalBrowser } from "./utils/external-browser.ts";
import { prefersReducedMotion } from "./utils/motion-preference.ts";

function forceStartAtTop(): void {
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }
  if (window.location.hash) {
    history.replaceState(null, "", window.location.pathname + window.location.search);
  }
  window.scrollTo(0, 0);
}

/**
 * Custom back-to-top scroll curve:
 * Starts gliding up slowly, then accelerates smoothly and zips to the top.
 */
function scrollToTopSlowThenZip(onComplete?: () => void): void {
  if (prefersReducedMotion()) {
    window.scrollTo(0, 0);
    onComplete?.();
    return;
  }

  const startY = window.scrollY || document.documentElement.scrollTop;
  if (startY <= 0) {
    onComplete?.();
    return;
  }

  const duration = 1150;
  const startTime = performance.now();

  function easeSlowThenZip(t: number): number {
    // First 35% of time moves only 14% of distance (slow glide),
    // remaining 65% accelerates steeply to 100% (fast zip).
    if (t < 0.35) {
      return 0.14 * Math.pow(t / 0.35, 2);
    }
    return 0.14 + 0.86 * Math.pow((t - 0.35) / 0.65, 3.2);
  }

  function step(now: number) {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    const eased = easeSlowThenZip(progress);
    window.scrollTo(0, Math.round(startY * (1 - eased)));

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      window.scrollTo(0, 0);
      onComplete?.();
    }
  }

  requestAnimationFrame(step);
}

function initApp() {
  forceStartAtTop();

  const app = document.getElementById("app");
  if (!app) return;

  // Mount Application Shell
  app.innerHTML = `
    <div class="scroll-progress-track" aria-hidden="true">
      <div class="scroll-progress-bar" id="scroll-progress-bar"></div>
    </div>
    <canvas id="particles-canvas" aria-hidden="true"></canvas>
    <div id="browser-alert-container"></div>
    <div class="page-wrapper">
      <div class="container">
        <nav class="top-nav" aria-label="Điều hướng chính">
          <div class="brand-badge">
            <span class="brand-badge-icon">${Icons.graduationCap}</span>
            <span>The Golden Milestone</span>
          </div>
          <div class="top-nav-recipient">
            For Thục Khuê
          </div>
        </nav>
      </div>

      <main>
        ${renderHero()}
        ${renderInspiration()}
        ${renderMessageCard()}
        ${renderFooter()}
      </main>
    </div>
  `;

  // Ensure initial scroll position is locked at top after DOM injection
  requestAnimationFrame(() => {
    window.scrollTo(0, 0);
  });

  window.addEventListener("pageshow", (e) => {
    if (e.persisted || window.location.hash) {
      forceStartAtTop();
    }
  });

  // Mount In-App Browser Alert if needed
  const alertContainer = document.getElementById("browser-alert-container");
  const alertElement = renderBrowserHelp(false);
  if (alertContainer && alertElement) {
    alertContainer.appendChild(alertElement);
  }

  // Initialize Parallax Golden Sparkles
  initParticles("particles-canvas");

  // Initialize Scroll 3D Frames (keepsake card #interactive-card stays completely still)
  initScroll3DFrames();

  // Initialize Scroll Progress Indicator
  initScrollProgress();

  // Initialize Confetti Moment Triggers (independent multi-color stacking bursts)
  const btnHeroCelebrate = document.getElementById("btn-celebrate-hero");
  const btnCardCelebrate = document.getElementById("btn-celebrate-card");
  btnHeroCelebrate?.addEventListener("click", () => triggerCelebrationConfetti());
  btnCardCelebrate?.addEventListener("click", () => triggerCelebrationConfetti());

  // Initialize Footer Copy Button (always copies clean URL without hash)
  let footerCopyTimeoutId: ReturnType<typeof setTimeout> | undefined;
  const btnFooterCopy = document.getElementById("btn-footer-copy");
  btnFooterCopy?.addEventListener("click", async () => {
    const ok = await copyLinkToClipboard(getCleanPageUrl(window.location.href));
    if (ok && btnFooterCopy) {
      if (footerCopyTimeoutId) clearTimeout(footerCopyTimeoutId);
      btnFooterCopy.innerHTML = `${Icons.check} Đã sao chép`;
      footerCopyTimeoutId = setTimeout(() => {
        btnFooterCopy.innerHTML = `${Icons.copy} Sao chép liên kết`;
      }, 2200);
    }
  });

  // Initialize Footer External Browser Helper Button
  const btnFooterExternal = document.getElementById("btn-footer-external");
  btnFooterExternal?.addEventListener("click", () => {
    tryOpenExternalBrowser(() => {
      showExternalBrowserModal();
    });
  });

  // Initialize Scroll Reveals + Slow-then-Zip Back to Top
  initScrollReveals();
}

function initScrollProgress() {
  const bar = document.getElementById("scroll-progress-bar");
  if (!bar) return;

  let ticking = false;
  function updateProgress() {
    ticking = false;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    bar!.style.width = `${progress.toFixed(1)}%`;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateProgress);
      }
    },
    { passive: true }
  );
  requestAnimationFrame(updateProgress);
}

function initScrollReveals() {
  const allElements = document.querySelectorAll<HTMLElement>(".reveal-on-scroll");

  if (prefersReducedMotion()) {
    allElements.forEach((el) => {
      el.classList.add("is-revealed");
    });
    document.getElementById("btn-back-to-top")?.addEventListener("click", () => {
      scrollToTopSlowThenZip();
    });
    return;
  }

  // Reveal the top Hero section smoothly on first frame
  const heroElements = document.querySelectorAll<HTMLElement>("#hero-top .reveal-on-scroll");
  requestAnimationFrame(() => {
    heroElements.forEach((el) => {
      el.classList.add("is-revealed");
    });
  });

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          obs.unobserve(entry.target);
        }
      });
    },
    {
      root: null,
      threshold: 0.14,
      rootMargin: "0px 0px -8% 0px",
    }
  );

  allElements.forEach((el) => {
    if (!el.closest("#hero-top")) {
      observer.observe(el);
    }
  });

  // Slow-start-then-zip scroll to top + re-arm below-fold reveals
  const btnBackToTop = document.getElementById("btn-back-to-top");
  btnBackToTop?.addEventListener("click", () => {
    if (window.location.hash) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    scrollToTopSlowThenZip(() => {
      allElements.forEach((el) => {
        if (!el.closest("#hero-top") && el.getBoundingClientRect().top > window.innerHeight) {
          el.classList.remove("is-revealed");
          observer.observe(el);
        }
      });
    });
  });
}

// Start application
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
