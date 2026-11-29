# StageHub — Gestion des offres de stage et des candidatures

**Mini-projet Advanced Front-end Dev · ESIN, 5e année Génie Logiciel · 2026–2027**  
**Binôme :** Salah Eddine Ayoubi et Mohamed Taha Srhiri  
**Enseignant :** Pr Y. El Bouzekri El Idrissi  
**Dépôt :** https://github.com/banouta-fartouta/stagehub

![Accueil](../captures/01-accueil.png)

## 1. Introduction

StageHub est une application monopage Angular 20 qui permet aux étudiants de consulter les offres de stage, de postuler et de suivre leurs candidatures. L'administrateur publie les offres, traite les candidatures et consulte des indicateurs. L'API REST est simulée par json-server sur le port 3000 ; il ne s'agit pas d'un serveur de production avec authentification réelle. La démonstration utilise 6 entreprises, 18 offres, 3 étudiants, 1 administrateur et 10 candidatures.

## 2. Fonctionnalités réalisées

| Réf. | Fonctionnalité | Preuve visuelle |
| --- | --- | --- |
| F1 | Cartes d'offres, recherche sans accents, filtres ville/type, tri et pagination | `02-liste-offres.png`, `03-filtres.png` |
| F2 | Détail d'une offre et de l'entreprise, bouton Postuler adapté | `04-detail-offre.png` |
| F3 | Connexion par formulaire réactif, navigation selon le rôle, déconnexion | `06-login-validation.png` |
| F4 | Candidature : lettre d'au moins 100 caractères hors espaces, conditions acceptées, doublon bloqué | `09-postuler-validation.png` |
| F5 | Candidatures de l'étudiant et badges d'état colorés, libellés et icônes | `07-mes-candidatures.png` |
| F6 | Création, modification, suppression confirmée des offres | `11-formulaire-offre.png`, `12-gestion-offres.png` |
| F7 | Liste et changement d'état des candidatures par l'admin | `14-candidatures-admin.png` |
| F8 | Barre de navigation, page 404, chargement et erreurs HTTP avec réessai | `05-page-404.png` |
| F9 | Favoris par étudiant, conservés dans localStorage | `08-favoris.png` |
| F10 | Tableau de bord : offres, candidatures par état, offres demandées, taux d'acceptation | `10-dashboard-admin.png` |
| F11 | Pipe `joursRestants` sur les cartes, détails et écrans admin | `04-detail-offre.png` |

## 3. Architecture et choix techniques

L'application utilise des composants **standalone** Angular 20, le routage Angular et des interfaces TypeScript strictes. Les dossiers `models/` décrivent les entités ; `services/` centralise les appels HTTP et l'état ; `guards/` contrôle l'accès ; `interceptors/` gère le chargement et les erreurs ; `pipes/` contient `joursRestants` ; `components/` regroupe les éléments réutilisables ; `pages/` contient les écrans, dont `pages/admin/`. Les filtres et listes réactives reposent sur **Signals** et `computed`. Angular Material 20 apporte le thème Material 3. Les formulaires utilisent Reactive Forms et des validateurs personnalisés.

| Accès | Routes principales | Contrôle |
| --- | --- | --- |
| Public | `/`, `/offres`, `/offres/:id`, `/login` | `guestGuard` évite de rouvrir la connexion après authentification |
| Étudiant | `/offres/:id/postuler`, `/mes-candidatures`, `/favoris` | `authGuard` + `etudiantGuard` ; `unsavedChangesGuard` sur le formulaire |
| Administrateur | `/admin`, `/admin/offres`, `/admin/offres/nouvelle`, `/admin/offres/:id/modifier`, `/admin/candidatures` | `adminGuard` (`CanMatch`) et chargement différé de l'espace admin |
| Erreur | `**` | Page 404 ; une offre inexistante affiche « Offre introuvable » |

`json-server` 0.17.4 conserve les identifiants numériques et prend en charge les relations utilisées. La session simulée et les favoris sont conservés dans `localStorage`, sans y stocker le mot de passe. Le service de candidature vérifie à nouveau l'absence de doublon avant le POST, même si la page l'a déjà vérifiée. Un intercepteur traduit les erreurs HTTP ; un autre affiche la barre de progression globale.

## 4. Écrans et parcours

![Liste des offres et pagination](../captures/02-liste-offres.png)
*F1 : recherche, filtres et pagination dans la liste publique.*

![Détail de l'offre](../captures/04-detail-offre.png)
*F2 et F11 : détail de l'offre et indication du délai restant.*

![Mes candidatures](../captures/07-mes-candidatures.png)
*F5 : suivi des candidatures avec un état lisible par couleur, icône et libellé.*

![Tableau de bord administrateur](../captures/10-dashboard-admin.png)
*F10 : indicateurs et graphiques Chart.js pour l'administration.*

![Gestion des candidatures](../captures/14-candidatures-admin.png)
*F7 : traitement des candidatures par l'administrateur.*

## 5. Bonus et vérification

Le tableau de bord affiche des graphiques **Chart.js**. L'espace admin est chargé à la demande (`loadChildren` et `CanMatch`). L'application ajoute la pagination, un mode sombre mémorisé, un affichage responsive (mobile 390 px et tablette 820 px) et un déploiement Docker à deux services : application compilée servie par Nginx et API json-server. Les captures `15-dashboard-sombre.png`, `18-mobile-offres.png` et `22-tablette-offres.png` illustrent ces finitions.

La compilation de production a réussi. La commande `npm run test:ci` a donné **38 tests réussis sur 38** : authentification, candidatures et refus des doublons avant POST, favoris, indicateurs du dashboard, pipe `joursRestants`, badge, carte d'offre et shell de l'application. Les captures proviennent de la vérification dans Chrome décrite dans `docs/RAPPORT-ELEMENTS.md`.

## 6. Répartition, usage de l'IA et conclusion

| Membre | Parties prises en charge |
| --- | --- |
| Salah Eddine Ayoubi | F1, F2, F9, F11, tests unitaires |
| Mohamed Taha Srhiri | F3 à F8, F10, espace admin, Docker |

**Déclaration d'usage de l'IA.** Ce projet a été réalisé avec l'aide de l'assistant Claude (Anthropic) pour la génération initiale du code, des données de démonstration, des tests et de la documentation. Nous avons relu, exécuté et vérifié l'ensemble des fonctionnalités, et nous sommes en mesure d'expliquer chaque partie du code.

StageHub couvre les fonctionnalités F1 à F11 et les bonus détaillés dans le README. La démonstration se déroule avec les comptes `sara@esin.ma / 1234` et `admin@esin.ma / admin`. Une évolution ultérieure serait de remplacer l'API et la connexion simulées par un véritable back-end avec contrôle d'accès côté serveur ; cette évolution n'est pas incluse dans le projet livré.
