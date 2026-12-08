import { Icons } from "./icons.ts";
import { assetUrl } from "../utils/asset-url.ts";

export function renderMessageCard(): string {
  const cardWebp = assetUrl("assets/celebration-card.webp");
  const cardPng = assetUrl("assets/celebration-card.png");

  return `
    <section class="section container" id="message-card">
      <div class="message-card-only">
        <figure class="keepsake-static-frame paper-card-pinned reveal-on-scroll delay-1" id="interactive-card">
          <span class="washi-tape" aria-hidden="true"></span>
          <picture>
            <source srcset="${cardWebp}" type="image/webp" />
            <img
              src="${cardPng}"
              alt="Thiệp chúc mừng tân Thạc sĩ Thục Khuê từ HKT"
              width="1671"
              height="941"
              loading="lazy"
              decoding="async"
              class="keepsake-postcard-img"
            />
          </picture>
        </figure>

        <div class="message-actions reveal-on-scroll delay-2">
          <button type="button" class="btn-primary" id="btn-celebrate-card">
            ${Icons.starCrest} Pháo hoa chúc mừng
          </button>
          <a
            href="${cardPng}"
            download="Thiep-Chuc-Mung-Thuc-Khue-HKT.png"
            class="btn-secondary"
          >
            ${Icons.download} Lưu thiệp
          </a>
        </div>
      </div>
    </section>
  `;
}
