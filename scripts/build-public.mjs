/* Génère public/js/data.js à partir du contenu complet (netlify/lib/contenu.mjs).
   Seul le contenu gratuit est publié en clair ; le reste n'est servi que par la fonction /api/contenu
   après vérification de l'accès. Lancer : node scripts/build-public.mjs */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import SAGE from "../netlify/lib/contenu.mjs";
import { FREE_MODULES, FREE_EXERCISES } from "../netlify/lib/offre.mjs";

const pub = {
  free: { modules: FREE_MODULES, exercices: FREE_EXERCISES },
  modules: SAGE.modules.map(m => ({
    id: m.id, t: m.t, niv: m.niv, d: m.d,
    lecons: FREE_MODULES.includes(m.id) ? m.lecons : m.lecons.map(l => ({ id: l.id, t: l.t, lock: true }))
  })),
  comptes: SAGE.comptes,
  tiers: SAGE.tiers,
  exercices: SAGE.exercices.map(e => FREE_EXERCISES.includes(e.id) ? e : { id: e.id, t: e.t, j: e.j, niv: e.niv, lock: true }),
  quiz: SAGE.quiz.filter(q => FREE_MODULES.includes(q.m)),
  glossaire: SAGE.glossaire
};

const out = `/* Fichier généré par scripts/build-public.mjs : ne pas modifier à la main.
   Contenu gratuit uniquement ; le contenu complet est servi par /api/contenu aux abonnés. */
window.SAGE = ${JSON.stringify(pub)};
`;
const target = fileURLToPath(new URL("../public/js/data.js", import.meta.url));
writeFileSync(target, out);
const locked = pub.modules.flatMap(m => m.lecons).filter(l => l.lock).length;
console.log(`public/js/data.js écrit : ${locked} leçons verrouillées, ${pub.exercices.filter(e => e.lock).length} exercices verrouillés.`);
