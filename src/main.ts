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
import { initPrepStation } from "./components/PrepStation.ts";
import { Icons } from "./components/icons.ts";
import { initParticles } from "./effects/particles.ts";
import { triggerCelebrationConfetti } from "./effects/confetti.ts";
import { copyLinkToClipboard, getCleanPageUrl, tryOpenExternalBrowser } from "./utils/external-browser.ts";
import { prefersReducedMotion } from "./utils/motion-preference.ts";

let activeScrollTopRaf = 0;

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
 * Ultra-smooth back-to-top scroll curve (zero stutter):
 * Uses a single continuous easeInQuart curve (t^3.6) with zero CSS smooth-scroll conflict:
 * starts gliding gently up, then accelerates smoothly and zips to y = 0.
 */
function scrollToTopSlowThenZip(onComplete?: () => void): void {
  if (activeScrollTopRaf) {
    cancelAnimationFrame(activeScrollTopRaf);
    activeScrollTopRaf = 0;
  }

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

  const duration = 1050;
  let startTime = 0;

  const cancelOnUserInput = () => {
    if (activeScrollTopRaf) {
      cancelAnimationFrame(activeScrollTopRaf);
      activeScrollTopRaf = 0;
    }
    detachCancel();
  };

  function detachCancel() {
    window.removeEventListener("wheel", cancelOnUserInput);
    window.removeEventListener("touchstart", cancelOnUserInput);
  }

  window.addEventListener("wheel", cancelOnUserInput, { passive: true });
  window.addEventListener("touchstart", cancelOnUserInput, { passive: true });

  function step(now: number) {
    if (!startTime) startTime = now;
    const elapsed = now - startTime;
    const t = Math.min(1, elapsed / duration);

    // Continuous C-infinity curve: slow gentle start -> rapid zip to top
    const eased = Math.pow(t, 3.6);
    const nextY = startY * (1 - eased);
    window.scrollTo(0, nextY);

    if (t < 1) {
      activeScrollTopRaf = requestAnimationFrame(step);
    } else {
      activeScrollTopRaf = 0;
      detachCancel();
      window.scrollTo(0, 0);
      onComplete?.();
    }
  }

  activeScrollTopRaf = requestAnimationFrame(step);
}

function initApp() {
  forceStartAtTop();

  const app = document.getElementById("app");
  if (!app) return;

  // Mount Application Shell (with longpc.dev-inspired notebook double margin line)
  app.innerHTML = `
    <div class="scroll-progress-track" aria-hidden="true">
      <div class="scroll-progress-bar" id="scroll-progress-bar"></div>
    </div>
    <div class="notebook-margin" data-ui="notebook-margin" aria-hidden="true">
      <svg width="8" height="100%" preserveAspectRatio="none" aria-hidden="true">
        <line x1="1" y1="0" x2="1" y2="100%" stroke="currentColor" stroke-width="1.5" />
        <line x1="6.5" y1="0" x2="6.5" y2="100%" stroke="currentColor" stroke-width="1.5" />
      </svg>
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
            <span class="nav-active-label">For Thục Khuê</span>
            <span class="nav-underline-svg">${Icons.navUnderline}</span>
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

  // Initialize Lightweight Parallax Golden Sparkles
  initParticles("particles-canvas");

  // Initialize Scroll Progress Indicator
  initScrollProgress();

  // Initialize Confetti Moment Triggers (60fps independent multi-color stacking bursts)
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

  // Initialize Live Countdown & Persistent Checklist
  initPrepStation();

  // Initialize Scroll Reveals + Smooth Slow-then-Zip Back to Top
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
    const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
    bar!.style.transform = `scaleX(${progress.toFixed(4)})`;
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
      rootMargin: "0px 0px -6% 0px",
    }
  );

  allElements.forEach((el) => {
    if (!el.closest("#hero-top")) {
      observer.observe(el);
    }
  });

  // Smooth slow-start-then-zip scroll to top + re-arm below-fold reveals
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
