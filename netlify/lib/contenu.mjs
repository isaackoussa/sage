/* Contenu pédagogique de l'Académie Sage 100 – référentiel SYSCOHADA révisé (Acte uniforme OHADA 2017).
   Chaque leçon : id, t (titre), lead, path (chemin de menu), html (corps), tip (astuce d'expert),
   keep (à retenir), chk (question de contrôle {q, o, a, e}), ex (id d'exercice du simulateur, facultatif).
   Montants en FCFA ; TVA à 18 % (taux courant de l'UEMOA, à adapter à votre pays). */
const SAGE = {};

SAGE.modules = [
{
  id: "m1", t: "Prendre en main Sage 100", niv: "Débutant",
  d: "La gamme, l'interface, la création d'un dossier SYSCOHADA.",
  lecons: [
  {
    id: "gamme", t: "La gamme Sage et ses modules",
    lead: "Avant de cliquer, il faut savoir quel logiciel on ouvre : Sage n'est pas un produit unique mais une famille.",
    path: ["Bureau Windows", "Sage 100", "Choisir le module"],
    html: `
<p><b>Sage 100</b> (anciennement Sage 100c, et avant Sage i7 / Ligne 100) est la gamme de gestion destinée aux PME. En Afrique francophone, elle est distribuée dans des éditions adaptées à l'<b>OHADA</b> : plan de comptes SYSCOHADA, états financiers et déclarations locales. Elle est composée de <b>modules indépendants qui partagent la même base</b> :</p>
<div class="tbl"><table>
<tr><th>Module</th><th>Rôle</th><th>Utilisateur type</th></tr>
<tr><td>Comptabilité</td><td>Plan de comptes, saisie, lettrage, rapprochement, états, TVA, clôture</td><td>Comptable</td></tr>
<tr><td>Gestion commerciale</td><td>Articles, stocks, devis, commandes, livraisons, factures</td><td>Commercial, ADV, magasinier</td></tr>
<tr><td>Immobilisations</td><td>Fiches d'immobilisation, plans d'amortissement, cessions</td><td>Comptable</td></tr>
<tr><td>Moyens de paiement</td><td>Virements, prélèvements, effets, relevés bancaires</td><td>Trésorier</td></tr>
<tr><td>Trésorerie</td><td>Prévisions, positions bancaires, rapprochements</td><td>Trésorier, DAF</td></tr>
<tr><td>Paie &amp; RH</td><td>Salariés, bulletins, déclarations sociales et fiscales, écritures de paie</td><td>Gestionnaire de paie</td></tr>
</table></div>
<p>Autres produits que vous croiserez : <b>Sage 50</b> (TPE), <b>Sage X3</b> (ETI, ERP complet) et les offres cloud. Les réflexes appris ici sont transposables.</p>
<h3>Deux technologies de base</h3>
<ul>
<li><b>Base propriétaire</b> (versions « Standard ») : un fichier par module, par exemple <code>SOCIETE.MAE</code> pour la comptabilité et <code>SOCIETE.GCM</code> pour la gestion commerciale.</li>
<li><b>Base SQL Server</b> (versions SQL / Pack+) : une base unique, plus robuste en multi-utilisateur et accessible pour le reporting.</li>
</ul>
<p>La comptabilité et la gestion commerciale d'une même société partagent les tiers, le plan de comptes et les taxes : <b>une fiche client créée dans l'un existe dans l'autre</b>.</p>`,
    tip: "En entretien ou en mission, demandez toujours la version exacte (menu « ? » puis « À propos »), l'édition (OHADA ou France) et la technologie (Standard ou SQL) : plan de comptes, états financiers et sauvegardes en dépendent.",
    keep: ["Sage 100 = plusieurs modules qui partagent une base société.", "La comptabilité est le socle : les autres modules y déversent leurs écritures.", "Choisir une édition adaptée au SYSCOHADA pour les états financiers OHADA."],
    chk: { q: "Une fiche client créée en Gestion commerciale…", o: ["doit être ressaisie en Comptabilité", "existe aussi en Comptabilité car les tiers sont partagés", "n'existe qu'après la mise à jour comptable"], a: 1, e: "Les deux modules partagent le plan tiers de la société." }
  },
  {
    id: "interface", t: "L'interface et la navigation",
    lead: "Tout Sage 100 tient dans cinq menus. Les connaître par cœur fait gagner des heures.",
    path: ["Sage 100 Comptabilité", "Barre de menus"],
    html: `
<p>La barre de menus suit la même logique dans tous les modules :</p>
<div class="tbl"><table>
<tr><th>Menu</th><th>Ce qu'on y trouve</th></tr>
<tr><td><b>Fichier</b></td><td>Ouvrir / créer une société, paramètres société, autorisations d'accès, import / export, sauvegarde</td></tr>
<tr><td><b>Édition</b></td><td>Copier, rechercher, et dans une liste : créer, supprimer, voir la fiche</td></tr>
<tr><td><b>Structure</b></td><td>Les référentiels : plan comptable, plan tiers, codes journaux, taxes, banques, modèles, plan analytique</td></tr>
<tr><td><b>Traitement</b></td><td>Le travail quotidien : saisie, interrogation et lettrage, rapprochement, relances, règlements, clôtures</td></tr>
<tr><td><b>État</b></td><td>Les éditions : journaux, grand livre, balance, échéancier, déclarations</td></tr>
</table></div>
<p>Mnémotechnique : <b>Structure = ce qui existe</b>, <b>Traitement = ce qu'on fait</b>, <b>État = ce qu'on imprime</b>.</p>
<h3>Listes et fiches</h3>
<ul>
<li>Chaque référentiel s'ouvre en <b>liste</b> : tri par clic sur une colonne, recherche en tapant les premiers caractères, filtres et sélections enregistrables.</li>
<li>Un double-clic ouvre la <b>fiche</b>, organisée en onglets (Identification, Complément, Paramètres…).</li>
<li>En saisie, <kbd>Tab</kbd> passe au champ suivant et <kbd>Entrée</kbd> valide la ligne ; <kbd>Échap</kbd> abandonne la modification en cours.</li>
<li>Dans un champ compte, taper le début du numéro ou de l'intitulé puis ouvrir la liste déroulante permet de choisir sans connaître le numéro exact.</li>
</ul>`,
    tip: "Personnalisez les colonnes des listes (clic droit sur l'en-tête dans les versions récentes) : afficher le solde ou le compte collectif dans la liste des tiers évite d'ouvrir chaque fiche.",
    keep: ["Structure / Traitement / État : référentiels, actions, éditions.", "Fichier contient tout ce qui touche à la société elle-même."],
    chk: { q: "Où trouve-t-on la saisie des journaux ?", o: ["Structure", "Traitement", "État"], a: 1, e: "La saisie est une action du quotidien : menu Traitement." }
  },
  {
    id: "societe", t: "Créer et paramétrer une société",
    lead: "Un paramétrage soigné au départ évite des mois de corrections.",
    path: ["Fichier", "Nouveau"],
    html: `
<p>L'assistant de création demande, dans l'ordre :</p>
<ol>
<li><b>Identification</b> : raison sociale, adresse, numéro du registre du commerce (RCCM), numéro d'identification fiscale (NIF, NCC ou NINEA selon le pays), régime d'imposition.</li>
<li><b>Exercice</b> : date de début et de fin du premier exercice (l'exercice OHADA coïncide en principe avec l'année civile).</li>
<li><b>Longueur des comptes</b> : par exemple 6 chiffres. Sage complète automatiquement avec des zéros (<code>601</code> devient <code>601000</code>).</li>
<li><b>Devise de tenue</b> : FCFA (XOF pour l'UEMOA, XAF pour la CEMAC), sans décimales.</li>
<li><b>Plan de comptes</b> : partir du plan SYSCOHADA révisé fourni, que l'on adaptera.</li>
<li><b>Emplacement</b> du fichier ou de la base.</li>
</ol>
<p>Ensuite, tout se règle dans <b>Fichier › Paramètres société</b> : coordonnées, exercices, options de saisie, comptes de report à nouveau et de résultat, longueur des comptes, analytique, logo pour les éditions.</p>
<h3>Paramètres qui comptent vraiment</h3>
<ul>
<li><b>Comptes de résultat</b> : 131000 (résultat net : bénéfice) et 139000 (résultat net : perte), utilisés à la clôture.</li>
<li><b>Comptes de report à nouveau</b> : 121000 (créditeur) et 129000 (débiteur).</li>
<li><b>Numérotation des pièces</b> et contrôle des doublons de n° de facture.</li>
<li><b>Axes analytiques</b> si l'entreprise suit ses coûts par service ou par projet.</li>
</ul>`,
    tip: "Ne changez pas la longueur des comptes en cours d'exercice sur un dossier vivant : faites-le en tout début, sauvegarde à l'appui.",
    keep: ["Fichier › Nouveau pour créer, Fichier › Paramètres société pour régler.", "Devise FCFA sans décimales.", "Résultat : 131 / 139 ; report à nouveau : 121 / 129."],
    chk: { q: "Avec des comptes sur 6 caractères, que devient la saisie « 521 » ?", o: ["521", "521000", "000521"], a: 1, e: "Sage complète à droite par des zéros jusqu'à la longueur paramétrée." }
  }]
},
{
  id: "m2", t: "Structurer le dossier", niv: "Débutant",
  d: "Plan de comptes SYSCOHADA, tiers, journaux, taxes, modèles et analytique.",
  lecons: [
  {
    id: "plancomptable", t: "Le plan de comptes SYSCOHADA",
    lead: "Chaque compte général porte des réglages qui conditionnent la saisie et les états.",
    path: ["Structure", "Plan comptable"],
    html: `
<p>Le SYSCOHADA révisé range les comptes en neuf classes :</p>
<div class="tbl"><table>
<tr><th>Classe</th><th>Contenu</th><th>Exemples</th></tr>
<tr><td>1</td><td>Ressources durables</td><td>101 Capital social, 121 Report à nouveau, 131 Résultat net, 162 Emprunts</td></tr>
<tr><td>2</td><td>Actif immobilisé</td><td>2442 Matériel informatique, 284 Amortissements du matériel</td></tr>
<tr><td>3</td><td>Stocks</td><td>31 Marchandises</td></tr>
<tr><td>4</td><td>Tiers</td><td>401 Fournisseurs, 411 Clients, 422 Personnel, 443 TVA facturée, 445 TVA récupérable</td></tr>
<tr><td>5</td><td>Trésorerie</td><td>521 Banques, 571 Caisse</td></tr>
<tr><td>6</td><td>Charges des activités ordinaires</td><td>601 Achats de marchandises, 661 Rémunérations du personnel</td></tr>
<tr><td>7</td><td>Produits des activités ordinaires</td><td>701 Ventes de marchandises, 706 Services vendus</td></tr>
<tr><td>8</td><td>Autres charges et produits (HAO)</td><td>812 Valeur comptable des cessions, 822 Produits des cessions</td></tr>
<tr><td>9</td><td>Engagements et comptabilité analytique</td><td>Comptes d'engagements hors bilan, comptes de gestion</td></tr>
</table></div>
<h3>La fiche compte, champ par champ</h3>
<ul>
<li><b>Type</b> : <i>Détail</i> (mouvementable) ou <i>Total</i> (regroupement pour les états).</li>
<li><b>Nature</b> : Client, Fournisseur, Banque, Caisse, Charge, Produit, TVA, Immobilisation… Elle déclenche des comportements (un compte de nature Client est collectif, un compte Banque sert en rapprochement).</li>
<li><b>Report à nouveau</b> : <i>Solde</i> (une ligne), <i>Détail</i> (toutes les écritures non lettrées reprises) ou <i>Aucun</i> (comptes de gestion des classes 6, 7 et 8).</li>
<li><b>Options</b> : saisie analytique, saisie de l'échéance, lettrage automatique, taxe par défaut.</li>
<li><b>Mise en sommeil</b> : le compte n'est plus proposé en saisie mais l'historique reste.</li>
</ul>`,
    tip: "Les comptes de tiers (401, 411) gagnent à être en report « Détail » : vos factures non réglées sont reprises une par une sur le nouvel exercice et restent lettrables.",
    keep: ["Classes 1 à 5 : bilan ; 6, 7 et 8 : compte de résultat ; 9 : engagements et analytique.", "La classe 8 isole les opérations hors activités ordinaires (HAO).", "La nature d'un compte pilote son comportement dans Sage."],
    chk: { q: "Quel type de report pour un compte 601000 Achats de marchandises ?", o: ["Solde", "Détail", "Aucun"], a: 2, e: "Les comptes de gestion sont soldés par le résultat : aucun report." }
  },
  {
    id: "tiers", t: "Plan tiers et comptes collectifs",
    lead: "La notion la plus importante de Sage : un client n'est pas un compte général.",
    path: ["Structure", "Plan tiers"],
    html: `
<p>Sage tient deux niveaux :</p>
<ul>
<li>Le <b>compte collectif</b> en comptabilité générale : <code>411000 Clients</code>, <code>401000 Fournisseurs</code>.</li>
<li>Le <b>compte tiers</b> (comptabilité auxiliaire) : un code alphanumérique par client ou fournisseur, par exemple <code>CKOFFI</code> ou <code>FSODIS</code>, rattaché à un collectif.</li>
</ul>
<p>En saisie, une ligne client porte <b>les deux</b> : compte général 411000 et compte tiers CKOFFI. La balance générale montre le total du 411000, la <b>balance tiers</b> le détail par client. Les deux doivent concorder.</p>
<h3>La fiche tiers</h3>
<ul>
<li><b>Type</b> : Client, Fournisseur, Salarié, Autre.</li>
<li><b>Compte collectif principal</b> (411000 ou 401000, ou 481000 pour un fournisseur d'investissements).</li>
<li><b>Compte de contrepartie</b> par défaut (701000, 601000…) : Sage le propose automatiquement en saisie.</li>
<li><b>Identifiant fiscal</b> du tiers (NIF, NCC…), utile pour les déclarations et les retenues à la source.</li>
<li><b>Conditions de règlement</b> : mode (virement, chèque, espèces, mobile money) et échéance (30 jours fin de mois…). Elles calculent les échéances de l'échéancier.</li>
<li><b>Banques</b>, <b>contacts</b>, <b>encours autorisé</b> et <b>niveau de risque</b> pour bloquer un client à risque.</li>
</ul>`,
    tip: "Adoptez une codification stable et documentée (préfixe C/F + nom, sans espace). Une codification anarchique rend recherches, imports et lettrages pénibles pendant des années.",
    keep: ["Ligne client = compte général 411000 + compte tiers.", "Balance tiers et solde du collectif doivent être égaux.", "Fournisseur d'investissements : collectif 481."],
    chk: { q: "Une facture au client Koffi se saisit sur…", o: ["le compte général CKOFFI", "le compte 411000 avec le compte tiers CKOFFI", "un compte 411KOF créé pour l'occasion"], a: 1, e: "Collectif en général, détail dans le compte tiers : c'est le principe de la comptabilité auxiliaire." }
  },
  {
    id: "journaux", t: "Les codes journaux",
    lead: "Chaque écriture appartient à un journal ; son type change la manière de saisir.",
    path: ["Structure", "Codes journaux"],
    html: `
<div class="tbl"><table>
<tr><th>Code</th><th>Intitulé</th><th>Type Sage</th><th>Particularité</th></tr>
<tr><td>ACH</td><td>Achats</td><td>Achats</td><td>Factures fournisseurs</td></tr>
<tr><td>VTE</td><td>Ventes</td><td>Ventes</td><td>Factures clients</td></tr>
<tr><td>BQ1</td><td>Banque principale</td><td>Trésorerie</td><td>Compte de trésorerie 521xxx associé, contrepartie automatique, rapprochement</td></tr>
<tr><td>CAI</td><td>Caisse</td><td>Trésorerie</td><td>Compte 571000</td></tr>
<tr><td>OD</td><td>Opérations diverses</td><td>Général</td><td>Paie, TVA, inventaire, corrections</td></tr>
<tr><td>AN</td><td>À nouveaux</td><td>Général</td><td>Reports d'ouverture</td></tr>
</table></div>
<h3>Options à connaître</h3>
<ul>
<li><b>Numérotation des pièces</b> : manuelle, continue pour le journal, continue pour le fichier, ou mensuelle.</li>
<li><b>Contrepartie à chaque ligne</b> (journaux de trésorerie) : Sage génère la ligne 521 automatiquement, vous ne saisissez que le tiers.</li>
<li><b>Saisie analytique</b> autorisée ou non.</li>
<li><b>Mise en sommeil</b> d'un journal qui ne sert plus.</li>
</ul>
<p>Un journal de type <b>Situation</b> permet de passer des écritures de situation (arrêtés intermédiaires) sans toucher à la comptabilité réelle. Si l'entreprise encaisse par mobile money, créez un journal de trésorerie dédié par opérateur.</p>`,
    tip: "Un journal de trésorerie par compte bancaire ou par compte mobile money : c'est indispensable pour faire un rapprochement propre.",
    keep: ["Types : Achats, Ventes, Trésorerie, Général, Situation.", "Un journal de banque = un compte 521 = un rapprochement."],
    chk: { q: "Quel type de journal pour un compte bancaire ?", o: ["Général", "Trésorerie", "Situation"], a: 1, e: "Le type Trésorerie associe un compte 521 et permet contrepartie automatique et rapprochement." }
  },
  {
    id: "taxes", t: "Taux de taxes et TVA",
    lead: "Bien paramétrées, les taxes calculent la TVA à votre place et alimentent la déclaration.",
    path: ["Structure", "Taux de taxes"],
    html: `
<p>Chaque taux de taxe a un <b>code</b>, un <b>taux</b>, un <b>compte</b> et un <b>sens</b>. Le SYSCOHADA distingue la TVA récupérable selon sa nature :</p>
<div class="tbl"><table>
<tr><th>Code</th><th>Intitulé</th><th class="n">Taux</th><th>Compte</th><th>Sens</th></tr>
<tr><td>C18</td><td>TVA facturée sur ventes</td><td class="n">18 %</td><td>443100</td><td>Collectée</td></tr>
<tr><td>A18</td><td>TVA récupérable sur achats</td><td class="n">18 %</td><td>445200</td><td>Déductible</td></tr>
<tr><td>S18</td><td>TVA récupérable sur services extérieurs</td><td class="n">18 %</td><td>445400</td><td>Déductible</td></tr>
<tr><td>I18</td><td>TVA récupérable sur immobilisations</td><td class="n">18 %</td><td>445100</td><td>Déductible</td></tr>
</table></div>
<p>Le taux normal est de 18 % dans la plupart des pays de l'UEMOA (Côte d'Ivoire, Sénégal, Burkina Faso, Mali, Bénin, Togo…). Il est de 19,25 % au Cameroun, et certains pays ont des taux réduits. Seul le paramétrage change : vérifiez le code général des impôts de votre pays.</p>
<h3>Comment Sage l'utilise</h3>
<ul>
<li>On associe un code taxe au compte de charge ou de produit (601000 → A18, 622200 → S18, 701000 → C18).</li>
<li>En saisie, après la ligne HT, <b>Sage calcule et propose la ligne de TVA</b>.</li>
<li>Les <b>retenues à la source</b> de TVA pratiquées par certains clients (État, grandes entreprises, selon le pays) se suivent sur un compte de tiers État dédié.</li>
</ul>`,
    tip: "Contrôlez chaque mois que le solde de 4431 correspond bien à « ventes HT × taux » : un écart révèle souvent un code taxe oublié sur une écriture.",
    keep: ["4431 TVA facturée ; 4451 récupérable sur immobilisations ; 4452 sur achats ; 4454 sur services extérieurs.", "Code taxe sur le compte = TVA calculée automatiquement en saisie."],
    chk: { q: "Une facture d'achat d'ordinateur : quel compte de TVA ?", o: ["445200", "445100", "443100"], a: 1, e: "La TVA sur immobilisations se suit à part, en 4451." }
  },
  {
    id: "modeles", t: "Banques, modèles et règlements",
    lead: "Les modèles transforment une saisie répétitive en trois clics.",
    path: ["Structure", "Modèles"],
    html: `
<ul>
<li><b>Modèles de saisie</b> : une écriture type (loyer, abonnement, échéance d'emprunt) avec comptes, libellés et éventuellement formules de calcul. En saisie, on appelle le modèle et on ne tape que le montant.</li>
<li><b>Modèles de règlement</b> : la façon de payer et d'échelonner. Exemple : « 50 % comptant, 50 % à 30 jours fin de mois ». Ils s'affectent aux tiers.</li>
<li><b>Modèles de grille</b> : clés de répartition analytique (40 % Atelier, 60 % Commercial).</li>
<li><b>Structure › Banques</b> : les banques de la société, leurs RIB et formats d'échange, utilisés par Moyens de paiement et le rapprochement.</li>
</ul>
<h3>Exemple de modèle de saisie « Loyer »</h3>
<div class="tbl"><table>
<tr><th>Compte</th><th>Libellé</th><th class="n">Débit</th><th class="n">Crédit</th></tr>
<tr><td>622200</td><td>Loyer #mois</td><td class="n">montant HT</td><td></td></tr>
<tr><td>445400</td><td>TVA récupérable loyer</td><td class="n">HT × 18 %</td><td></td></tr>
<tr><td>401000 / FSCI</td><td>SCI Les Palmiers</td><td></td><td class="n">TTC</td></tr>
</table></div>
<p class="mute">Selon le pays, les loyers peuvent relever d'une autre taxe ou d'une retenue à la source sur revenus fonciers : adaptez le modèle.</p>`,
    tip: "Un bon cabinet a des modèles pour tout ce qui revient chaque mois. C'est aussi un garde-fou : les comptes sont toujours les mêmes, donc les erreurs disparaissent.",
    keep: ["Modèle de saisie = écriture type.", "Modèle de règlement = mode + échéancier.", "Modèle de grille = clé analytique."],
    chk: { q: "Pour payer « 30 % à la commande, solde à 60 jours », on crée…", o: ["un modèle de saisie", "un modèle de règlement", "un modèle de grille"], a: 1, e: "L'échelonnement d'un paiement est un modèle de règlement." }
  },
  {
    id: "analytique", t: "La comptabilité analytique",
    lead: "Savoir combien rapporte un chantier ou coûte un service : l'analytique répond.",
    path: ["Structure", "Plan analytique"],
    html: `
<ul>
<li>Un <b>axe</b> est une manière d'analyser : Services, Projets, Régions. Sage gère plusieurs axes en parallèle.</li>
<li>Chaque axe contient des <b>sections</b> : PROD, COMM, ADMIN… et une <b>section d'attente</b> qui reçoit ce qui n'a pas été ventilé.</li>
<li>On active la saisie analytique sur les comptes de classes 6 et 7 concernés. En saisie, la ligne s'ouvre sur une <b>ventilation</b> en montant, en pourcentage ou via un modèle de grille.</li>
<li>Les états analytiques (balance et grand livre analytiques) donnent le résultat par section. Le SYSCOHADA réserve la classe 9 à la comptabilité analytique de gestion lorsqu'elle est tenue en comptes.</li>
</ul>
<p>Exemple : une facture de carburant de 300 000 FCFA ventilée 200 000 sur COMM et 100 000 sur PROD.</p>`,
    tip: "Surveillez le solde de la section d'attente : s'il grossit, quelqu'un saisit sans ventiler et vos tableaux de bord sont faux.",
    keep: ["Axe → sections → ventilation.", "La section d'attente doit rester proche de zéro."],
    chk: { q: "Que reçoit la section d'attente ?", o: ["Les écritures en erreur", "Les montants non ventilés", "Les écritures de TVA"], a: 1, e: "Ce qui n'est pas ventilé tombe en section d'attente." }
  }]
},
{
  id: "m3", t: "Saisir les écritures", niv: "Utilisateur",
  d: "Saisie journal et par pièce, achats, ventes, banque, avoirs.",
  lecons: [
  {
    id: "saisiejournal", t: "La saisie par journal",
    lead: "Le geste de base du comptable sur Sage : un journal, un mois, une grille.",
    path: ["Traitement", "Saisie des journaux"],
    html: `
<ol>
<li>Choisir le <b>journal</b> (ACH, VTE, BQ1…) et la <b>période</b> (un mois de l'exercice).</li>
<li>La grille s'ouvre. Colonnes habituelles : <b>Jour</b>, <b>N° pièce</b>, <b>N° facture</b>, <b>Référence</b>, <b>Compte général</b>, <b>Compte tiers</b>, <b>Libellé</b>, <b>Échéance</b>, <b>Débit</b>, <b>Crédit</b>.</li>
<li>Saisir ligne à ligne. Sage reporte jour, pièce et libellé d'une ligne à l'autre et propose le montant qui équilibre.</li>
<li>Le bandeau du bas affiche les <b>totaux et le solde</b> : la pièce doit être équilibrée avant de passer à la suivante.</li>
</ol>
<h3>Ordre de saisie d'une facture fournisseur</h3>
<p>On saisit en général la <b>ligne tiers en premier</b> (401000 + code fournisseur, montant TTC au crédit) : Sage propose alors le compte de contrepartie de la fiche tiers, puis calcule la TVA.</p>
<p>Tant qu'un journal n'est pas clôturé, ses écritures restent modifiables. Après clôture, elles sont figées : c'est ce qui garantit l'intangibilité exigée par l'Acte uniforme OHADA.</p>`,
    tip: "Saisissez le n° de facture du fournisseur dans le champ N° facture : Sage peut alors détecter les doublons, et vos lettrages automatiques par référence deviennent fiables.",
    keep: ["Un journal + une période = une grille de saisie.", "Une pièce doit être équilibrée.", "Ligne tiers d'abord : Sage propose la suite."],
    chk: { q: "Que se passe-t-il après la clôture d'un journal ?", o: ["Les écritures sont supprimées", "Les écritures deviennent non modifiables", "Le journal est archivé dans un autre fichier"], a: 1, e: "La clôture fige les écritures (intangibilité)." },
    ex: "achat1"
  },
  {
    id: "saisiepiece", t: "La saisie par pièce",
    lead: "Une autre logique : on part du document, pas du journal.",
    path: ["Traitement", "Saisie par pièce"],
    html: `
<p>La saisie par pièce présente un <b>en-tête</b> (journal, date, n° de pièce, référence, tiers) puis les lignes de la pièce. Elle convient à la saisie de factures une par une, à partir d'un document papier ou PDF.</p>
<ul>
<li>Le journal se choisit pièce par pièce, sans changer d'écran.</li>
<li>La pièce n'est enregistrée qu'une fois <b>équilibrée</b>.</li>
<li>Les écritures obtenues sont identiques à celles d'une saisie par journal : seule l'ergonomie change.</li>
</ul>
<div class="tbl"><table>
<tr><th>Saisie par journal</th><th>Saisie par pièce</th></tr>
<tr><td>Rapide pour un lot de pièces du même journal</td><td>Naturelle pour traiter une pile de documents mélangés</td></tr>
<tr><td>Vue de tout le mois</td><td>Vue d'une seule pièce</td></tr>
<tr><td>Idéale pour les relevés bancaires</td><td>Idéale pour les factures</td></tr>
</table></div>`,
    tip: "Rattachez le PDF de la facture à l'écriture quand votre version le permet : en cas de contrôle, vous retrouvez la pièce justificative en un clic.",
    keep: ["Même résultat comptable, ergonomie différente.", "Par pièce : un document à la fois."],
    chk: { q: "La saisie par pièce produit-elle des écritures différentes de la saisie par journal ?", o: ["Oui, elles sont provisoires", "Non, seule l'ergonomie change", "Oui, elles n'ont pas de tiers"], a: 1, e: "Ce sont les mêmes écritures, dans les mêmes journaux." }
  },
  {
    id: "achatsventes", t: "Factures d'achat et de vente",
    lead: "Les deux écritures que vous passerez des milliers de fois.",
    path: ["Traitement", "Saisie des journaux", "ACH / VTE"],
    html: `
<h3>Facture d'achat de marchandises : 1 000 000 FCFA HT, TVA 18 %</h3>
<div class="tbl"><table>
<tr><th>Compte</th><th>Tiers</th><th>Libellé</th><th class="n">Débit</th><th class="n">Crédit</th></tr>
<tr><td>401000</td><td>FSODIS</td><td>Fact. 4521 Sodis</td><td></td><td class="n">1 180 000</td></tr>
<tr><td>601000</td><td></td><td>Fact. 4521 Sodis</td><td class="n">1 000 000</td><td></td></tr>
<tr><td>445200</td><td></td><td>Fact. 4521 Sodis</td><td class="n">180 000</td><td></td></tr>
</table></div>
<h3>Facture de vente : 2 500 000 FCFA HT, TVA 18 %</h3>
<div class="tbl"><table>
<tr><th>Compte</th><th>Tiers</th><th>Libellé</th><th class="n">Débit</th><th class="n">Crédit</th></tr>
<tr><td>411000</td><td>CKOFFI</td><td>Fact. V2024-118</td><td class="n">2 950 000</td><td></td></tr>
<tr><td>701000</td><td></td><td>Fact. V2024-118</td><td></td><td class="n">2 500 000</td></tr>
<tr><td>443100</td><td></td><td>Fact. V2024-118</td><td></td><td class="n">450 000</td></tr>
</table></div>
<p>Règle simple : <b>le tiers porte le TTC</b>, la charge ou le produit le <b>HT</b>, la TVA la différence. Le fournisseur est au crédit (on lui doit), le client au débit (il nous doit).</p>
<p>Les achats de biens sont en <b>60</b>, les services extérieurs en <b>62-63</b> (loyers 622, assurances 625, honoraires 632, frais bancaires 631) avec la TVA récupérable en 4454.</p>`,
    tip: "Pour une prestation de services, utilisez 706 Services vendus et non 701 : la distinction alimente directement le compte de résultat SYSCOHADA.",
    keep: ["Achat : charge et TVA récupérable au débit, fournisseur au crédit.", "Vente : client au débit, produit et TVA facturée au crédit.", "Tiers = TTC."],
    chk: { q: "Dans une facture de vente, la TVA facturée est…", o: ["au débit du 4452", "au crédit du 4431", "au débit du 4431"], a: 1, e: "La TVA facturée est une dette envers l'État : crédit 4431." },
    ex: "vente1"
  },
  {
    id: "tresorerie", t: "Règlements et banque",
    lead: "L'argent qui entre et qui sort solde les comptes de tiers.",
    path: ["Traitement", "Saisie des journaux", "BQ1"],
    html: `
<p>Dans un journal de trésorerie avec contrepartie automatique, vous saisissez seulement la ligne de tiers ; Sage crée la ligne 521.</p>
<h3>Encaissement d'un client : 2 950 000 FCFA par virement</h3>
<div class="tbl"><table>
<tr><th>Compte</th><th>Tiers</th><th class="n">Débit</th><th class="n">Crédit</th></tr>
<tr><td>521000</td><td></td><td class="n">2 950 000</td><td></td></tr>
<tr><td>411000</td><td>CKOFFI</td><td></td><td class="n">2 950 000</td></tr>
</table></div>
<h3>Paiement d'un fournisseur : 1 180 000 FCFA par chèque</h3>
<div class="tbl"><table>
<tr><th>Compte</th><th>Tiers</th><th class="n">Débit</th><th class="n">Crédit</th></tr>
<tr><td>401000</td><td>FSODIS</td><td class="n">1 180 000</td><td></td></tr>
<tr><td>521000</td><td></td><td></td><td class="n">1 180 000</td></tr>
</table></div>
<p>Astuce de lecture : le compte 521 de la comptabilité est le <b>miroir inversé</b> du relevé de banque. Un encaissement est au crédit du relevé et au débit du 521.</p>
<p>Frais bancaires : 631 Frais bancaires au débit, 521 au crédit. Agios et intérêts d'emprunt : 671 Intérêts des emprunts. Espèces : 571 Caisse ; virements internes banque/caisse : 585.</p>`,
    tip: "Saisissez les règlements avec la référence de la facture réglée : le lettrage automatique par référence fera ensuite tout le travail.",
    keep: ["Encaissement : 521 au débit, 411 au crédit.", "Décaissement : 401 au débit, 521 au crédit.", "Le relevé bancaire est inversé par rapport au 521."],
    chk: { q: "Un client vous paie par virement : le compte 411 est…", o: ["débité", "crédité", "non mouvementé"], a: 1, e: "Le client ne vous doit plus rien : on crédite son compte pour le solder." },
    ex: "encaiss"
  },
  {
    id: "avoirs", t: "Avoirs, acomptes et cas particuliers",
    lead: "Les écritures qui piègent les débutants.",
    path: ["Traitement", "Saisie des journaux"],
    html: `
<ul>
<li><b>Avoir client</b> : l'écriture de vente inversée. 7019 (rabais, remises, ristournes accordés) ou 701 au débit, 4431 au débit, 411 au crédit.</li>
<li><b>Avoir fournisseur</b> : 401 au débit, 6019 (RRR obtenus) ou 601 au crédit, 4452 au crédit.</li>
<li><b>Acompte reçu</b> d'un client avant facture : 521 au débit, 4191 Clients, avances et acomptes reçus au crédit.</li>
<li><b>Acompte versé</b> à un fournisseur : 4091 au débit, 521 au crédit.</li>
<li><b>Immobilisation</b> : on utilise 481 (fournisseurs d'investissements) et 4451 pour la TVA.</li>
<li><b>Opération non identifiée</b> : compte d'attente 471. Il doit être soldé avant la clôture.</li>
<li><b>Opération hors activités ordinaires</b> (cession d'immobilisation, pénalité exceptionnelle) : classe 8, et non 6 ou 7.</li>
</ul>`,
    tip: "Ne saisissez jamais un avoir en montants négatifs dans le sens de la facture : inversez débit et crédit. Les montants négatifs perturbent l'échéancier et le lettrage.",
    keep: ["Avoir = écriture inverse de la facture.", "481 + 4451 pour les immobilisations.", "471 doit être soldé à la clôture.", "HAO en classe 8."],
    chk: { q: "Un avoir client de 200 000 FCFA HT (TVA 18 %) : le 411 est…", o: ["débité de 236 000", "crédité de 236 000", "crédité de 200 000"], a: 1, e: "Le client vous doit 236 000 de moins : on crédite son compte du TTC." },
    ex: "avoir"
  }]
},
{
  id: "m4", t: "Traitements courants", niv: "Utilisateur",
  d: "Lettrage, rapprochement bancaire, relances, règlements, TVA.",
  lecons: [
  {
    id: "lettrage", t: "Interrogation et lettrage",
    lead: "Lettrer, c'est dire à Sage quelle facture est payée par quel règlement.",
    path: ["Traitement", "Interrogation et lettrage"],
    html: `
<p>L'interrogation affiche toutes les écritures d'un compte général ou d'un tiers, avec leur solde. On y sélectionne une facture et son règlement dont les montants s'équilibrent ; Sage leur attribue un <b>code lettrage</b> (AA, AB, AC…). Les écritures lettrées disparaissent de la vue « non lettrées ».</p>
<div class="tbl"><table>
<tr><th>Date</th><th>Pièce</th><th>Libellé</th><th class="n">Débit</th><th class="n">Crédit</th><th>Let.</th></tr>
<tr><td>05/03</td><td>V118</td><td>Facture V2024-118</td><td class="n">2 950 000</td><td></td><td>AA</td></tr>
<tr><td>28/03</td><td>BQ42</td><td>Virement Koffi</td><td></td><td class="n">2 950 000</td><td>AA</td></tr>
<tr><td>12/04</td><td>V131</td><td>Facture V2024-131</td><td class="n">826 000</td><td></td><td></td></tr>
</table></div>
<ul>
<li><b>Lettrage manuel</b> : sélectionner les lignes puis lettrer.</li>
<li><b>Lettrage automatique</b> (Traitement › Lettrage automatique) : par montant, référence, n° de pièce, sur une plage de comptes.</li>
<li><b>Lettrage partiel</b> : pour un paiement partiel, Sage marque les lignes en attente de solde.</li>
<li><b>Écart de règlement</b> : un petit écart peut être passé en charges ou produits divers (658 / 758) lors du lettrage.</li>
<li><b>Délettrage</b> en cas d'erreur.</li>
</ul>`,
    tip: "Un compte client bien lettré se lit en dix secondes : seules les factures impayées restent. C'est la base des relances et de la balance âgée.",
    keep: ["Lettrer = rapprocher facture et règlement.", "Écritures lettrées = soldées.", "Le lettrage alimente relances et balance âgée."],
    chk: { q: "À quoi sert le lettrage d'un compte client ?", o: ["À calculer la TVA", "À identifier les factures réglées et celles qui restent dues", "À clôturer l'exercice"], a: 1, e: "Seules les écritures non lettrées restent dues." }
  },
  {
    id: "rappro", t: "Le rapprochement bancaire",
    lead: "Prouver que la banque et la comptabilité racontent la même histoire.",
    path: ["Traitement", "Rapprochement bancaire"],
    html: `
<ol>
<li>Choisir le compte de banque (journal de trésorerie) et la date du relevé.</li>
<li>Saisir le <b>solde du relevé</b> bancaire.</li>
<li>Pointer chaque écriture du 521 présente sur le relevé (manuellement, ou automatiquement à partir d'un relevé importé).</li>
<li>Saisir dans le journal de banque les opérations présentes sur le relevé mais absentes de la comptabilité : frais, agios, prélèvements.</li>
<li>Quand l'écart est nul, éditer l'<b>état de rapprochement</b>.</li>
</ol>
<h3>L'état de rapprochement</h3>
<div class="tbl"><table>
<tr><th></th><th class="n">Montant FCFA</th></tr>
<tr><td>Solde comptable 521 (débiteur)</td><td class="n">12 450 000</td></tr>
<tr><td>+ Chèques émis non encore débités par la banque</td><td class="n">1 200 000</td></tr>
<tr><td>− Remise de chèques non encore créditée</td><td class="n">− 850 000</td></tr>
<tr><td><b>= Solde du relevé bancaire (créditeur)</b></td><td class="n"><b>12 800 000</b></td></tr>
</table></div>`,
    tip: "Faites le rapprochement chaque mois, pas en fin d'année : une erreur trouvée sur un mois se corrige en 5 minutes, sur douze mois en une journée. Même règle pour les comptes mobile money.",
    keep: ["Pointer = cocher les écritures vues sur le relevé.", "Les éléments non pointés expliquent l'écart.", "Mensuel, toujours."],
    chk: { q: "Un chèque émis le 30 mais débité par la banque le 3 du mois suivant apparaît…", o: ["comme écriture non pointée au rapprochement", "comme une erreur à supprimer", "uniquement sur le relevé"], a: 0, e: "Il est en comptabilité mais pas encore sur le relevé : il reste non pointé et explique l'écart." }
  },
  {
    id: "relances", t: "Échéancier, relances et règlements tiers",
    lead: "Encaisser plus vite, payer à la bonne date.",
    path: ["Traitement", "Rappel / relevé"],
    html: `
<ul>
<li><b>Échéancier</b> (État › Échéancier) : toutes les échéances non lettrées, clients et fournisseurs, par date. C'est le tableau de bord du trésorier.</li>
<li><b>Balance âgée</b> : le dû par client réparti par ancienneté (non échu, 0-30, 31-60, 61-90, +90 jours).</li>
<li><b>Rappel / relevé / relance</b> : édition de lettres de relance graduées selon le retard, à partir des écritures non lettrées. Le niveau de relance est mémorisé par tiers.</li>
<li><b>Règlement tiers</b> (Traitement › Règlement tiers) : sélectionner les factures fournisseurs échues à payer ; Sage génère les écritures de règlement et, avec Moyens de paiement, les ordres de virement.</li>
</ul>`,
    tip: "Une relance n'est crédible que si le lettrage est à jour : relancer un client qui a déjà payé coûte plus cher que la créance.",
    keep: ["Échéancier = échéances non lettrées.", "Balance âgée = dû par ancienneté.", "Lettrage à jour avant toute relance."],
    chk: { q: "Quel état montre les créances clients par ancienneté de retard ?", o: ["Le grand livre", "La balance âgée", "Le journal des ventes"], a: 1, e: "La balance âgée ventile le solde de chaque client par tranche d'ancienneté." }
  },
  {
    id: "tva", t: "La déclaration de TVA",
    lead: "Chaque mois, Sage prépare la déclaration de TVA à partir de vos écritures.",
    path: ["État", "Déclaration de TVA"],
    html: `
<p>Sage calcule les bases et la TVA à partir des codes taxes portés par les écritures de la période. Vous contrôlez, puis vous déclarez auprès de l'administration fiscale de votre pays (le plus souvent en ligne, par exemple sur le portail e-impôts de la DGI).</p>
<h3>Écriture de liquidation (journal OD)</h3>
<p>Exemple : TVA facturée 900 000, TVA récupérable sur achats 470 000.</p>
<div class="tbl"><table>
<tr><th>Compte</th><th>Libellé</th><th class="n">Débit</th><th class="n">Crédit</th></tr>
<tr><td>443100</td><td>TVA facturée mars</td><td class="n">900 000</td><td></td></tr>
<tr><td>445200</td><td>TVA récupérable mars</td><td></td><td class="n">470 000</td></tr>
<tr><td>444100</td><td>État, TVA due mars</td><td></td><td class="n">430 000</td></tr>
</table></div>
<p>Puis au paiement : 4441 au débit, 521 au crédit. Si la TVA récupérable dépasse la TVA facturée, la différence va en <b>4449 État, crédit de TVA à reporter</b> au débit.</p>`,
    tip: "Avant de déclarer, éditez le grand livre des comptes 443 et 445 sur la période : chaque ligne sans code taxe est une alerte.",
    keep: ["Liquidation : 4431 au débit, 445x au crédit, 4441 pour le solde à payer.", "Crédit de TVA : 4449."],
    chk: { q: "TVA facturée 800 000, récupérable 1 000 000. On constate…", o: ["4441 de 200 000 au crédit", "4449 crédit de TVA de 200 000 au débit", "rien à passer"], a: 1, e: "La récupérable excède la facturée : crédit de TVA à reporter en 4449, au débit." },
    ex: "tvaliq"
  }]
},
{
  id: "m5", t: "Éditer et contrôler", niv: "Utilisateur",
  d: "Journaux, grand livre, balance, états financiers et contrôles d'expert.",
  lecons: [
  {
    id: "etats", t: "Les états comptables et financiers",
    lead: "Trois états répondent à 90 % des questions : grand livre, balance, journal.",
    path: ["État", "Grand livre / Balance / Journaux"],
    html: `
<div class="tbl"><table>
<tr><th>État</th><th>Question à laquelle il répond</th></tr>
<tr><td>Journaux</td><td>Qu'a-t-on saisi dans tel journal, telle période ?</td></tr>
<tr><td>Grand livre des comptes</td><td>Quel est le détail de toutes les écritures d'un compte ?</td></tr>
<tr><td>Grand livre des tiers</td><td>Que s'est-il passé avec ce client ou ce fournisseur ?</td></tr>
<tr><td>Balance générale</td><td>Quel est le solde de chaque compte ? Débits = crédits ?</td></tr>
<tr><td>Balance des tiers</td><td>Quel est le solde de chaque client et fournisseur ?</td></tr>
<tr><td>Balance âgée</td><td>Depuis quand ces sommes sont-elles dues ?</td></tr>
</table></div>
<h3>Les états financiers SYSCOHADA</h3>
<p>Le système normal comprend quatre documents, produits à partir de la balance :</p>
<ul>
<li>le <b>Bilan</b> ;</li>
<li>le <b>Compte de résultat</b>, présenté en soldes successifs (marge commerciale, valeur ajoutée, excédent brut d'exploitation, résultat d'exploitation, résultat financier, résultat des activités ordinaires, résultat HAO, résultat net) ;</li>
<li>le <b>Tableau des flux de trésorerie</b> (TFT) ;</li>
<li>les <b>Notes annexes</b>.</li>
</ul>
<p>Les très petites entités peuvent relever du <b>système minimal de trésorerie</b> (SMT). Les états financiers sont joints à la <b>DSF</b> (déclaration statistique et fiscale) déposée chaque année auprès de l'administration fiscale.</p>`,
    tip: "Le grand livre est l'outil d'enquête : quand un solde est anormal, c'est là qu'on cherche ligne à ligne.",
    keep: ["Balance = soldes ; grand livre = détail ; journal = chronologie.", "États financiers : Bilan, Compte de résultat, TFT, Notes annexes."],
    chk: { q: "Lequel de ces documents fait partie des états financiers SYSCOHADA du système normal ?", o: ["L'échéancier", "Le tableau des flux de trésorerie", "La balance âgée"], a: 1, e: "Bilan, Compte de résultat, TFT et Notes annexes." }
  },
  {
    id: "controles", t: "Les contrôles d'un expert",
    lead: "Ce qu'on vérifie avant de dire « les comptes sont justes ».",
    path: ["État", "Balance"],
    html: `
<ul>
<li><b>Balance équilibrée</b> : total débits = total crédits (Sage le garantit, mais vérifiez après import).</li>
<li><b>Collectif = balance tiers</b> : le solde du 411000 égale la somme des soldes clients, idem 401000.</li>
<li><b>Banque = relevé</b> : rapprochement à zéro, y compris pour les comptes mobile money.</li>
<li><b>Comptes d'attente soldés</b> : 471, section analytique d'attente.</li>
<li><b>Soldes anormaux</b> : client créditeur (paiement en double ou avoir non imputé), fournisseur débiteur, caisse créditrice (impossible).</li>
<li><b>TVA cohérente</b> : TVA facturée ≈ ventes HT × taux.</li>
<li><b>Classe 8 justifiée</b> : chaque opération HAO doit être réellement hors activités ordinaires.</li>
<li><b>Capital et emprunts</b> conformes aux statuts et aux tableaux d'amortissement bancaires.</li>
</ul>`,
    tip: "Une caisse au solde créditeur est l'anomalie qui saute aux yeux d'un contrôleur fiscal : on ne peut pas sortir plus d'argent qu'il n'y en a.",
    keep: ["Collectif = tiers, banque = relevé, attente = 0.", "Chercher les soldes de sens anormal."],
    chk: { q: "Un compte client créditeur signale le plus souvent…", o: ["une situation normale", "un paiement en double ou un avoir non imputé", "une erreur de TVA"], a: 1, e: "Normalement un client est débiteur : un solde créditeur appelle une vérification." }
  }]
},
{
  id: "m6", t: "Clôturer l'exercice", niv: "Confirmé",
  d: "Clôtures mensuelles, travaux d'inventaire, nouvel exercice.",
  lecons: [
  {
    id: "cloturejx", t: "La clôture des journaux",
    lead: "Figer une période pour qu'elle ne bouge plus.",
    path: ["Traitement", "Clôture des journaux"],
    html: `
<ul>
<li>On clôture un ou plusieurs journaux jusqu'à une période donnée, généralement après la déclaration de TVA du mois.</li>
<li>Une fois clôturées, les écritures ne sont <b>plus modifiables ni supprimables</b>. Une erreur se corrige par une nouvelle écriture (extourne ou écriture de correction).</li>
<li>C'est une exigence de l'Acte uniforme relatif au droit comptable (principe d'intangibilité) et une protection : personne ne peut modifier un mois déclaré.</li>
</ul>`,
    tip: "Rythme sain : mois M saisi, rapproché, TVA déclarée, puis clôture des journaux de M. Vos chiffres deviennent opposables.",
    keep: ["Clôture = intangibilité.", "Corriger après clôture = nouvelle écriture."],
    chk: { q: "Une erreur est découverte dans un journal clôturé. On…", o: ["déclôture et modifie", "passe une écriture de correction", "supprime la pièce"], a: 1, e: "Après clôture, on corrige par une nouvelle écriture." }
  },
  {
    id: "inventaire", t: "Les travaux d'inventaire",
    lead: "Rattacher chaque charge et chaque produit au bon exercice.",
    path: ["Traitement", "Saisie des journaux", "OD"],
    html: `
<div class="tbl"><table>
<tr><th>Opération</th><th>Écriture type (SYSCOHADA)</th></tr>
<tr><td>Dotation aux amortissements</td><td>6813 D / 284x C</td></tr>
<tr><td>Charge constatée d'avance (assurance payée pour N+1)</td><td>476 D / 625 C</td></tr>
<tr><td>Produit constaté d'avance</td><td>706 D / 477 C</td></tr>
<tr><td>Facture non parvenue (charge de N, facture reçue en N+1)</td><td>60x ou 62x D + TVA à régulariser D / 408 C</td></tr>
<tr><td>Facture à établir (vente de N facturée en N+1)</td><td>418 D / 70x C + TVA à régulariser C</td></tr>
<tr><td>Variation de stock de marchandises</td><td>annulation du stock initial : 6031 D / 31 C ; stock final : 31 D / 6031 C</td></tr>
<tr><td>Dépréciation d'une créance douteuse</td><td>416 D / 411 C (TTC), puis 659 D / 491 C sur le HT</td></tr>
<tr><td>Provision pour risque</td><td>6911 D / 19x C</td></tr>
</table></div>
<p>Les écritures de régularisation (CCA, PCA, FNP, FAE) sont <b>extournées</b> au premier jour de l'exercice suivant. Sage peut générer l'extourne automatiquement lors de la saisie.</p>`,
    tip: "Préparez un dossier de révision : pour chaque compte de bilan, une pièce justifie le solde (relevé, tableau d'amortissement, inventaire, lettre de confirmation).",
    keep: ["CCA 476, PCA 477, FNP 408, FAE 418.", "Les régularisations s'extournent à l'ouverture."],
    chk: { q: "Une assurance payée le 1er octobre pour 12 mois, exercice clos au 31/12. La part de N+1 va en…", o: ["477 Produits constatés d'avance", "476 Charges constatées d'avance", "408 Fournisseurs, factures non parvenues"], a: 1, e: "Neuf mois concernent N+1 : charge constatée d'avance en 476." },
    ex: "cca"
  },
  {
    id: "finexercice", t: "Nouvel exercice et clôture d'exercice",
    lead: "Les deux traitements les plus engageants du logiciel.",
    path: ["Traitement", "Fin d'exercice"],
    html: `
<ol>
<li><b>Sauvegarde complète</b> du dossier. Toujours.</li>
<li><b>Nouvel exercice</b> : crée l'exercice N+1. On peut saisir en N+1 alors que N n'est pas clôturé ; les à-nouveaux sont alors provisoires et se recalculent.</li>
<li>Terminer les travaux d'inventaire de N, éditer les états financiers définitifs (Bilan, Compte de résultat, TFT, Notes annexes) et préparer la DSF.</li>
<li><b>Clôture de l'exercice</b> : Sage solde les comptes de gestion (classes 6, 7 et 8) dans le résultat net (131 bénéfice ou 139 perte), génère les écritures d'à-nouveaux dans le journal AN de N+1 selon le type de report de chaque compte, puis clôture définitivement N.</li>
<li>En N+1, constater l'<b>affectation du résultat</b> après l'assemblée générale : 131 vers 111 Réserve légale, 118 Autres réserves, 121 Report à nouveau et 465 Associés, dividendes à payer.</li>
</ol>`,
    tip: "Ne clôturez jamais un exercice sans avoir vérifié que 471, la section d'attente et les écarts de rapprochement sont à zéro : après, chaque correction se fait en N+1 avec des explications.",
    keep: ["Sauvegarde → nouvel exercice → inventaire → états financiers → clôture.", "Classes 6, 7 et 8 soldées dans 131 / 139.", "Affectation : 111, 118, 121, 465."],
    chk: { q: "Peut-on saisir en N+1 avant d'avoir clôturé N ?", o: ["Non, jamais", "Oui, après avoir créé le nouvel exercice", "Seulement dans le journal AN"], a: 1, e: "Le nouvel exercice s'ouvre avant la clôture ; les à-nouveaux restent provisoires." }
  }]
},
{
  id: "m7", t: "Gestion commerciale", niv: "Confirmé",
  d: "Articles, cycle des ventes et des achats, stocks, liaison comptable.",
  lecons: [
  {
    id: "articles", t: "Articles, familles et catégories",
    lead: "Bien structurer le catalogue, c'est automatiser la comptabilité.",
    path: ["Structure", "Articles"],
    html: `
<ul>
<li><b>Famille</b> : regroupe des articles et porte les comptes comptables (vente, achat) par <b>catégorie comptable</b>.</li>
<li><b>Catégories comptables</b> : par exemple Local, Région (UEMOA ou CEMAC), Hors région. Une même famille envoie une vente locale en 701100 avec TVA 18 % et une vente hors région en 701200, exonérée à l'export.</li>
<li><b>Article</b> : référence, désignation, famille, unité, prix d'achat et de vente, code barre, fournisseur principal.</li>
<li><b>Suivi de stock</b> : Aucun (service), CMUP, FIFO, par n° de série, par lot. Le SYSCOHADA admet le coût moyen pondéré et le premier entré, premier sorti.</li>
<li><b>Catégories tarifaires</b> : tarif public, revendeur, grand compte, rattachées aux clients.</li>
<li><b>Dépôts</b> : les lieux de stockage.</li>
</ul>`,
    tip: "Le paramétrage comptable doit être porté par la famille, pas par chaque article : quand un compte change, on modifie une famille au lieu de 3 000 articles.",
    keep: ["Famille × catégorie comptable = comptes et TVA.", "Mode de suivi de stock choisi à la création."],
    chk: { q: "Qui détermine le compte de vente d'une facture à l'export ?", o: ["Le commercial", "La famille de l'article et la catégorie comptable du client", "Le journal VTE"], a: 1, e: "La combinaison famille × catégorie comptable fournit comptes et taxes." }
  },
  {
    id: "cycleventes", t: "Le cycle des ventes",
    lead: "Un document devient le suivant : on ne ressaisit jamais.",
    path: ["Traitement", "Documents des ventes"],
    html: `
<p><b>Devis → Bon de commande → Préparation de livraison → Bon de livraison → Facture → Facture comptabilisée</b></p>
<ul>
<li>On passe d'un document au suivant par <b>Transformer</b> : les lignes sont reprises, éventuellement partiellement (livraison partielle, reliquat).</li>
<li>Le <b>bon de livraison</b> sort le stock ; la <b>facture</b> crée la créance.</li>
<li>Plusieurs BL d'un même client peuvent être regroupés en une facture.</li>
<li>Retours et avoirs suivent un circuit propre : bon de retour, bon d'avoir.</li>
<li>Le contrôle d'encours peut bloquer la commande d'un client qui dépasse son plafond.</li>
<li>Dans les pays qui l'exigent (facture normalisée ou certifiée), la facture doit passer par le dispositif agréé : vérifiez la compatibilité de votre version.</li>
</ul>`,
    tip: "Ne créez jamais une facture « à la main » pour une commande livrée : transformez le BL. Sinon le stock et le reliquat de commande restent faux.",
    keep: ["Devis → BC → PL → BL → Facture → comptabilisée.", "Transformer, ne jamais ressaisir."],
    chk: { q: "Quel document sort le stock dans le cycle des ventes ?", o: ["Le devis", "Le bon de livraison", "La facture comptabilisée"], a: 1, e: "La livraison fait sortir physiquement et comptablement la marchandise du stock." }
  },
  {
    id: "cycleachats", t: "Le cycle des achats",
    lead: "Le miroir du cycle des ventes, côté fournisseur.",
    path: ["Traitement", "Documents des achats"],
    html: `
<p><b>Demande d'achat → Préparation de commande → Bon de commande → Bon de réception → Facture → Facture comptabilisée</b></p>
<ul>
<li>Le <b>bon de réception</b> fait entrer le stock et met à jour le coût moyen.</li>
<li>La facture fournisseur se contrôle contre la réception : quantités et prix.</li>
<li>Les frais accessoires d'achat (transport, droits de douane, transit) s'intègrent au coût d'acquisition : en SYSCOHADA, ils se comptabilisent en 6015 Frais sur achats ou dans le coût des marchandises.</li>
<li>Le réapprovisionnement propose des commandes à partir des stocks minimum et des besoins.</li>
</ul>`,
    tip: "Le rapprochement commande / réception / facture est le meilleur contrôle anti-fraude et anti-erreur côté achats.",
    keep: ["Le bon de réception fait entrer le stock.", "Contrôler la facture contre la réception.", "Droits de douane et transport = coût d'acquisition."],
    chk: { q: "Quel document met à jour le coût moyen pondéré d'un article ?", o: ["Le bon de commande", "Le bon de réception", "La demande d'achat"], a: 1, e: "L'entrée en stock (réception) recalcule le CMUP." }
  },
  {
    id: "stocks", t: "Stocks et valorisation",
    lead: "Savoir ce qu'on a, où, et à quelle valeur.",
    path: ["Traitement", "Documents des stocks"],
    html: `
<ul>
<li><b>Mouvements d'entrée et de sortie</b> hors achats et ventes (casse, échantillons).</li>
<li><b>Virements de dépôt à dépôt</b>.</li>
<li><b>Inventaire</b> : saisie des quantités comptées, Sage génère les mouvements d'ajustement.</li>
</ul>
<h3>Calcul du CMUP</h3>
<div class="tbl"><table>
<tr><th>Opération</th><th class="n">Qté</th><th class="n">Prix FCFA</th><th class="n">Valeur FCFA</th></tr>
<tr><td>Stock initial</td><td class="n">100</td><td class="n">10 000</td><td class="n">1 000 000</td></tr>
<tr><td>Réception</td><td class="n">50</td><td class="n">13 000</td><td class="n">650 000</td></tr>
<tr><td><b>Nouveau CMUP</b></td><td class="n">150</td><td class="n"><b>11 000</b></td><td class="n">1 650 000</td></tr>
</table></div>
<p>En FIFO (PEPS), les sorties sont valorisées au prix des lots les plus anciens : 100 à 10 000 avant de toucher aux 50 à 13 000.</p>`,
    tip: "Après un inventaire, analysez les écarts par famille : un écart concentré sur une famille est un problème de process, pas de comptage.",
    keep: ["CMUP = valeur totale / quantité totale après chaque entrée.", "FIFO / PEPS = premier entré, premier sorti."],
    chk: { q: "Stock 200 u à 5 000, entrée 100 u à 8 000. Nouveau CMUP ?", o: ["6 000", "6 500", "7 000"], a: 0, e: "(1 000 000 + 800 000) / 300 = 6 000 FCFA." }
  },
  {
    id: "majcompta", t: "La mise à jour comptable",
    lead: "Le pont entre la gestion commerciale et la comptabilité.",
    path: ["Traitement", "Mise à jour comptable"],
    html: `
<ul>
<li>Sélection des factures à transférer (période, souches, types de documents).</li>
<li>Sage génère les écritures dans les journaux de ventes et d'achats : tiers au TTC, comptes de produits et charges par famille et catégorie comptable, TVA par code taxe, échéances selon le mode de règlement.</li>
<li>Les factures transférées deviennent des <b>factures comptabilisées</b> et ne sont plus modifiables en gestion commerciale.</li>
<li>Option de contrôle : simulation avant transfert, état des écritures générées.</li>
</ul>`,
    tip: "Si une écriture transférée est fausse, corrigez la cause (famille, catégorie, taxe) avant de corriger l'écriture : sinon l'erreur revient à chaque transfert.",
    keep: ["Facture → mise à jour comptable → écritures ACH/VTE.", "Facture comptabilisée = figée."],
    chk: { q: "Après mise à jour comptable, une facture de vente…", o: ["reste modifiable", "devient une facture comptabilisée non modifiable", "est supprimée de la gestion commerciale"], a: 1, e: "Elle est figée pour garantir la concordance avec la comptabilité." }
  }]
},
{
  id: "m8", t: "Paie et RH", niv: "Confirmé",
  d: "Salariés, rubriques, bulletins, déclarations sociales, écritures de paie.",
  lecons: [
  {
    id: "paiestructure", t: "La structure de la paie",
    lead: "Un bulletin est une suite de rubriques calculées à partir de constantes.",
    path: ["Sage 100 Paie", "Listes", "Salariés / Rubriques"],
    html: `
<ul>
<li><b>Société et établissements</b> : numéro employeur, convention collective, caisses sociales du pays (CNPS en Côte d'Ivoire, au Cameroun ou au Burkina Faso ; CSS et IPRES au Sénégal ; INPS au Mali ; CNSS au Bénin, au Togo ou au Niger…).</li>
<li><b>Salariés</b> : état civil, contrat, catégorie professionnelle, salaire de base, ancienneté, situation de famille (parts fiscales), coordonnées bancaires.</li>
<li><b>Rubriques</b> : brut (salaire de base, sursalaire, primes d'ancienneté, de transport, heures supplémentaires), cotisations sociales salariales et patronales, impôts sur salaires, avances et acomptes, net.</li>
<li><b>Constantes et variables</b> : SMIG, plafonds de cotisation, taux, barème de l'impôt sur les salaires, heures du mois.</li>
<li><b>Bulletins modèles</b> (ou profils) : la liste des rubriques applicables à une population (cadres, agents de maîtrise, employés, ouvriers).</li>
</ul>`,
    tip: "Mettez à jour taux, plafonds et barèmes dès la publication de la loi de finances et des textes sociaux : la plupart des erreurs de paie de janvier viennent de là.",
    keep: ["Bulletin = rubriques + constantes.", "Caisses et barèmes propres à chaque pays.", "Bulletin modèle par catégorie de salariés."],
    chk: { q: "Le SMIG et les plafonds de cotisation sont paramétrés comme…", o: ["des rubriques", "des constantes", "des salariés"], a: 1, e: "Ce sont des valeurs de référence utilisées dans les calculs : des constantes." }
  },
  {
    id: "paiecycle", t: "Le cycle mensuel de paie",
    lead: "De la saisie des absences aux déclarations, chaque mois dans le même ordre.",
    path: ["Sage 100 Paie", "Traitement"],
    html: `
<ol>
<li>Saisir les éléments variables : heures, absences, primes, avances, entrées et sorties.</li>
<li>Calculer les bulletins, les contrôler (livre de paie, comparaison avec le mois précédent).</li>
<li>Éditer ou dématérialiser les bulletins.</li>
<li>Générer les virements des salaires.</li>
<li>Établir les <b>déclarations sociales</b> à la caisse de sécurité sociale et la <b>déclaration des impôts sur salaires</b> retenus à la source.</li>
<li>Générer les <b>écritures de paie</b> vers la comptabilité.</li>
<li><b>Clôturer le mois</b> : les cumuls sont figés. En fin d'année, produire la déclaration annuelle des salaires du pays (par exemple la DISA en Côte d'Ivoire).</li>
</ol>
<h3>Écriture de paie simplifiée (FCFA)</h3>
<div class="tbl"><table>
<tr><th>Compte</th><th>Libellé</th><th class="n">Débit</th><th class="n">Crédit</th></tr>
<tr><td>661100</td><td>Appointements, salaires bruts</td><td class="n">500 000</td><td></td></tr>
<tr><td>664100</td><td>Charges sociales patronales</td><td class="n">80 000</td><td></td></tr>
<tr><td>422000</td><td>Personnel, rémunérations dues (net)</td><td></td><td class="n">428 500</td></tr>
<tr><td>431000</td><td>Sécurité sociale (part salariale 31 500 + patronale 80 000)</td><td></td><td class="n">111 500</td></tr>
<tr><td>447000</td><td>État, impôts retenus à la source</td><td></td><td class="n">40 000</td></tr>
</table></div>`,
    tip: "Comparez systématiquement la masse salariale et le net à payer au mois précédent : une variation inexpliquée de plus de 5 % mérite d'ouvrir les bulletins.",
    keep: ["Variables → calcul → contrôle → virement → déclarations → comptabilisation → clôture.", "661 brut, 664 charges patronales, 422 net, 431 caisse sociale, 447 impôts retenus."],
    chk: { q: "Le net à payer aux salariés est crédité sur…", o: ["661", "422", "431"], a: 1, e: "422 Personnel, rémunérations dues." },
    ex: "paie"
  }]
},
{
  id: "m9", t: "Immobilisations et trésorerie", niv: "Confirmé",
  d: "Fiches d'immobilisation, amortissements, moyens de paiement.",
  lecons: [
  {
    id: "immos", t: "Gérer les immobilisations",
    lead: "Du bon de commande à la cession, toute la vie d'un bien durable.",
    path: ["Sage 100 Immobilisations", "Structure", "Immobilisations"],
    html: `
<ul>
<li><b>Fiche immobilisation</b> : code, désignation, famille, compte (2442…), date d'acquisition et de mise en service, valeur HT, fournisseur, localisation.</li>
<li><b>Approche par composants</b> : le SYSCOHADA révisé impose de décomposer une immobilisation dont les éléments ont des durées d'utilité différentes (par exemple un bâtiment : gros œuvre, toiture, installations).</li>
<li><b>Mode d'amortissement</b> : linéaire, dégressif ; durée d'utilité ; amortissement comptable et fiscal.</li>
<li><b>Plan d'amortissement</b> calculé automatiquement, prorata temporis dès la mise en service.</li>
<li><b>Dotations</b> : calcul et intégration en comptabilité (6813 / 284x).</li>
<li><b>Cessions et mises au rebut</b> : sortie de l'actif en HAO, 812 Valeur comptable des cessions d'immobilisations corporelles et 822 Produits des cessions.</li>
</ul>
<h3>Exemple linéaire</h3>
<p>Ordinateur de 1 500 000 FCFA HT acquis le 1er juillet, sur 3 ans : 500 000 par an, soit 250 000 la première année (6 mois).</p>`,
    tip: "Rapprochez chaque année le fichier des immobilisations avec la balance (comptes 2 et 28) : un écart signifie une immobilisation saisie en comptabilité mais pas dans le module.",
    keep: ["Linéaire = valeur / durée, au prorata temporis.", "Dotation : 6813 au débit, 284x au crédit.", "Cession : HAO, 812 et 822."],
    chk: { q: "Un bien de 3 600 000 FCFA amorti en linéaire sur 4 ans, acquis le 1er octobre (clôture au 31/12). Dotation de la 1re année ?", o: ["900 000", "225 000", "300 000"], a: 1, e: "900 000 par an × 3/12 = 225 000." },
    ex: "dotation"
  },
  {
    id: "paiements", t: "Moyens de paiement et trésorerie",
    lead: "Automatiser les flux bancaires et voir venir.",
    path: ["Sage 100 Moyens de paiement", "Traitement"],
    html: `
<ul>
<li><b>Ordres de virement</b> (fournisseurs, salaires) aux formats acceptés par votre banque, et télétransmission quand la banque le permet.</li>
<li><b>Effets de commerce</b> : lettres de change et billets à ordre, suivis en 412 (clients, effets à recevoir) et 402 (fournisseurs, effets à payer).</li>
<li><b>Import des relevés</b> bancaires pour un rapprochement automatique.</li>
<li><b>Mobile money</b> : un compte de trésorerie et un journal par opérateur, rapprochés à partir des relevés de transactions.</li>
<li><b>Trésorerie</b> : position bancaire du jour, prévisionnel à partir de l'échéancier et des engagements, budgets.</li>
</ul>
<p>Chaîne complète : facture fournisseur → échéance → règlement tiers → ordre de virement → banque → relevé importé → rapprochement automatique.</p>`,
    tip: "Faites valider les ordres de virement par une deuxième personne : la séparation des tâches entre celui qui prépare et celui qui signe est la base du contrôle interne.",
    keep: ["Effets : 412 à recevoir, 402 à payer.", "Mobile money = un journal de trésorerie par opérateur.", "Le prévisionnel s'appuie sur l'échéancier."],
    chk: { q: "Une lettre de change acceptée par un client se suit sur…", o: ["411", "412", "521"], a: 1, e: "412 Clients, effets à recevoir." }
  }]
},
{
  id: "m10", t: "Niveau expert", niv: "Expert",
  d: "Imports, exports, droits, SQL, dépannage.",
  lecons: [
  {
    id: "import", t: "Imports et exports",
    lead: "Ne plus ressaisir : faire entrer et sortir les données proprement.",
    path: ["Fichier", "Import / Export"],
    html: `
<ul>
<li><b>Format Sage</b> : import / export complet de structures et d'écritures entre dossiers Sage.</li>
<li><b>Formats paramétrables</b> : on décrit un fichier texte ou CSV (ordre et longueur des champs, séparateur) pour importer des écritures venant d'un autre logiciel (caisse, site e-commerce, paie externe, relevés mobile money).</li>
<li><b>Contrôles à l'import</b> : comptes inexistants, pièces déséquilibrées, périodes clôturées, doublons. Lisez toujours le compte rendu.</li>
<li><b>Exports pour l'administration et les auditeurs</b> : balance et états financiers vers l'outil de production de la DSF, grand livre et journaux au format demandé lors d'un contrôle fiscal ou d'un audit.</li>
<li><b>Migration</b> d'un ancien plan comptable vers le SYSCOHADA révisé : table de correspondance des comptes, puis import des à-nouveaux.</li>
</ul>`,
    tip: "Testez tout format d'import sur une copie du dossier. Un import de 5 000 lignes raté sur le dossier réel peut coûter une journée de suppression manuelle.",
    keep: ["Format paramétrable pour les fichiers externes.", "Balance → états financiers → DSF."],
    chk: { q: "Pour intégrer chaque mois les ventes d'un logiciel de caisse, on utilise…", o: ["une ressaisie manuelle", "un format d'import paramétrable", "la clôture des journaux"], a: 1, e: "Le format paramétrable décrit le fichier externe une fois pour toutes." }
  },
  {
    id: "droits", t: "Utilisateurs, droits et sécurité",
    lead: "Qui peut faire quoi : un sujet d'expert autant que d'informaticien.",
    path: ["Fichier", "Autorisations d'accès"],
    html: `
<ul>
<li>Création des <b>utilisateurs</b> et de leurs mots de passe.</li>
<li><b>Profils</b> : des droits par menu et par fonction (lecture seule, modification, interdit). Exemple : l'assistante saisit en ACH mais ne clôture rien et ne voit pas la paie.</li>
<li><b>Administrateur</b> : seul à pouvoir clôturer, modifier les paramètres société et la structure.</li>
<li>Traçabilité : date et utilisateur de création et de modification des écritures.</li>
<li><b>Sauvegardes</b> : quotidiennes, testées (une sauvegarde jamais restaurée n'est pas une sauvegarde), conservées hors site, et systématiques avant clôture, mise à jour de version ou gros import. Prévoyez un onduleur : les coupures de courant corrompent les fichiers ouverts.</li>
</ul>`,
    tip: "Ne travaillez jamais tous sous le même compte « Administrateur » : en cas de problème, vous ne saurez pas qui a fait quoi.",
    keep: ["Un utilisateur nominatif par personne.", "Profils par fonction.", "Sauvegardes testées et onduleur."],
    chk: { q: "Pourquoi un utilisateur par personne ?", o: ["Pour la licence uniquement", "Pour la traçabilité des actions et la séparation des tâches", "Ce n'est pas utile"], a: 1, e: "La traçabilité et le contrôle interne reposent sur des comptes nominatifs." }
  },
  {
    id: "sql", t: "Base SQL, reporting et automatisation",
    lead: "Là où l'expert Sage rejoint l'informatique.",
    path: ["Version SQL", "SQL Server"],
    html: `
<ul>
<li>En version SQL, les données sont dans des tables lisibles. Quelques-unes : <code>F_COMPTEG</code> (comptes généraux), <code>F_COMPTET</code> (tiers), <code>F_ECRITUREC</code> (écritures comptables), <code>F_ARTICLE</code> (articles), <code>F_DOCENTETE</code> et <code>F_DOCLIGNE</code> (documents commerciaux).</li>
<li><b>Reporting</b> : Excel, Power BI ou un outil de BI se connectent en lecture pour des tableaux de bord sans ressaisie.</li>
<li><b>Ne jamais écrire directement en SQL</b> dans les tables : on contourne les contrôles de Sage et on corrompt le dossier. Pour écrire, on passe par les imports ou les <b>Objets métiers</b> (kit de développement Sage).</li>
<li><b>Maintenance</b> : l'outil de maintenance Sage vérifie la cohérence et répare les index ; à lancer sur une base sauvegardée et sans utilisateur connecté.</li>
</ul>
<div class="tbl"><table>
<tr><th>Requête utile (lecture)</th></tr>
<tr><td><code>SELECT CT_Num, SUM(EC_Montant) FROM F_ECRITUREC WHERE CG_Num LIKE '411%' GROUP BY CT_Num</code></td></tr>
</table></div>
<p class="mute">Les noms de champs exacts (sens du montant notamment) dépendent de la version : vérifiez sur votre base.</p>`,
    tip: "Créez une vue SQL dédiée au reporting plutôt que de multiplier les requêtes dans chaque fichier Excel : une seule définition à maintenir.",
    keep: ["SQL en lecture : oui. En écriture : jamais directement.", "Écrire = imports ou Objets métiers."],
    chk: { q: "Pour créer automatiquement des factures depuis un site web, on utilise…", o: ["des INSERT SQL directs dans F_DOCENTETE", "les Objets métiers ou un import", "un copier-coller dans la grille"], a: 1, e: "Les Objets métiers et les imports respectent les règles de gestion de Sage." }
  },
  {
    id: "depannage", t: "Diagnostic des erreurs fréquentes",
    lead: "Les messages et anomalies que l'expert résout en cinq minutes.",
    path: ["Toutes versions"],
    html: `
<div class="tbl"><table>
<tr><th>Symptôme</th><th>Cause probable</th><th>Solution</th></tr>
<tr><td>« Période clôturée » en saisie</td><td>Le journal est clôturé sur ce mois</td><td>Saisir sur une période ouverte ou passer une correction</td></tr>
<tr><td>Compte non proposé en saisie</td><td>Compte en sommeil ou de type Total</td><td>Vérifier la fiche compte</td></tr>
<tr><td>Balance tiers ≠ collectif</td><td>Écriture sur 411000 sans compte tiers (import, ancien paramétrage)</td><td>Grand livre du 411000, repérer les lignes sans tiers, corriger</td></tr>
<tr><td>TVA non calculée</td><td>Pas de code taxe sur le compte ou le tiers</td><td>Paramétrer le code taxe, contrôler les écritures de la période</td></tr>
<tr><td>Rubrique manquante dans les états financiers</td><td>Compte créé hors plan SYSCOHADA, non rattaché à un poste</td><td>Rattacher le compte au bon poste du bilan ou du compte de résultat</td></tr>
<tr><td>Facture introuvable en compta</td><td>Mise à jour comptable non faite</td><td>Lancer la mise à jour comptable</td></tr>
<tr><td>Fichier en cours d'utilisation</td><td>Utilisateur encore connecté, ou session fantôme après une coupure</td><td>Faire fermer les sessions, sinon redémarrer le service</td></tr>
<tr><td>Écart de rapprochement persistant</td><td>Écriture pointée à tort, ou relevé saisi avec un mauvais solde</td><td>Comparer pointage et relevé ligne à ligne</td></tr>
</table></div>`,
    tip: "Face à une anomalie, reproduisez-la sur une copie du dossier avant d'agir : on comprend mieux et on ne risque rien.",
    keep: ["Sommeil, période clôturée, code taxe : les trois premières vérifications."],
    chk: { q: "La balance tiers clients ne correspond pas au solde du 411000. Première piste ?", o: ["Un code taxe manquant", "Des écritures sur 411000 sans compte tiers", "Un journal non clôturé"], a: 1, e: "Une ligne sur le collectif sans tiers apparaît dans la balance générale mais pas dans la balance tiers." }
  }]
}];

