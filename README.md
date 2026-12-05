# Académie Sage 100

Application web pour apprendre Sage 100 (Comptabilité, Gestion commerciale, Paie, Immobilisations, Moyens de paiement) du niveau débutant au niveau expert.

## Contenu

- **Parcours** : 10 modules, 36 leçons. Chaque leçon donne le chemin de menu dans Sage, des écritures types, une astuce d'expert, un résumé et une question de contrôle.
- **Simulateur de saisie** : 12 exercices dans une grille qui reprend la saisie des journaux de Sage (complétion des comptes à 6 chiffres, comptes tiers, contrôle d'équilibre, correction ligne à ligne).
- **Quiz et examen blanc** : un quiz par module et un examen blanc de 20 questions tirées de tout le programme.
- **Glossaire** : environ 40 termes Sage et comptables, avec recherche.
- **Progression** : niveau (Débutant, Utilisateur, Confirmé, Expert), enregistré dans le navigateur.

## Lancer

Aucune installation. Ouvrez `index.html` dans un navigateur, ou servez le dossier :

```bash
python3 -m http.server 8000
```

## Modifier le contenu

Tout le contenu pédagogique est dans `js/data.js` : modules et leçons, plan de comptes SYSCOHADA simplifié, exercices du simulateur, questions de quiz et glossaire. La logique est dans `js/app.js`, le style dans `css/style.css`.

Application indépendante, non affiliée à Sage. Les chemins de menus correspondent à Sage 100 (100c à 2024) et peuvent varier selon la version. Référentiel : SYSCOHADA révisé (OHADA), montants en FCFA, TVA à 18 % par défaut.
