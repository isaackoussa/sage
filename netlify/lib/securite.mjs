/* Sécurité commune aux fonctions de l'Académie Sage 100.
   - Les codes d'accès ne sont jamais stockés en clair : la clé du blob est HMAC-SHA256(CODE_PEPPER, code).
   - La session est un jeton signé HMAC-SHA256(SESSION_SECRET) dans un cookie __Host-, HttpOnly, Secure, SameSite=Strict.
   - Chaque requête revérifie l'abonnement (statut, échéance, version de jeton, appareil) : une révocation est immédiate.
   - Sans secrets configurés (32 caractères minimum), tout est refusé : le service échoue fermé. */
import { getStore } from "@netlify/blobs";
import { createHmac, timingSafeEqual, randomBytes } from "node:crypto";

export const COOKIE = "__Host-sage_sid";
const DAY = 864e5;
export const SESSION_MAX_MS = 30 * DAY;
export const DEVICE_IDLE_MS = 60 * DAY;
/* Anti-partage : un code ne peut ajouter qu'un nombre limité de NOUVEAUX appareils par période glissante,
   même si des appareils se déconnectent entre-temps (rotation A → B → C…). */
export const AJOUTS_FENETRE_MS = 30 * DAY;
export const maxAjouts = r => (r.maxAppareils || 1) + 2;
export const ajoutsRecents = (r, now = Date.now()) => (r.ajouts || []).filter(t => now - t < AJOUTS_FENETRE_MS);

const env = k => (globalThis.Netlify?.env?.get(k) ?? process.env[k] ?? "");
/* Un jeton d'administration doit être long ET varié (une phrase banale ou "aaaa…" est refusée).
   Générer par exemple avec : openssl rand -base64 36 */
export const jetonAdminRobuste = t => typeof t === "string" && t.length >= 40 && new Set(t).size >= 16;
export function secrets() {
  const session = env("SESSION_SECRET"), pepper = env("CODE_PEPPER");
  if (session.length < 32 || pepper.length < 32) return null;
  // Rotation : l'ancien poivre (CODE_PEPPER_ANCIEN) reste accepté ; chaque fiche est migrée vers le nouveau
  // à la première utilisation de son code. Les codes vendus restent donc valables après un changement.
  const ancien = env("CODE_PEPPER_ANCIEN");
  return { session, pepper, ancien: ancien.length >= 32 && ancien !== pepper ? ancien : null, admin: env("ADMIN_TOKEN") };
}
export const store = () => getStore({ name: "academie-abonnes", consistency: "strong" });

const BASE_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "no-referrer",
  "content-security-policy": "default-src 'none'; frame-ancestors 'none'"
};
export function json(data, status = 200, extra = {}) {
  const headers = new Headers(BASE_HEADERS);
  for (const [k, v] of Object.entries(extra)) headers.append(k, v);
  return new Response(JSON.stringify(data), { status, headers });
}
export const erreur = (msg, status, extra) => json({ erreur: msg }, status, extra);

export const hmac = (key, data) => createHmac("sha256", key).update(data).digest();
export function safeEqual(a, b) {
  const A = Buffer.from(String(a)), B = Buffer.from(String(b));
  return A.length === B.length && timingSafeEqual(A, B);
}
/* Comparaison à temps constant sans révéler la longueur du secret. */
export const secretEqual = (given, expected, key) => timingSafeEqual(hmac(key, String(given)), hmac(key, String(expected)));

