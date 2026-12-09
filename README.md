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
| Revente du contenu par un abonné | Chaque abonné reçoit un texte marqué de façon invisible (filigrane en caractères de largeur nulle). L'outil « Retrouver la source d'une fuite » de `/admin.html` indique de quel accès vient un texte copié. |
| Deviner un code | Codes de 80 bits (`SAGE-XXXX-XXXX-XXXX-XXXX`), réponse identique et ralentie en cas d'échec, réseau bloqué 15 min après 20 échecs (IPv6 regroupées par /64, IP jamais stockée en clair). Un code valide passe toujours, pour ne pas bloquer les abonnés qui partagent une IP (opérateur mobile, cybercafé). Sans IP connue, pas de compteur commun. Compteurs purgés chaque jour (`purge`). |
| Vol de la base des codes | Les codes ne sont jamais stockés : la clé est `HMAC-SHA256(CODE_PEPPER, code)`. |
| Vol ou falsification de session | Jeton signé `HMAC-SHA256(SESSION_SECRET)` dans un cookie `__Host-`, `HttpOnly`, `Secure`, `SameSite=Strict`, 30 jours au plus. |
| Partage d'un code | Appareils simultanés limités (2 par défaut), et nouveaux appareils limités à « maximum + 2 » par 30 jours contre la rotation par déconnexions. Les codes concernés sont signalés « partage probable » dans l'administration. |
| Code révoqué encore utilisé | Chaque requête revérifie statut, échéance, version du jeton et appareil. Les écritures sont conditionnelles (etag) : une visite simultanée ne peut pas annuler une révocation. |
| CSRF | `SameSite=Strict`, en-tête `Origin` exigé et JSON obligatoire sur toute écriture. |
| XSS, clickjacking | CSP stricte sans script ni style en ligne, `frame-ancestors 'none'`, toutes les données dynamiques échappées. |
| Pistage par un tiers | Police auto-hébergée : aucune requête vers Google ou un autre domaine. |
| Ordinateur partagé | La progression est effacée du navigateur à la déconnexion et quand l'accès expire. |
| Données de progression piégées | Schéma validé et borné côté serveur, taille limitée. |
| Accès administrateur | `ADMIN_TOKEN` d'au moins 40 caractères variés (sinon l'administration reste fermée), comparé à temps constant ; réseau bloqué 15 min après 5 jetons faux ; journal des actions et nombre de refus par jour. |
| Fuite de `CODE_PEPPER` | Rotation possible : voir ci-dessous. |
| Secrets absents | Les fonctions refusent tout (échec fermé). |

### Variables d'environnement Netlify

| Variable | Rôle |
| --- | --- |
| `SESSION_SECRET` | Signature des sessions (32 caractères minimum). La changer déconnecte tout le monde. |
| `CODE_PEPPER` | Empreinte des codes d'accès (32 caractères minimum). |
| `CODE_PEPPER_ANCIEN` | Facultative. Pour changer `CODE_PEPPER` : copier l'ancienne valeur ici, mettre une nouvelle valeur dans `CODE_PEPPER`, redéployer. Chaque code est migré à sa prochaine saisie ; ses appareils sont déconnectés une fois. |
| `ADMIN_TOKEN` | Accès à `/admin.html` : 40 caractères minimum, dont 16 différents. À générer, par exemple avec `openssl rand -base64 36`. |

Après tout changement de variable, redéployer le site.

## Structure

```
public/                 site statique publié (index.html, admin.html, css, js, police)
netlify/functions/      API : unlock, session, logout, contenu, progress, admin ; purge (planifiée, chaque jour)
netlify/lib/            sécurité commune, filigrane, contenu complet, offre gratuite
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
