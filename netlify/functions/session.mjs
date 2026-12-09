/* GET /api/session : état de l'accès de ce navigateur. */
import { verifierSession, json, publicInfo, clearCookie } from "../lib/securite.mjs";

export default async (req) => {
  const s = await verifierSession(req);
  if (s.refus) return s.refus.status === 401 ? json({ actif: false }, 200, { "set-cookie": clearCookie }) : s.refus;
  return json(publicInfo(s.rec));
};

export const config = {
  path: "/api/session",
  method: "GET",
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ["ip", "domain"] }
};
