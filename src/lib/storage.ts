/**
 * LPU Campus Connect - Typed LocalStorage Persistence Helper
 * Safely persists client-side state (Auth, UMS Tickets, Duty Leaves, Social, Chat, Indoor Admin)
 * with automatic 'lpu_connect_' key prefixing and SSR/sandbox safety.
 */

const PREFIX = "lpu_connect_";

export const STORAGE_KEYS = {
  AUTH_SESSION: "auth_session",
  RMS_TICKETS: "rms_tickets",
  DUTY_LEAVES: "duty_leaves",
  SOCIAL_POSTS: "social_posts",
  SOCIAL_STORIES: "social_stories",
  FOLLOWED_CLUBS: "followed_clubs",
  CHAT_THREADS: "chat_threads",
  CHAT_ACTIVE_THREAD: "chat_active_thread",
  INDOOR_CUSTOM_GRAPH: "indoor_custom_graph",
  INDOOR_CLOSURES: "indoor_closures",
  LANGUAGE: "language",
  THEME: "theme"
} as const;

function resolveKey(key: string): string {
  return key.startsWith(PREFIX) ? key : `${PREFIX}${key}`;
}

export function getStorageItem<T>(key: string, fallback: T): T {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return fallback;
    }
    const raw = window.localStorage.getItem(resolveKey(key));
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function setStorageItem<T>(key: string, value: T): boolean {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(resolveKey(key), JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStorageItem(key: string): void {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return;
    }
    window.localStorage.removeItem(resolveKey(key));
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export function clearAppStorage(): void {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return;
    }
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(PREFIX)) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Ignore storage errors
  }
}

export const storage = {
  get: getStorageItem,
  set: setStorageItem,
  remove: removeStorageItem,
  clearAll: clearAppStorage,
  keys: STORAGE_KEYS
};

export default storage;
