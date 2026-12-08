import { Icons } from "./icons.ts";
import { assetUrl } from "../utils/asset-url.ts";
import { renderPrepStation } from "./PrepStation.ts";

export function renderFooter(): string {
  const commWebp = assetUrl("assets/khue-commemorative.webp");
  const commJpg = assetUrl("assets/khue-commemorative.jpg");

  return `
    <section class="section container" id="keepsake-banner">
      <div class="commemorative-box paper-card-pinned reveal-on-scroll reveal-scale delay-1">
        <span class="washi-tape washi-tape-alt" aria-hidden="true"></span>
        <div class="commemorative-header">
          <h2 class="section-title" style="margin-bottom: var(--space-2xs);">
            Dấu Ấn Kỷ Niệm
          </h2>
          <p class="commemorative-sub">
            Thành tựu này là của Khuê. Niềm tự hào này là của chúng mình.
          </p>
        </div>

        <figure class="commemorative-figure">
          <picture>
            <source srcset="${commWebp}" type="image/webp" />
            <img
              src="${commJpg}"
              alt="Ấn phẩm chúc mừng Thục Khuê bảo vệ luận án Thạc sĩ thành công từ HKT"
              width="1200"
              height="802"
              loading="lazy"
              decoding="async"
              class="commemorative-img"
            />
          </picture>
        </figure>
      </div>
    </section>

    <footer class="site-footer container reveal-on-scroll">
      <div class="footer-seal">
        ${Icons.graduationCap}
      </div>
      <p class="footer-quote">
        “The achievement is yours. The pride is ours.<span class="quote-close-accent">”</span>
      </p>

      <div class="hkt-stamps" aria-label="Dấu ấn HKT - Hoàng, Khải, Tâm">
        <span class="hkt-stamp">H</span>
        <span class="hkt-stamp">K</span>
        <span class="hkt-stamp">T</span>
      </div>

      <p class="footer-sub">
        For Thục Khuê · From HKT (Hoàng - Khải - Tâm)
      </p>

      ${renderPrepStation()}

      <div class="footer-tools">
        <button type="button" class="btn-back-to-top" id="btn-back-to-top">
          ${Icons.arrowUp} Quay về đầu trang
        </button>
        <button type="button" class="btn-footer-link" id="btn-footer-copy">
          ${Icons.copy} Sao chép liên kết
        </button>
        <button type="button" class="btn-footer-link" id="btn-footer-external">
          ${Icons.compass} Mở trình duyệt ngoài
        </button>
      </div>

      <p class="footer-copyright">
        © Copyright Thục Khuê, HKT. All rights reserved.
      </p>
    </footer>
  `;
}
