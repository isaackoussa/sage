/* POST /api/admin : gestion des accès, réservée au porteur de ADMIN_TOKEN (Authorization: Bearer …).
   Actions : creer, lister, revoquer, prolonger, reinitialiser (déconnecte tous les appareils),
   journal (200 dernières actions), identifier (retrouve l'abonné d'origine d'un texte copié grâce au filigrane).
   Le code en clair n'est renvoyé qu'une fois, à la création ; seul son HMAC est stocké. */
import { lire } from "../lib/filigrane.mjs";
import { secrets, store, json, erreur, readJson, secretEqual, newCode, codeKey, publicInfo, infoAdmin, pause, majAbo, ABANDON,
  jetonAdminRobuste, ipBloquee, noterEchec, ipClient, groupeIp, hmac } from "../lib/securite.mjs";
import { randomBytes } from "node:crypto";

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

/* Journal des actions d'administration (et des tentatives refusées) : qui, quoi, quand. Jamais de code en clair. */
async function journal(st, entree, ip, sec) {
  const k = "journal/" + new Date().toISOString() + "-" + randomBytes(4).toString("hex");
  await st.setJSON(k, { ...entree, reseau: hmac(sec.pepper, "ip:" + groupeIp(ip)).toString("hex").slice(0, 8), le: new Date().toISOString() });
}

/* Les refus sont comptés par jour dans une seule entrée (un attaquant ne peut pas remplir le stockage). */
async function compterRefus(st) {
  const k = "refus/" + new Date().toISOString().slice(0, 10);
  for (let i = 0; i < 5; i++) {
    const cur = await st.getWithMetadata(k, { type: "json" });
    const { modified } = cur
      ? await st.setJSON(k, { n: (cur.data?.n || 0) + 1 }, { onlyIfMatch: cur.etag })
      : await st.setJSON(k, { n: 1 }, { onlyIfNew: true });
    if (modified) return;
  }
}

export default async (req, context) => {
  const sec = secrets();
  if (!sec || !jetonAdminRobuste(sec.admin)) return erreur("Administration désactivée : ADMIN_TOKEN absent ou trop faible (40 caractères variés minimum)", 503);
  const ip = ipClient(req, context);
  // Blocage du réseau de l'attaquant après 5 jetons faux en 15 minutes (le vrai jeton reste refusé pendant ce temps
  // pour ce réseau seulement : l'administrateur légitime, depuis un autre réseau, n'est pas gêné).
  if (await ipBloquee(ip, sec.pepper, "adm/", 5)) return erreur("Trop de tentatives. Réessayez dans 15 minutes.", 429, { "retry-after": "900" });
  const auth = req.headers.get("authorization") || "";
  const given = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!secretEqual(given, sec.admin, sec.session)) {
    await noterEchec(ip, sec.pepper, "adm/", 5);
    await compterRefus(store());
    await pause(500);
    return erreur("Non autorisé", 401);
  }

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
        if (modified) { await journal(st, { action: "creer", id: key.slice(4, 16), nom: rec.nom, jours }, ip, sec); return json({ code, acces: resume(key, rec) }, 201); }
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
      await journal(st, { action: body.action, id: body.id, nom: r.nom, ...(body.action === "prolonger" ? { jours } : {}) }, ip, sec);
      return json({ acces: resume(f.key, r) });
    }
    case "identifier": {
      // Retrouve l'abonné à l'origine d'un texte copié, grâce au filigrane invisible.
      if (typeof body.texte !== "string") return erreur("Texte manquant", 400);
      const ids = lire(body.texte).slice(0, 10);
      const trouves = [];
      let tous = null;
      for (const id of ids) {
        let f = await trouver(st, id);
        if (!f) { // identifiant d'avant une rotation de CODE_PEPPER ?
          tous ??= await Promise.all((await st.list({ prefix: "abo/" })).blobs.map(async b => ({ key: b.key, rec: await st.get(b.key, { type: "json" }) })));
          f = tous.find(x => x.rec?.anciensIds?.includes(id)) || null;
        }
        trouves.push(f ? resume(f.key, f.rec) : { id, nom: "(accès supprimé ou inconnu)" });
      }
      await journal(st, { action: "identifier", ids }, ip, sec);
      return json({ marques: ids.length, acces: trouves });
    }
    case "journal": {
      const { blobs } = await st.list({ prefix: "journal/" });
      const derniers = blobs.map(b => b.key).sort().reverse().slice(0, 200);
      const { blobs: rb } = await st.list({ prefix: "refus/" });
      const refus = (await Promise.all(rb.map(b => b.key).sort().reverse().slice(0, 30).map(async k => ({ jour: k.slice(6), n: (await st.get(k, { type: "json" }))?.n || 0 }))));
      return json({ journal: (await Promise.all(derniers.map(k => st.get(k, { type: "json" })))).filter(Boolean), refus });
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
