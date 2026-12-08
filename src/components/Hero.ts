import { Icons } from "./icons.ts";
import { assetUrl } from "../utils/asset-url.ts";

export function renderHero(): string {
  const gradWebp = assetUrl("assets/khue-graduation.webp");
  const gradJpg = assetUrl("assets/khue-graduation.jpg");

  return `
    <header class="hero-section container" id="hero-top">
      <div class="hero-editorial-layout">
        <p class="hero-hand-tag reveal-on-scroll delay-1">
          Gửi tặng Thục Khuê, từ Hoàng · Khải · Tâm
        </p>

        <h1 class="hero-title reveal-on-scroll delay-1">
          <span class="hero-title-line">Congratulations,</span>
          <span class="hero-title-highlight">
            Thục Khuê!
            <span class="name-swash-wrap">${Icons.nameSwash}</span>
          </span>
        </h1>

        <p class="hero-subtitle reveal-on-scroll delay-2">
          Chúc Thục Khuê thật tự tin, bình tĩnh, bản lĩnh, thống lĩnh <span class="hero-punchline">phòng bảo vệ <span class="hero-subtitle-whisper">luận án Thạc sĩ!</span></span>
        </p>

        <p class="hero-elbow-note reveal-on-scroll delay-3">
          <span class="elbow-arrow-icon">${Icons.elbowArrow}</span>
          <span>Cứ tỏa sáng hết mình nhé, HKT luôn ở đây cổ vũ cho cột mốc đáng tự hào này của Khuê.</span>
        </p>

        <div class="hero-cta-group reveal-on-scroll delay-3">
          <button type="button" class="btn-primary" id="btn-celebrate-hero">
            ${Icons.starCrest} Tung hoa chúc mừng
          </button>
        </div>

        <figure class="hero-portrait-frame paper-card-pinned reveal-on-scroll reveal-scale delay-2">
          <span class="washi-tape" aria-hidden="true"></span>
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
            <span>Thục Khuê - Sẵn sàng tỏa sáng</span>
            <span class="caption-seal">${Icons.laurelWreath}</span>
          </figcaption>
        </figure>
      </div>
    </header>
  `;
}