/* Plan de comptes SYSCOHADA simplifié pour l'auto-complétion du simulateur */
SAGE.comptes = {
  "101000":"Capital social","111000":"Réserve légale","121000":"Report à nouveau créditeur","129000":"Report à nouveau débiteur","131000":"Résultat net : bénéfice","139000":"Résultat net : perte","162000":"Emprunts auprès des établissements de crédit",
  "244100":"Matériel de bureau","244200":"Matériel informatique","284400":"Amort. matériel et mobilier","310000":"Marchandises",
  "401000":"Fournisseurs","402000":"Fournisseurs, effets à payer","408000":"Fournisseurs, factures non parvenues","409100":"Fournisseurs, avances versées",
  "411000":"Clients","412000":"Clients, effets à recevoir","416000":"Créances clients douteuses","418000":"Clients, produits à recevoir","419100":"Clients, avances reçues",
  "422000":"Personnel, rémunérations dues","431000":"Sécurité sociale","443100":"TVA facturée sur ventes","444100":"État, TVA due","444900":"État, crédit de TVA à reporter",
  "445100":"TVA récupérable sur immobilisations","445200":"TVA récupérable sur achats","445400":"TVA récupérable sur services extérieurs","447000":"État, impôts retenus à la source",
  "471000":"Débiteurs et créditeurs divers (attente)","476000":"Charges constatées d'avance","477000":"Produits constatés d'avance","481200":"Fournisseurs d'investissements corporels",
  "521000":"Banques","571000":"Caisse","585000":"Virements de fonds",
  "601000":"Achats de marchandises","601900":"RRR obtenus sur achats","603100":"Variation des stocks de marchandises","605200":"Fournitures non stockables : électricité","605500":"Fournitures de bureau",
  "622200":"Locations de bâtiments","624000":"Entretien, réparations","625000":"Primes d'assurance","628000":"Frais de télécommunications","631000":"Frais bancaires","632400":"Honoraires",
  "661100":"Appointements, salaires","664100":"Charges sociales","671000":"Intérêts des emprunts","681300":"Dotations aux amort. immo. corporelles",
  "701000":"Ventes de marchandises","701900":"RRR accordés","706000":"Services vendus","812000":"Valeur comptable des cessions","822000":"Produits des cessions"
};

