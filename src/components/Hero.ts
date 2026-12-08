import { Icons } from "./icons.ts";
import { assetUrl } from "../utils/asset-url.ts";

export function renderHero(): string {
  const gradWebp = assetUrl("assets/khue-graduation.webp");
  const gradJpg = assetUrl("assets/khue-graduation.jpg");

  return `
    <header class="hero-section container" id="hero-top">
      <div class="hero-gallery-layout">
        <div class="hero-crest reveal-on-scroll delay-1">
          ${Icons.graduationCap}
        </div>

        <h1 class="hero-title reveal-on-scroll delay-1">
          Congratulations,
          <span class="hero-title-highlight">Thục Khuê!</span>
        </h1>

        <p class="hero-subtitle reveal-on-scroll delay-2">
          Chúc mừng tân Thạc sĩ Thục Khuê bảo vệ luận án thành công.
        </p>

        <div class="hero-cta-group reveal-on-scroll delay-3">
          <button type="button" class="btn-primary" id="cta-scroll-message">
            Mở thiệp mừng ${Icons.arrowDown}
          </button>
          <button type="button" class="btn-secondary" id="btn-celebrate-hero">
            ${Icons.starCrest} Tung hoa
          </button>
        </div>

        <figure class="hero-portrait-frame reveal-on-scroll reveal-scale delay-2" data-tilt-scroll="true">
          <div class="hero-portrait-media">
            <picture>
              <source srcset="${gradWebp}" type="image/webp" />
              <img
                src="${gradJpg}"
                alt="Thục Khuê rạng rỡ trong lễ phục tốt nghiệp"
                width="1080"
                height="731"
                fetchpriority="high"
                decoding="async"
                class="hero-portrait-img"
              />
            </picture>
          </div>
          <figcaption class="hero-portrait-caption">
            <span>Thục Khuê - Rạng rỡ ngày bảo vệ</span>
            <span class="caption-seal">${Icons.laurelWreath}</span>
          </figcaption>
        </figure>
      </div>
    </header>
  `;
}
