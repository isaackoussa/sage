/* POST /api/unlock { code } : échange un code d'accès contre un cookie de session.
   Limité par IP (règle Netlify + blocage applicatif) ; réponse identique et ralentie en cas d'échec. */
import { randomUUID } from "node:crypto";
import { secrets, store, erreur, json, sameOrigin, readJson, normCode, validCodeShape, codeKey, actif,
  signToken, setCookie, publicInfo, pause, SESSION_MAX_MS, DEVICE_IDLE_MS, ajoutsRecents, maxAjouts, ipBloquee, noterEchec, ipClient, majAbo, ABANDON, migrerSiAncien } from "../lib/securite.mjs";

export default async (req, context) => {
  if (!sameOrigin(req)) return erreur("Origine refusée", 403);
  const sec = secrets();
  if (!sec) return erreur("Service indisponible", 503);
  const ip = ipClient(req, context);
  // Une IP bloquée ne peut plus essayer de codes faux, mais un code VALIDE passe toujours : des abonnés qui
  // partagent une IP (opérateur mobile, cybercafé, salle de cours) ne sont pas privés d'accès par un tiers.
  const bloquee = await ipBloquee(ip, sec.pepper);
  const body = await readJson(req, 512);
  const code = normCode(body?.code);
  const echec = async () => {
    await noterEchec(ip, sec.pepper);
    await pause(400 + Math.random() * 300);
    return bloquee ? erreur("Trop d'essais depuis ce réseau. Vérifiez votre code ou réessayez dans 15 minutes.", 429, { "retry-after": "900" })
                   : erreur("Code invalide ou expiré", 401);
  };
  if (!validCodeShape(code)) return echec();

  let key = codeKey(code, sec.pepper);
  let rec0 = await store().get(key, { type: "json" });
  if (!rec0) { const k2 = await migrerSiAncien(code, sec); if (k2) { key = k2; rec0 = await store().get(key, { type: "json" }); } }
  if (!actif(rec0)) return echec();

  const d = randomUUID();
  let now, plein = false, rotation = false;
  const { rec: maj, res } = await majAbo(key, r => {
    now = Date.now();
    if (!actif(r)) return ABANDON;
    r.appareils = (r.appareils || []).filter(a => now - Date.parse(a.vu) < DEVICE_IDLE_MS);
    if (r.appareils.length >= r.maxAppareils) { plein = true; return ABANDON; }
    r.ajouts = ajoutsRecents(r, now);
    if (r.ajouts.length >= maxAjouts(r)) { rotation = true; return ABANDON; }
    r.ajouts.push(now);
    const iso = new Date(now).toISOString();
    r.appareils.push({ id: d, ajoute: iso, vu: iso });
    r.dernierAcces = iso;
  });
  if (plein) return erreur(`Ce code est déjà utilisé sur ${maj.maxAppareils} appareil(s). Déconnectez-en un ou contactez l'administrateur.`, 409);
  if (rotation) return erreur("Ce code a été activé sur trop de nouveaux appareils ce mois-ci. Contactez l'administrateur pour le réinitialiser.", 409);
  if (res === ABANDON) return echec();
  const rec2 = maj;

  const exp = Math.min(Date.parse(rec2.expireLe), now + SESSION_MAX_MS);
  const tok = signToken({ k: key, d, v: rec2.v, exp }, sec.session);
  return json({ ok: true, ...publicInfo(rec2) }, 200, { "set-cookie": setCookie(tok, exp) });
};

export const config = {
  path: "/api/unlock",
  method: "POST",
  rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ["ip", "domain"] }
};
