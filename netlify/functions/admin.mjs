/* POST /api/admin : gestion des accès, réservée au porteur de ADMIN_TOKEN (Authorization: Bearer …).
   Actions : creer, lister, revoquer, prolonger, reinitialiser (déconnecte tous les appareils),
   identifier (retrouve l'abonné d'origine d'un texte copié grâce au filigrane).
   Le code en clair n'est renvoyé qu'une fois, à la création ; seul son HMAC est stocké. */
import { lire } from "../lib/filigrane.mjs";
import { secrets, store, json, erreur, readJson, secretEqual, newCode, codeKey, publicInfo, infoAdmin, pause, majAbo, ABANDON } from "../lib/securite.mjs";

const DAY = 864e5;
const cleanText = (v, max) => String(v ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, max);
const intIn = (v, min, max, def) => (Number.isInteger(v) && v >= min && v <= max ? v : def);

async function trouver(st, id) {
  if (typeof id !== "string" || !/^[0-9a-f]{12}$/.test(id)) return null;
  const { blobs } = await st.list({ prefix: "abo/" + id });
  if (blobs.length !== 1) return null;
  const rec = await st.get(blobs[0].key, { type: "json" });
  return rec ? { key: blobs[0].key, rec } : null;
}
const resume = (key, r) => ({ id: key.slice(4, 16), nom: r.nom, creeLe: r.creeLe, source: r.source, statut: r.statut, dernierAcces: r.dernierAcces || null, ...publicInfo(r), ...infoAdmin(r) });

export default async (req) => {
  const sec = secrets();
  if (!sec || sec.admin.length < 32) return erreur("Administration désactivée : ADMIN_TOKEN absent ou trop court", 503);
  const auth = req.headers.get("authorization") || "";
  const given = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!secretEqual(given, sec.admin, sec.session)) { await pause(500); return erreur("Non autorisé", 401); }

  const body = await readJson(req, 300000);
  if (!body || typeof body.action !== "string") return erreur("Requête invalide", 400);
  const st = store();
  const now = Date.now();

  switch (body.action) {
    case "creer": {
      const jours = intIn(body.jours, 1, 1100, 365);
      const rec = {
        nom: cleanText(body.nom, 80) || "Sans nom",
        plan: cleanText(body.plan, 40) || "standard",
        source: "admin",
        statut: "actif",
        creeLe: new Date(now).toISOString(),
        expireLe: new Date(now + jours * DAY).toISOString(),
        maxAppareils: intIn(body.maxAppareils, 1, 5, 2),
        v: 1,
        appareils: []
      };
      for (let essai = 0; essai < 3; essai++) {
        const code = newCode(), key = codeKey(code, sec.pepper);
        const { modified } = await st.setJSON(key, rec, { onlyIfNew: true });
        if (modified) return json({ code, acces: resume(key, rec) }, 201);
      }
      return erreur("Création impossible, réessayez", 500);
    }
    case "lister": {
      const { blobs } = await st.list({ prefix: "abo/" });
      const recs = await Promise.all(blobs.map(async b => [b.key, await st.get(b.key, { type: "json" })]));
      return json({ acces: recs.filter(([, r]) => r).map(([k, r]) => resume(k, r)).sort((a, b) => b.creeLe.localeCompare(a.creeLe)) });
    }
    case "revoquer":
    case "prolonger":
    case "reinitialiser": {
      const f = await trouver(st, body.id);
      if (!f) return erreur("Accès introuvable", 404);
      const jours = intIn(body.jours, 1, 1100, 0);
      if (body.action === "prolonger" && !jours) return erreur("Nombre de jours invalide", 400);
      const { rec: r, res } = await majAbo(f.key, r => {
        if (body.action === "revoquer") { r.statut = "revoque"; r.v += 1; r.appareils = []; }
        if (body.action === "reinitialiser") { r.v += 1; r.appareils = []; r.ajouts = []; }
        if (body.action === "prolonger") {
          r.expireLe = new Date(Math.max(now, Date.parse(r.expireLe)) + jours * DAY).toISOString();
          if (r.statut !== "revoque") r.statut = "actif";
        }
      });
      if (res === ABANDON) return erreur("Accès introuvable", 404);
      return json({ acces: resume(f.key, r) });
    }
    case "identifier": {
      // Retrouve l'abonné à l'origine d'un texte copié, grâce au filigrane invisible.
      if (typeof body.texte !== "string") return erreur("Texte manquant", 400);
      const ids = lire(body.texte).slice(0, 10);
      const trouves = [];
      for (const id of ids) { const f = await trouver(st, id); trouves.push(f ? resume(f.key, f.rec) : { id, nom: "(accès supprimé ou inconnu)" }); }
      return json({ marques: ids.length, acces: trouves });
    }
    default:
      return erreur("Action inconnue", 400);
  }
};

export const config = {
  path: "/api/admin",
  method: "POST",
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] }
};