/* Codes d'accès : SAGE-XXXX-XXXX-XXXX-XXXX, 16 caractères d'un alphabet de 32 = 80 bits d'entropie. */
const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function newCode() {
  const b = randomBytes(16);
  let s = "";
  for (let i = 0; i < 16; i++) s += ALPHA[b[i] & 31];
  return "SAGE-" + s.match(/.{4}/g).join("-");
}
export function normCode(c) {
  let s = String(c ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (s.length === 20 && s.startsWith("SAGE")) s = s.slice(4);
  return s;
}
export const validCodeShape = s => /^[A-HJ-NP-Z2-9]{16}$/.test(s);
export const codeKey = (code, pepper) => "abo/" + hmac(pepper, normCode(code)).toString("hex");

/* Jeton de session signé. */
const b64u = s => Buffer.from(s).toString("base64url");
export function signToken(payload, secret) {
  const p = b64u(JSON.stringify(payload));
  return p + "." + hmac(secret, "v1." + p).toString("base64url");
}
export function readToken(tok, secret) {
  if (typeof tok !== "string" || tok.length > 700) return null;
  const parts = tok.split(".");
  if (parts.length !== 2) return null;
  const expected = hmac(secret, "v1." + parts[0]).toString("base64url");
  if (!safeEqual(parts[1], expected)) return null;
  try {
    const o = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
    if (typeof o.exp !== "number" || o.exp < Date.now()) return null;
    if (typeof o.k !== "string" || !/^abo\/[0-9a-f]{64}$/.test(o.k) || typeof o.d !== "string") return null;
    return o;
  } catch { return null; }
}

export function getCookie(req, name) {
  const raw = req.headers.get("cookie") || "";
  for (const part of raw.split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return null;
}
export const setCookie = (value, expMs) =>
  `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${Math.max(0, Math.floor((expMs - Date.now()) / 1000))}`;
export const clearCookie = `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;

/* Protection CSRF : en plus de SameSite=Strict, toute écriture exige l'en-tête Origin du site et du JSON. */
export function sameOrigin(req) {
  const o = req.headers.get("origin");
  if (!o) return false;
  try { return o === new URL(req.url).origin; } catch { return false; }
}
export async function readJson(req, maxBytes) {
  const ct = req.headers.get("content-type") || "";
  if (!ct.toLowerCase().startsWith("application/json")) return null;
  const len = Number(req.headers.get("content-length") || 0);
  if (len > maxBytes) return null;
  const text = await req.text();
  if (text.length > maxBytes) return null;
  try { return JSON.parse(text); } catch { return null; }
}

export const actif = r => !!r && r.statut === "actif" && Date.parse(r.expireLe) > Date.now();
export function publicInfo(r) {
  return { actif: actif(r), plan: r.plan, expireLe: r.expireLe, appareils: (r.appareils || []).length, maxAppareils: r.maxAppareils };
}
export function infoAdmin(r) {
  const n = ajoutsRecents(r).length;
  return { ajouts30j: n, maxAjouts30j: maxAjouts(r), suspect: n >= maxAjouts(r) };
}
export const pause = ms => new Promise(res => setTimeout(res, ms));

/* Anti-force brute applicatif (en plus de la règle Netlify, qui n'est pas appliquée sur toutes les formules) :
   au-delà de MAX_ECHECS échecs dans la fenêtre, l'IP est bloquée jusqu'à expiration de la fenêtre.
   L'IP n'est jamais stockée en clair (HMAC). Compteur approximatif sous forte concurrence : c'est une
   défense en profondeur, la vraie barrière étant l'espace de 2^80 codes. */
export const MAX_ECHECS = 20, FENETRE_MS = 15 * 60 * 1000;
/* Une IPv6 est regroupée par /64 (le bloc d'un seul abonné ou d'une seule machine) : sinon un attaquant
   disposerait de milliards d'adresses, donc d'autant de compteurs neufs et d'entrées de stockage. */
export function groupeIp(ip) {
  let s = String(ip || "").trim().toLowerCase().replace(/%.*$/, "");
  const v4 = s.match(/^(?:::ffff:)?(\d{1,3}(?:\.\d{1,3}){3})$/);
  if (v4) return v4[1];
  if (!s.includes(":") || !/^[0-9a-f:]+$/.test(s)) return "inconnue";
  const [g, d = ""] = s.split("::");
  const G = g ? g.split(":") : [], Dr = d ? d.split(":") : [];
  const full = s.includes("::") ? [...G, ...Array(Math.max(0, 8 - G.length - Dr.length)).fill("0"), ...Dr] : G;
  if (full.length !== 8) return "inconnue";
  return full.slice(0, 4).map(h => h.replace(/^0+(?=.)/, "")).join(":") + "::/64";
}
/* Adresse du client : fournie par Netlify (context.ip), sinon par l'en-tête posé par son CDN (non falsifiable
   par le client, Netlify le réécrit). Sans adresse exploitable, on renvoie null : surtout pas un compteur
   commun "inconnue", qui permettrait de bloquer TOUS les utilisateurs avec quelques faux codes. */
export function ipClient(req, context) {
  const ip = context?.ip || req.headers.get("x-nf-client-connection-ip") || "";
  return groupeIp(ip) === "inconnue" ? null : ip;
}
const cleIp = (ip, pepper, zone = "") => "rl/" + zone + hmac(pepper, "ip:" + groupeIp(ip)).toString("hex");

/* Purge des compteurs expirés (appelée chaque jour par la fonction planifiée purge). */
export async function purgerCompteurs() {
  const st = store();
  const { blobs } = await st.list({ prefix: "rl/" });
  let n = 0;
  for (const b of blobs) {
    const r = await st.get(b.key, { type: "json" });
    if (!(r?.t || []).some(t => Date.now() - t < FENETRE_MS)) { await st.delete(b.key); n++; }
  }
  // Journal d'administration conservé un an.
  const { blobs: j } = await st.list({ prefix: "journal/" });
  for (const b of j) if (Date.now() - Date.parse(b.key.slice(8, 32)) > 365 * DAY) { await st.delete(b.key); n++; }
  const { blobs: rf } = await st.list({ prefix: "refus/" });
  for (const b of rf) if (Date.now() - Date.parse(b.key.slice(6)) > 365 * DAY) { await st.delete(b.key); n++; }
  return { examines: blobs.length + j.length + rf.length, supprimes: n };
}
export async function ipBloquee(ip, pepper, zone = "", max = MAX_ECHECS) {
  if (!ip) return false;
  const r = await store().get(cleIp(ip, pepper, zone), { type: "json" });
  const recents = (r?.t || []).filter(t => Date.now() - t < FENETRE_MS);
  return recents.length >= max;
}
export async function noterEchec(ip, pepper, zone = "", max = MAX_ECHECS) {
  if (!ip) return pause(1500); // pas de compteur commun : on ralentit simplement davantage la réponse
  const st = store(), k = cleIp(ip, pepper, zone);
  const r = await st.get(k, { type: "json" });
  const t = (r?.t || []).filter(x => Date.now() - x < FENETRE_MS).concat(Date.now()).slice(-max * 2);
  await st.setJSON(k, { t });
}

/* Mise à jour atomique d'une fiche : lecture avec etag, modification, écriture seulement si la fiche n'a pas
   changé entre-temps (onlyIfMatch) ; sinon on relit et on recommence. Évite qu'une écriture concurrente
   (ex. une visite pendant une révocation) n'écrase une modification.
   modifier(rec) modifie rec sur place et renvoie un résultat ; renvoyer ABANDON annule l'écriture. */
export const ABANDON = Symbol("abandon");
export async function majAbo(key, modifier, essais = 6) {
  const st = store();
  for (let i = 0; i < essais; i++) {
    const cur = await st.getWithMetadata(key, { type: "json" });
    if (!cur?.data) return { rec: null, res: ABANDON };
    const rec = cur.data;
    const res = await modifier(rec);
    if (res === ABANDON) return { rec, res };
    const { modified } = await st.setJSON(key, rec, { onlyIfMatch: cur.etag });
    if (modified) return { rec, res };
    await pause(20 + Math.random() * 60 * (i + 1));
  }
  throw new Error("Conflit d'écriture persistant sur " + key.slice(0, 16));
}

/* Migration d'une fiche de l'ancien poivre vers le nouveau (au moment où son code est saisi).
   Renvoie la nouvelle clé, ou null si le code n'existe pas non plus sous l'ancien poivre. */
export async function migrerSiAncien(code, sec) {
  if (!sec.ancien) return null;
  const st = store(), ancienne = codeKey(code, sec.ancien), nouvelle = codeKey(code, sec.pepper);
  const rec = await st.get(ancienne, { type: "json" });
  if (!rec) return null;
  rec.anciensIds = [...(rec.anciensIds || []), ancienne.slice(4, 16)]; // le filigrane des anciens contenus reste traçable
  rec.v = (rec.v || 1) + 1; rec.appareils = [];                        // anciennes sessions invalidées
  await st.setJSON(nouvelle, rec, { onlyIfNew: true });
  const prog = await st.get("prog/" + ancienne.slice(4), { type: "json" });
  if (prog) await st.setJSON("prog/" + nouvelle.slice(4), prog, { onlyIfNew: true });
  await st.delete(ancienne); await st.delete("prog/" + ancienne.slice(4));
  return nouvelle;
}

/* Vérifie la session de la requête. Renvoie { t, rec, key } ou { refus: Response }. */
export async function verifierSession(req) {
  const sec = secrets();
  if (!sec) return { refus: erreur("Service indisponible", 503) };
  const t = readToken(getCookie(req, COOKIE), sec.session);
  if (!t) return { refus: erreur("Non connecté", 401) };
  const rec = await store().get(t.k, { type: "json" });
  const appareil = rec?.appareils?.find(a => a.id === t.d);
  if (!actif(rec) || rec.v !== t.v || !appareil) {
    return { refus: erreur("Accès expiré ou révoqué", 401, { "set-cookie": clearCookie }) };
  }
  if (Date.now() - Date.parse(appareil.vu) > DAY) {
    // Mise à jour conditionnelle : ne ressuscite jamais une fiche révoquée entre la lecture et l'écriture.
    const { rec: r2, res } = await majAbo(t.k, r => {
      const a = r.appareils?.find(x => x.id === t.d);
      if (!actif(r) || r.v !== t.v || !a) return ABANDON;
      a.vu = new Date().toISOString();
    });
    if (res === ABANDON) return { refus: erreur("Accès expiré ou révoqué", 401, { "set-cookie": clearCookie }) };
    return { t, rec: r2, key: t.k, sec };
  }
  return { t, rec, key: t.k, sec };
}
