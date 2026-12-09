/* GET / PUT /api/progress : progression de l'abonné, stockée côté serveur.
   Le schéma est validé strictement : seules des clés connues et des valeurs bornées sont acceptées. */
import { verifierSession, store, json, erreur, sameOrigin, readJson } from "../lib/securite.mjs";

const ID = /^[a-z0-9]{1,24}$/;
function nettoyer(p) {
  if (!p || typeof p !== "object" || Array.isArray(p)) return null;
  const out = { done: {}, ex: {}, best: {}, last: null };
  for (const k of ["done", "ex"]) {
    const src = p[k];
    if (src == null) continue;
    if (typeof src !== "object" || Array.isArray(src)) return null;
    const keys = Object.keys(src);
    if (keys.length > 200) return null;
    for (const id of keys) if (ID.test(id) && src[id] === true) out[k][id] = true;
  }
  if (p.best != null) {
    if (typeof p.best !== "object" || Array.isArray(p.best) || Object.keys(p.best).length > 50) return null;
    for (const [id, v] of Object.entries(p.best)) {
      if (ID.test(id) && Number.isInteger(v) && v >= 0 && v <= 100) out.best[id] = v;
    }
  }
  if (typeof p.last === "string" && ID.test(p.last)) out.last = p.last;
  return out;
}

export default async (req) => {
  const s = await verifierSession(req);
  if (s.refus) return s.refus;
  const key = "prog/" + s.key.slice(4);
  if (req.method === "GET") {
    return json((await store().get(key, { type: "json" })) || { done: {}, ex: {}, best: {}, last: null });
  }
  if (!sameOrigin(req)) return erreur("Origine refusée", 403);
  const p = nettoyer(await readJson(req, 16384));
  if (!p) return erreur("Progression invalide", 400);
  await store().setJSON(key, { ...p, maj: new Date().toISOString() });
  return json({ ok: true });
};

export const config = {
  path: "/api/progress",
  method: ["GET", "PUT"],
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ["ip", "domain"] }
};
