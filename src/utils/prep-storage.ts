const STORAGE_KEY = "khue_prep_checklist_v1";
const COOKIE_KEY = "khue_prep_v1";

/**
 * Persists checklist state across tab closes / reloads using localStorage
 * with a 30-day SameSite=Lax cookie fallback for restricted mobile WebViews.
 */
export function loadChecklistState(): string[] {
  // 1. Try localStorage first
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is string => typeof item === "string");
      }
    }
  } catch {
    // Ignore storage access errors (e.g., Private mode)
  }

  // 2. Fallback to cookie if localStorage was empty or blocked
  try {
    const match = document.cookie
      .split("; ")
      .find((row) => row.startsWith(`${COOKIE_KEY}=`));
    if (match) {
      const decoded = decodeURIComponent(match.split("=")[1] || "");
      const parsed = JSON.parse(decoded);
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is string => typeof item === "string");
      }
    }
  } catch {
    // Ignore malformed cookies
  }

  return [];
}

export function saveChecklistState(checkedIds: string[]): void {
  const payload = JSON.stringify(checkedIds);

  try {
    window.localStorage.setItem(STORAGE_KEY, payload);
  } catch {
    // Ignore storage quota / privacy errors
  }

  try {
    const maxAge = 60 * 60 * 24 * 30; // 30 days
    document.cookie = `${COOKIE_KEY}=${encodeURIComponent(payload)}; path=/; max-age=${maxAge}; SameSite=Lax`;
  } catch {
    // Ignore cookie errors
  }
}