SAGE.tiers = { "CKOFFI":"Koffi Distribution (client)", "CDIALLO":"Diallo & Fils (client)", "FSODIS":"Sodis (fournisseur)", "FELEC":"Compagnie d'électricité (fournisseur)", "FINFORMA":"Informa Pro (fourn. d'investissements)", "FSCI":"SCI Les Palmiers (bailleur)", "FASSUR":"Assurances du Golfe (assureur)" };

/* Exercices : c = racines de comptes acceptées, s = sens, m = montant en FCFA */
SAGE.exercices = [
  { id:"achat1", t:"Facture d'achat de marchandises", j:"ACH", niv:"Débutant", date:"05/03",
    e:"Vous recevez la facture n° 4521 du fournisseur Sodis (code tiers FSODIS) : marchandises 1 000 000 FCFA HT, TVA 18 %.",
    l:[{c:["401"],s:"C",m:1180000,t:"FSODIS"},{c:["601"],s:"D",m:1000000},{c:["4452"],s:"D",m:180000}],
    x:"Le fournisseur porte le TTC au crédit (dette), l'achat le HT au débit en 601, la TVA récupérable sur achats (4452) la différence." },
  { id:"vente1", t:"Facture de vente", j:"VTE", niv:"Débutant", date:"08/03",
    e:"Vous facturez au client Koffi Distribution (CKOFFI) des marchandises pour 2 500 000 FCFA HT, TVA 18 %.",
    l:[{c:["411"],s:"D",m:2950000,t:"CKOFFI"},{c:["701"],s:"C",m:2500000},{c:["4431"],s:"C",m:450000}],
    x:"Le client doit le TTC (débit 411), la vente (701) et la TVA facturée (4431) sont au crédit." },
  { id:"encaiss", t:"Encaissement d'un client", j:"BQ1", niv:"Débutant", date:"28/03",
    e:"Le client Koffi Distribution (CKOFFI) règle sa facture de 2 950 000 FCFA par virement.",
    l:[{c:["521"],s:"D",m:2950000},{c:["411"],s:"C",m:2950000,t:"CKOFFI"}],
    x:"La banque augmente (débit 521) et la créance client disparaît (crédit 411). Ces deux lignes se lettreront avec la facture." },
  { id:"paiefourn", t:"Paiement d'un fournisseur", j:"BQ1", niv:"Débutant", date:"30/03",
    e:"Vous réglez Sodis (FSODIS) par chèque de 1 180 000 FCFA.",
    l:[{c:["401"],s:"D",m:1180000,t:"FSODIS"},{c:["521"],s:"C",m:1180000}],
    x:"La dette fournisseur est soldée au débit, la banque diminue au crédit." },
  { id:"edf", t:"Facture d'électricité", j:"ACH", niv:"Débutant", date:"12/03",
    e:"Facture de la compagnie d'électricité (FELEC) : 300 000 FCFA HT, TVA 18 %.",
    l:[{c:["401"],s:"C",m:354000,t:"FELEC"},{c:["6052","605"],s:"D",m:300000},{c:["4452"],s:"D",m:54000}],
    x:"L'électricité est un achat non stocké : 6052 Fournitures non stockables, électricité, avec TVA récupérable sur achats (4452)." },
  { id:"immo", t:"Achat d'un ordinateur", j:"ACH", niv:"Utilisateur", date:"15/03",
    e:"Achat d'un ordinateur portable chez Informa Pro (FINFORMA) : 1 500 000 FCFA HT, TVA 18 %. C'est une immobilisation.",
    l:[{c:["481"],s:"C",m:1770000,t:"FINFORMA"},{c:["2442","244"],s:"D",m:1500000},{c:["4451"],s:"D",m:270000}],
    x:"Une immobilisation va en classe 2 (2442 Matériel informatique), avec le fournisseur d'investissements 481 et la TVA récupérable sur immobilisations 4451." },
  { id:"avoir", t:"Avoir client", j:"VTE", niv:"Utilisateur", date:"20/03",
    e:"Vous accordez au client Diallo & Fils (CDIALLO) un avoir de 200 000 FCFA HT, TVA 18 %, pour marchandise abîmée.",
    l:[{c:["411"],s:"C",m:236000,t:"CDIALLO"},{c:["7019","701"],s:"D",m:200000},{c:["4431"],s:"D",m:36000}],
    x:"Un avoir inverse la facture : 7019 (ou 701) et TVA facturée au débit, client au crédit." },
  { id:"frais", t:"Frais bancaires", j:"BQ1", niv:"Utilisateur", date:"31/03",
    e:"Le relevé bancaire mentionne des frais de tenue de compte de 25 000 FCFA (sans TVA récupérable).",
    l:[{c:["631"],s:"D",m:25000},{c:["521"],s:"C",m:25000}],
    x:"Frais bancaires en 631. Ils sont souvent découverts au rapprochement bancaire. Les services bancaires supportent en général une taxe spécifique non récupérable plutôt que la TVA." },
  { id:"tvaliq", t:"Liquidation de la TVA", j:"OD", niv:"Utilisateur", date:"31/03",
    e:"Fin mars : TVA facturée 900 000 FCFA, TVA récupérable sur achats 470 000 FCFA. Passez l'écriture de liquidation.",
    l:[{c:["4431"],s:"D",m:900000},{c:["4452"],s:"C",m:470000},{c:["4441"],s:"C",m:430000}],
    x:"On solde TVA facturée et TVA récupérable ; la différence est la TVA due à l'État (4441)." },
  { id:"paie", t:"Écriture de paie", j:"OD", niv:"Confirmé", date:"31/03",
    e:"Paie de mars : salaires bruts 500 000 FCFA, cotisations salariales 31 500, impôts sur salaires retenus 40 000, cotisations patronales 80 000 (toutes à la caisse de sécurité sociale). Passez l'écriture.",
    l:[{c:["6611","661"],s:"D",m:500000},{c:["6641","664"],s:"D",m:80000},{c:["422"],s:"C",m:428500},{c:["431"],s:"C",m:111500},{c:["447"],s:"C",m:40000}],
    x:"Net = 500 000 − 31 500 − 40 000 = 428 500 (422). La caisse sociale reçoit 31 500 + 80 000 = 111 500 (431), l'État 40 000 d'impôts retenus (447)." },
  { id:"dotation", t:"Dotation aux amortissements", j:"OD", niv:"Confirmé", date:"31/12",
    e:"L'ordinateur de 1 500 000 FCFA HT acquis le 1er juillet est amorti en linéaire sur 3 ans. Passez la dotation de l'exercice (clôture au 31/12).",
    l:[{c:["6813","681"],s:"D",m:250000},{c:["2844","284"],s:"C",m:250000}],
    x:"500 000 par an × 6/12 = 250 000. Débit 6813, crédit 2844 (amortissements du matériel et mobilier)." },
  { id:"cca", t:"Charge constatée d'avance", j:"OD", niv:"Expert", date:"31/12",
    e:"L'assurance annuelle de 1 200 000 FCFA (FASSUR) payée le 1er octobre couvre du 01/10 au 30/09 suivant. Comptabilisez la régularisation au 31/12.",
    l:[{c:["476"],s:"D",m:900000},{c:["625"],s:"C",m:900000}],
    x:"9 mois sur 12 concernent l'exercice suivant : 1 200 000 × 9/12 = 900 000 en 476, en diminution de la charge 625." }
];

