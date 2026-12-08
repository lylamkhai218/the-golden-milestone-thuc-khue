import { Icons } from "./icons.ts";
import { loadChecklistState, saveChecklistState } from "../utils/prep-storage.ts";
import { triggerCelebrationConfetti } from "../effects/confetti.ts";

export interface ChecklistItem {
  id: string;
  label: string;
}

const DEFENSE_ITEMS: ChecklistItem[] = [
  { id: "id-docs", label: "Khuê nhớ mang CCCD và giấy tờ dự thi" },
  { id: "slides-usb", label: "Khuê nhớ kiểm tra slide và file dự phòng" },
  { id: "thesis-pen", label: "Khuê nhớ mang bút, sổ tay và bản in luận án" },
  { id: "attire", label: "Khuê nhớ chuẩn bị trang phục chỉnh tề, tự tin" },
  { id: "breakfast", label: "Khuê nhớ ăn sáng đủ chất và mang chai nước" },
  { id: "sleep", label: "Khuê nhớ ngủ sớm đủ giấc, giữ tinh thần thoải mái" },
];

// Target: 08:00 AM on December 9, 2026 (GMT+7 Vietnam Time)
const TARGET_TIMESTAMP_MS = new Date("2026-12-09T08:00:00+07:00").getTime();

export function renderPrepStation(): string {
  const total = DEFENSE_ITEMS.length;

  const itemsHtml = DEFENSE_ITEMS.map(
    (item) => `
      <button
        type="button"
        class="prep-check-item"
        role="checkbox"
        aria-checked="false"
        data-check-id="${item.id}"
      >
        <span class="prep-check-box" aria-hidden="true">
          ${Icons.check}
        </span>
        <span class="prep-check-text">${item.label}</span>
      </button>
    `
  ).join("");

  return `
    <section class="prep-station" id="prep-station" aria-label="Đếm ngược giờ bảo vệ và danh sách chuẩn bị">
      <div class="prep-card paper-card-pinned reveal-on-scroll delay-1">
        <span class="washi-tape" aria-hidden="true"></span>

        <div class="countdown-header">
          <p class="countdown-title">Đếm ngược tới giờ G</p>
          <p class="countdown-target">08:00 AM - 09/12/2026</p>
        </div>

        <div class="countdown-grid" id="countdown-grid" role="timer" aria-live="off" data-ui="timer">
          <div class="countdown-cell">
            <span class="countdown-num" id="cd-days">0</span>
            <span class="countdown-unit">Ngày</span>
          </div>
          <div class="countdown-cell">
            <span class="countdown-num" id="cd-hours">0</span>
            <span class="countdown-unit">Giờ</span>
          </div>
          <div class="countdown-cell">
            <span class="countdown-num" id="cd-mins">0</span>
            <span class="countdown-unit">Phút</span>
          </div>
          <div class="countdown-cell">
            <span class="countdown-num" id="cd-secs">0</span>
            <span class="countdown-unit">Giây</span>
          </div>
        </div>

        <p class="countdown-done-banner" id="countdown-done-banner" hidden>
          Giờ G đã điểm - Chúc Thục Khuê bảo vệ thật rực rỡ!
        </p>

        <div class="prep-checklist-header">
          <h3 class="prep-checklist-title">Checklist trước giờ G</h3>
          <span class="prep-progress-pill" id="prep-progress-pill">0/${total} đã xong</span>
        </div>

        <div class="prep-checklist-list" id="prep-checklist-list">
          ${itemsHtml}
        </div>

        <p class="prep-storage-note" id="prep-storage-note">
          Trạng thái tick được tự lưu trên trình duyệt này.
        </p>
      </div>
    </section>
  `;
}

function formatCountdownPart(val: number, pad = false): string {
  const num = Math.max(0, Math.floor(val));
  return pad ? String(num).padStart(2, "0") : String(num); // taste-skill-ignore
}

export function initPrepStation(): () => void {
  // 1. Live Countdown
  const elDays = document.getElementById("cd-days");
  const elHours = document.getElementById("cd-hours");
  const elMins = document.getElementById("cd-mins");
  const elSecs = document.getElementById("cd-secs");
  const elGrid = document.getElementById("countdown-grid");
  const elDone = document.getElementById("countdown-done-banner");

  function updateCountdown() {
    const diff = TARGET_TIMESTAMP_MS - Date.now();
    if (diff <= 0) {
      if (elDays) elDays.textContent = "0";
      if (elHours) elHours.textContent = "00";
      if (elMins) elMins.textContent = "00";
      if (elSecs) elSecs.textContent = "00";
      if (elGrid) elGrid.setAttribute("hidden", "true");
      if (elDone) elDone.removeAttribute("hidden");
      return;
    }

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    if (elDays) elDays.textContent = formatCountdownPart(days, false);
    if (elHours) elHours.textContent = formatCountdownPart(hours, true);
    if (elMins) elMins.textContent = formatCountdownPart(mins, true);
    if (elSecs) elSecs.textContent = formatCountdownPart(secs, true);
  }

  updateCountdown();
  const timerId = window.setInterval(updateCountdown, 1000);

  // 2. Persistent Interactive Checklist
  const listEl = document.getElementById("prep-checklist-list");
  const pillEl = document.getElementById("prep-progress-pill");
  const noteEl = document.getElementById("prep-storage-note");
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>(".prep-check-item"));
  const total = DEFENSE_ITEMS.length;

  let checkedSet = new Set<string>(loadChecklistState());

  function syncChecklistUI(justCompletedAll: boolean) {
    let count = 0;
    for (const btn of buttons) {
      const id = btn.dataset.checkId || "";
      const isChecked = checkedSet.has(id);
      if (isChecked) count++;
      btn.setAttribute("aria-checked", isChecked ? "true" : "false");
      btn.classList.toggle("is-checked", isChecked);
    }

    if (pillEl) {
      pillEl.textContent =
        count === total ? `${count}/${total} sẵn sàng!` : `${count}/${total} đã xong`;
      pillEl.classList.toggle("is-complete", count === total);
    }

    if (noteEl) {
      noteEl.textContent =
        count === total
          ? "Mọi thứ đã sẵn sàng rồi. Tự tin bước vào phòng bảo vệ nhé Khuê!"
          : "Trạng thái tick được tự lưu trên trình duyệt này.";
    }

    if (justCompletedAll) {
      triggerCelebrationConfetti();
    }
  }

  syncChecklistUI(false);

  const handleListClick = (e: Event) => {
    const target = (e.target as HTMLElement).closest<HTMLButtonElement>(".prep-check-item");
    if (!target) return;

    const id = target.dataset.checkId;
    if (!id) return;

    const prevCount = checkedSet.size;
    if (checkedSet.has(id)) {
      checkedSet.delete(id);
    } else {
      checkedSet.add(id);
    }

    saveChecklistState(Array.from(checkedSet));
    const nowComplete = prevCount < total && checkedSet.size === total;
    syncChecklistUI(nowComplete);
  };

  listEl?.addEventListener("click", handleListClick);

  return () => {
    window.clearInterval(timerId);
    listEl?.removeEventListener("click", handleListClick);
  };
}
