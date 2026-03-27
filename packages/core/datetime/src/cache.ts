/** 간단한 TTL 기반 인메모리 캐시. Worker isolate 수명 동안 유지. */
export class TtlCache<T> {
  private store = new Map<string, {value: T; expiresAt: number}>();

  constructor(private ttlMs: number) {}

  get(key: string): T | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key: string, value: T): void {
    this.store.set(key, {value, expiresAt: Date.now() + this.ttlMs});
  }
}
