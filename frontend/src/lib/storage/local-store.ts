/**
 * Tiny localStorage-backed store compatible with React's useSyncExternalStore.
 * The server snapshot is always the default value, so hydration is stable;
 * the persisted value appears right after mount.
 */
export interface LocalStore<T> {
  get(): T;
  getServer(): T;
  set(next: T | ((prev: T) => T)): void;
  subscribe(listener: () => void): () => void;
}

export function createLocalStore<T>(key: string, fallback: T, revive: (raw: unknown) => T): LocalStore<T> {
  let cache: T | undefined;
  const listeners = new Set<() => void>();

  const read = (): T => {
    if (typeof window === "undefined") return fallback;
    try {
      const raw = window.localStorage.getItem(key);
      return raw == null ? fallback : revive(JSON.parse(raw));
    } catch {
      return fallback;
    }
  };

  const emit = () => listeners.forEach((l) => l());

  if (typeof window !== "undefined") {
    window.addEventListener("storage", (e) => {
      if (e.key === key) {
        cache = undefined;
        emit();
      }
    });
  }

  return {
    get() {
      if (cache === undefined) cache = read();
      return cache;
    },
    getServer: () => fallback,
    set(next) {
      const value = typeof next === "function" ? (next as (p: T) => T)(this.get()) : next;
      cache = value;
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch {
        /* storage full or disabled — keep in-memory value */
      }
      emit();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