/* Banque de questions supplémentaires pour le quiz (en plus des questions de contrôle des leçons) */
SAGE.quiz = [
  { m:"m1", q:"Dans quel menu se trouvent les paramètres de la société ?", o:["Structure","Fichier","Traitement","État"], a:1, e:"Fichier › Paramètres société." },
  { m:"m1", q:"Quel module gère devis, commandes et factures ?", o:["Comptabilité","Gestion commerciale","Moyens de paiement","Trésorerie"], a:1, e:"Le cycle commercial est géré par la Gestion commerciale." },
  { m:"m1", q:"Combien de décimales pour une comptabilité tenue en FCFA ?", o:["Aucune","Deux","Trois"], a:0, e:"Le franc CFA n'a pas de subdivision utilisée en comptabilité." },
  { m:"m2", q:"Quel est le compte collectif des fournisseurs d'investissements ?", o:["401","481","408","409"], a:1, e:"481 Fournisseurs d'investissements." },
  { m:"m2", q:"Un compte de type « Total » peut-il recevoir des écritures ?", o:["Oui","Non","Seulement en OD"], a:1, e:"Seuls les comptes de détail sont mouvementables." },
  { m:"m2", q:"À quoi correspond la classe 8 du SYSCOHADA ?", o:["Aux stocks","Aux autres charges et produits, notamment hors activités ordinaires (HAO)","À la trésorerie"], a:1, e:"Classe 8 : autres charges et autres produits, dont les opérations HAO." },
  { m:"m2", q:"La TVA sur un loyer de bureau se comptabilise en…", o:["4451","4452","4454"], a:2, e:"Un loyer est un service extérieur : 4454 TVA récupérable sur services extérieurs." },
  { m:"m3", q:"Dans une facture d'achat, quel montant porte la ligne fournisseur ?", o:["Le HT","Le TTC","La TVA"], a:1, e:"Le tiers porte toujours le TTC." },
  { m:"m3", q:"Une prestation de conseil facturée se comptabilise en…", o:["701","706","707"], a:1, e:"706 Services vendus." },
  { m:"m3", q:"Le compte de la caisse en SYSCOHADA est…", o:["530","571","512"], a:1, e:"571 Caisse ; 521 pour les banques." },
  { m:"m3", q:"Un acompte reçu d'un client avant facturation se crédite sur…", o:["411","4191","706"], a:1, e:"4191 Clients, avances et acomptes reçus." },
  { m:"m4", q:"Le lettrage automatique peut se faire sur…", o:["le montant, la référence ou le n° de pièce","la date de saisie uniquement","le code journal uniquement"], a:0, e:"Ce sont les critères classiques du lettrage automatique." },
  { m:"m4", q:"Le solde de l'état de rapprochement doit être…", o:["égal au solde comptable sans explication","expliqué par les opérations non pointées","toujours nul"], a:1, e:"Les écritures non pointées expliquent la différence entre comptabilité et relevé." },
  { m:"m4", q:"Écriture de paiement de la TVA due ?", o:["4441 D / 521 C","521 D / 4441 C","4431 D / 521 C"], a:0, e:"On solde la dette envers l'État par la banque." },
  { m:"m5", q:"Quel état contrôle que débits et crédits sont égaux sur tous les comptes ?", o:["La balance générale","L'échéancier","Le journal des achats"], a:0, e:"La balance donne totaux et soldes de tous les comptes." },
  { m:"m5", q:"Quelle déclaration annuelle accompagne les états financiers ?", o:["La DSF","La DSN","Le FEC"], a:0, e:"La déclaration statistique et fiscale (DSF)." },
  { m:"m5", q:"Une caisse au solde créditeur est…", o:["normale en fin de mois","une anomalie à corriger","un signe de bénéfice"], a:1, e:"On ne peut pas sortir de la caisse plus qu'elle ne contient." },
  { m:"m6", q:"À la clôture, les comptes de gestion sont soldés dans…", o:["121 ou 129","131 ou 139","471"], a:1, e:"Résultat net : 131 bénéfice, 139 perte." },
  { m:"m6", q:"Une facture de N reçue en N+1 donne lieu en N à…", o:["une FAE (418)","une FNP (408)","une CCA (476)"], a:1, e:"Charge de N sans facture : fournisseurs, factures non parvenues, 408." },
  { m:"m6", q:"Que faire impérativement avant une clôture d'exercice ?", o:["Une sauvegarde","Supprimer les tiers en sommeil","Changer la longueur des comptes"], a:0, e:"La clôture est irréversible : sauvegarde obligatoire." },
  { m:"m6", q:"Le report à nouveau débiteur se comptabilise en…", o:["121","129","139"], a:1, e:"121 créditeur, 129 débiteur." },
  { m:"m7", q:"Comment passe-t-on d'un bon de commande à un bon de livraison ?", o:["En le ressaisissant","Par la fonction Transformer","Par la mise à jour comptable"], a:1, e:"Transformer reprend les lignes et gère les reliquats." },
  { m:"m7", q:"Pour un article de type service, le suivi de stock est…", o:["CMUP","Aucun","FIFO"], a:1, e:"Un service ne se stocke pas." },
  { m:"m7", q:"Quel traitement envoie les factures de la gestion commerciale en comptabilité ?", o:["Clôture des journaux","Mise à jour comptable","Import format Sage"], a:1, e:"Traitement › Mise à jour comptable." },
  { m:"m8", q:"Les impôts sur salaires retenus au salarié se créditent sur…", o:["431","447","661"], a:1, e:"447 État, impôts retenus à la source." },
  { m:"m8", q:"Les charges sociales patronales se débitent sur…", o:["661","664","422"], a:1, e:"664 Charges sociales." },
  { m:"m9", q:"Le résultat de cession d'une immobilisation utilise…", o:["812 et 822","681 et 781","601 et 701"], a:0, e:"Opération HAO : 812 Valeur comptable des cessions, 822 Produits des cessions." },
  { m:"m9", q:"Que prévoit l'approche par composants du SYSCOHADA révisé ?", o:["Amortir tous les biens sur 5 ans","Décomposer un bien dont les éléments ont des durées d'utilité différentes","Ne plus amortir les bâtiments"], a:1, e:"Chaque composant significatif a son propre plan d'amortissement." },
  { m:"m10", q:"Peut-on corriger des écritures par un UPDATE SQL direct ?", o:["Oui, c'est plus rapide","Non, cela contourne les contrôles et peut corrompre le dossier","Oui, si on est administrateur"], a:1, e:"On passe par Sage, les imports ou les Objets métiers." },
  { m:"m10", q:"Où gère-t-on les profils et droits des utilisateurs ?", o:["Structure › Plan tiers","Fichier › Autorisations d'accès","État › Journaux"], a:1, e:"Fichier › Autorisations d'accès." },
  { m:"m10", q:"Message « période clôturée » à la saisie : la cause est…", o:["Le compte est en sommeil","Le journal est clôturé sur cette période","La TVA n'est pas paramétrée"], a:1, e:"On ne peut plus saisir dans une période clôturée." }
];

