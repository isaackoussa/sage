/* POST /api/logout : retire cet appareil de l'abonnement et efface le cookie. */
import { verifierSession, majAbo, json, erreur, sameOrigin, clearCookie } from "../lib/securite.mjs";

export default async (req) => {
  if (!sameOrigin(req)) return erreur("Origine refusée", 403);
  const s = await verifierSession(req);
  if (!s.refus) {
    await majAbo(s.key, r => { r.appareils = (r.appareils || []).filter(a => a.id !== s.t.d); });
  }
  return json({ ok: true }, 200, { "set-cookie": clearCookie });
};

export const config = {
  path: "/api/logout",
  method: "POST",
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ["ip", "domain"] }
};
