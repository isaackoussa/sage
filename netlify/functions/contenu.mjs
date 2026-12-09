/* GET /api/contenu : le contenu complet, uniquement pour un accès valide, filigrané par abonné. Jamais mis en cache. */
import { verifierSession, json } from "../lib/securite.mjs";
import SAGE from "../lib/contenu.mjs";
import { filigraner } from "../lib/filigrane.mjs";

export default async (req) => {
  const s = await verifierSession(req);
  if (s.refus) return s.refus;
  // Contenu marqué de l'identifiant de l'abonné (filigrane invisible) pour tracer une fuite.
  return new Response(JSON.stringify(filigraner(SAGE, s.key.slice(4, 16))), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'; frame-ancestors 'none'"
    }
  });
};

export const config = {
  path: "/api/contenu",
  method: "GET",
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ["ip", "domain"] }
};