SAGE.glossaire = [
  ["À-nouveaux (AN)","Écritures d'ouverture qui reprennent les soldes du bilan de l'exercice précédent."],
  ["Axe analytique","Dimension d'analyse des coûts (services, projets) composée de sections."],
  ["Balance âgée","Créances ou dettes par tiers ventilées par ancienneté d'échéance."],
  ["Balance générale","Liste des comptes avec totaux débit, crédit et solde."],
  ["Bon de livraison (BL)","Document de vente qui sort la marchandise du stock."],
  ["Bon de réception","Document d'achat qui fait entrer la marchandise en stock."],
  ["Catégorie comptable","Local, Région, Hors région… détermine comptes et taxes appliqués aux documents."],
  ["CCA","Charge constatée d'avance (476) : charge payée qui concerne l'exercice suivant."],
  ["Clôture des journaux","Traitement qui rend les écritures d'une période non modifiables."],
  ["CMUP","Coût moyen unitaire pondéré, recalculé à chaque entrée en stock."],
  ["Code lettrage","Lettres (AA, AB…) qui relient une facture à son règlement."],
  ["Compte collectif","Compte général (411, 401) qui totalise les comptes tiers."],
  ["Compte tiers","Compte auxiliaire d'un client, fournisseur ou salarié, rattaché à un collectif."],
  ["Contrepartie automatique","Option des journaux de trésorerie qui génère la ligne de banque."],
  ["DSF","Déclaration statistique et fiscale : dépôt annuel des états financiers auprès de l'administration fiscale."],
  ["Échéancier","Liste des échéances non lettrées par date."],
  ["Extourne","Écriture inverse d'une écriture existante, pour l'annuler ou la reporter."],
  ["FAE","Facture à établir (418) : produit de l'exercice non encore facturé."],
  ["FIFO / PEPS","Premier entré, premier sorti : méthode de valorisation des sorties de stock."],
  ["FNP","Facture non parvenue (408) : charge de l'exercice dont la facture n'est pas reçue."],
  ["Grand livre","Détail de toutes les écritures, compte par compte."],
  ["HAO","Hors activités ordinaires : opérations exceptionnelles enregistrées en classe 8 (cessions, pénalités…)."],
  ["Intangibilité","Interdiction de modifier une écriture validée : on corrige par une nouvelle écriture."],
  ["Lettrage","Rapprochement des écritures qui se compensent sur un compte (facture et règlement)."],
  ["Mise à jour comptable","Transfert des factures de la gestion commerciale vers la comptabilité."],
  ["Mise en sommeil","Désactivation d'un compte, journal ou tiers sans perte de l'historique."],
  ["Modèle de règlement","Mode et échelonnement de paiement affectés à un tiers."],
  ["Modèle de saisie","Écriture type réutilisable pour les opérations récurrentes."],
  ["Nature de compte","Catégorie Sage d'un compte (client, banque, charge…) qui pilote son comportement."],
  ["Notes annexes","État financier SYSCOHADA qui détaille et explique le bilan et le compte de résultat."],
  ["Objets métiers","Kit de développement Sage pour écrire dans la base en respectant les règles de gestion."],
  ["OHADA","Organisation pour l'harmonisation en Afrique du droit des affaires, dont l'Acte uniforme fixe le SYSCOHADA."],
  ["PCA","Produit constaté d'avance (477) : produit facturé qui concerne l'exercice suivant."],
  ["Pièce","Ensemble de lignes équilibrées issues d'un même document."],
  ["Pointage","Marquage des écritures bancaires retrouvées sur le relevé lors du rapprochement."],
  ["Rapprochement bancaire","Justification de l'écart entre le compte 521 et le relevé bancaire."],
  ["Report à nouveau (type)","Solde, Détail ou Aucun : façon dont un compte est repris à l'ouverture."],
  ["Section d'attente","Section analytique qui reçoit les montants non ventilés."],
  ["SMT","Système minimal de trésorerie : régime simplifié réservé aux très petites entités."],
  ["Souche","Série de numérotation des documents commerciaux."],
  ["SYSCOHADA révisé","Système comptable OHADA en vigueur depuis 2018 (entités) et 2019 (comptes consolidés)."],
  ["TFT","Tableau des flux de trésorerie, l'un des quatre états financiers du système normal."],
  ["Transformer","Fonction qui fait passer un document commercial à l'étape suivante."]
];
export default SAGE;
