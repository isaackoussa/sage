# Académie Sage 100

Application web pour apprendre Sage 100 du niveau débutant au niveau expert, selon le référentiel SYSCOHADA révisé (montants en FCFA, TVA à 18 % par défaut).

Site : https://academie-sage-100.netlify.app

## Contenu

- **Parcours** : 10 modules, 36 leçons (chemin de menu, écritures types, astuce d'expert, question de contrôle).
- **Simulateur de saisie** : 12 exercices dans une grille de saisie des journaux.
- **Quiz et examen blanc**, **glossaire**, **progression** sur quatre niveaux.

Gratuit : le module 1, trois exercices, le glossaire et le quiz du module 1. Le reste exige un code d'accès.

## Sécurité

| Menace | Protection |
| --- | --- |
| Lire le contenu payant sans payer | Seul `public/` est publié. Le contenu complet (`netlify/lib/contenu.mjs`) est intégré aux fonctions et servi par `/api/contenu` après vérification de la session. |
| Deviner un code | Codes de 80 bits (`SAGE-XXXX-XXXX-XXXX-XXXX`), réponse identique et ralentie en cas d'échec, blocage de l'IP 15 min après 10 échecs (compteur applicatif, IP jamais stockée en clair) en plus de la règle Netlify de 5 essais/min. |
| Vol de la base des codes | Les codes ne sont jamais stockés : la clé est `HMAC-SHA256(CODE_PEPPER, code)`. |
| Vol ou falsification de session | Jeton signé `HMAC-SHA256(SESSION_SECRET)` dans un cookie `__Host-`, `HttpOnly`, `Secure`, `SameSite=Strict`, 30 jours au plus. |
| Partage d'un code | Nombre d'appareils limité par code (2 par défaut) ; l'administrateur peut tout déconnecter. |
| Code révoqué encore utilisé | Chaque requête revérifie statut, échéance, version du jeton et appareil : la révocation est immédiate. |
| CSRF | `SameSite=Strict`, en-tête `Origin` exigé et JSON obligatoire sur toute écriture. |
| XSS, clickjacking | CSP stricte sans script en ligne, `frame-ancestors 'none'`, toutes les données dynamiques échappées. |
| Données de progression piégées | Schéma validé et borné côté serveur, taille limitée. |
| Accès administrateur | `ADMIN_TOKEN` (32 caractères minimum) comparé à temps constant, 10 requêtes par minute. |
| Secrets absents | Les fonctions refusent tout (échec fermé). |

### Variables d'environnement Netlify

| Variable | Rôle |
| --- | --- |
| `SESSION_SECRET` | Signature des sessions (32 caractères minimum). La changer déconnecte tout le monde. |
| `CODE_PEPPER` | Empreinte des codes d'accès (32 caractères minimum). Ne jamais la changer : tous les codes existants deviendraient invalides. |
| `ADMIN_TOKEN` | Accès à `/admin.html` pour créer, prolonger et révoquer les codes (32 caractères minimum). |

Après tout changement de variable, redéployer le site.

## Structure

```
public/                 site statique publié (index.html, admin.html, css, js)
netlify/functions/      API : unlock, session, logout, contenu, progress, admin
netlify/lib/            sécurité commune, contenu complet, offre gratuite
scripts/build-public.mjs  génère public/js/data.js (contenu gratuit) au déploiement
test/                   tests de sécurité des fonctions
```

Le contenu se modifie dans `netlify/lib/contenu.mjs` ; le fichier public est régénéré au déploiement (`npm run build`). Ce qui est gratuit se règle dans `netlify/lib/offre.mjs`.

## Commandes

```bash
npm install
```

```bash
npm test
```

```bash
npm run build
```

Application indépendante, non affiliée à Sage. Les chemins de menus correspondent à Sage 100 (100c à 2024) et peuvent varier selon la version.
