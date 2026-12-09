const data = globalThis.__BLOBS__ ??= new Map();
export function getStore() {
  return {
    async get(k, o) { const v = data.get(k); return v === undefined ? null : (o?.type === "json" ? JSON.parse(v) : v); },
    async setJSON(k, v, o) { if (o?.onlyIfNew && data.has(k)) return { modified: false }; data.set(k, JSON.stringify(v)); return { modified: true }; },
    async list({ prefix = "" } = {}) { return { blobs: [...data.keys()].filter(k => k.startsWith(prefix)).map(key => ({ key })) }; },
    async delete(k) { data.delete(k); }
  };
}
