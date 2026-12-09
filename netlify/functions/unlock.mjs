/* POST /api/unlock { code } : échange un code d'accès contre un cookie de session.
   Limité à 5 essais par minute et par IP (règle Netlify) ; réponse identique et ralentie en cas d'échec. */
import { randomUUID } from "node:crypto";
import { secrets, store, erreur, json, sameOrigin, readJson, normCode, validCodeShape, codeKey, actif,
  signToken, setCookie, publicInfo, pause, SESSION_MAX_MS, DEVICE_IDLE_MS, ipBloquee, noterEchec } from "../lib/securite.mjs";

export default async (req, context) => {
  if (!sameOrigin(req)) return erreur("Origine refusée", 403);
  const sec = secrets();
  if (!sec) return erreur("Service indisponible", 503);
  const ip = context?.ip;
  if (await ipBloquee(ip, sec.pepper)) return erreur("Trop d'essais. Réessayez dans 15 minutes.", 429, { "retry-after": "900" });
  const body = await readJson(req, 512);
  const code = normCode(body?.code);
  const echec = async () => { await noterEchec(ip, sec.pepper); await pause(400 + Math.random() * 300); return erreur("Code invalide ou expiré", 401); };
  if (!validCodeShape(code)) return echec();

  const key = codeKey(code, sec.pepper);
  const st = store();
  const rec = await st.get(key, { type: "json" });
  if (!actif(rec)) return echec();

  const now = Date.now();
  rec.appareils = (rec.appareils || []).filter(a => now - Date.parse(a.vu) < DEVICE_IDLE_MS);
  if (rec.appareils.length >= rec.maxAppareils) {
    return erreur(`Ce code est déjà utilisé sur ${rec.maxAppareils} appareil(s). Déconnectez-en un ou contactez l'administrateur.`, 409);
  }
  const d = randomUUID(), iso = new Date(now).toISOString();
  rec.appareils.push({ id: d, ajoute: iso, vu: iso });
  rec.dernierAcces = iso;
  await st.setJSON(key, rec);

  const exp = Math.min(Date.parse(rec.expireLe), now + SESSION_MAX_MS);
  const tok = signToken({ k: key, d, v: rec.v, exp }, sec.session);
  return json({ ok: true, ...publicInfo(rec) }, 200, { "set-cookie": setCookie(tok, exp) });
};

export const config = {
  path: "/api/unlock",
  method: "POST",
  rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ["ip", "domain"] }
};
