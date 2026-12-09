/* Simulation en mémoire de @netlify/blobs, avec etags et écritures conditionnelles (onlyIfNew / onlyIfMatch).
   globalThis.__AVANT_ECRITURE__ permet aux tests d'insérer une écriture concurrente juste avant une écriture. */
const data = globalThis.__BLOBS__ ??= new Map();
const etags = new Map();
let seq = 0;
export function getStore() {
  const write = (k, s) => { data.set(k, s); etags.set(k, String(++seq)); };
  return {
    async get(k, o) { const v = data.get(k); return v === undefined ? null : (o?.type === "json" ? JSON.parse(v) : v); },
    async getWithMetadata(k, o) {
      const v = data.get(k); if (v === undefined) return null;
      return { data: o?.type === "json" ? JSON.parse(v) : v, etag: etags.get(k), metadata: {} };
    },
    async setJSON(k, v, o) {
      const hook = globalThis.__AVANT_ECRITURE__; if (hook) { globalThis.__AVANT_ECRITURE__ = null; await hook(k); }
      if (o?.onlyIfNew && data.has(k)) return { modified: false };
      if (o?.onlyIfMatch && etags.get(k) !== o.onlyIfMatch) return { modified: false };
      write(k, JSON.stringify(v)); return { modified: true, etag: etags.get(k) };
    },
    async list({ prefix = "" } = {}) { return { blobs: [...data.keys()].filter(k => k.startsWith(prefix)).map(key => ({ key, etag: etags.get(key) })) }; },
    async delete(k) { data.delete(k); etags.delete(k); }
  };
}
