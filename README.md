# StageHub — Gestion des offres de stage et des candidatures

Application web monopage (SPA) développée avec **Angular 20** dans le cadre du mini-projet
*Advanced Front-end Dev* (ESIN — 5ᵉ année Génie Logiciel, 2026–2027).

Les étudiants consultent les offres de stage des entreprises partenaires, postulent en ligne et
suivent l'état de leurs candidatures ; l'administrateur gère les offres, traite les candidatures
et suit l'activité depuis un tableau de bord. Les données sont servies par une API REST simulée
avec **json-server** (aucun back-end réel).

![Accueil](docs/captures/01-accueil.png)

---

## Sommaire

1. [Prérequis](#prérequis)
2. [Installation et lancement](#installation-et-lancement)
3. [Comptes de démonstration](#comptes-de-démonstration)
4. [Fonctionnalités](#fonctionnalités)
5. [Carte des routes](#carte-des-routes)
6. [Architecture](#architecture)
7. [Choix techniques](#choix-techniques)
8. [Tests](#tests)
9. [Docker](#docker-bonus)
10. [Captures d'écran](#captures-décran)

---

## Prérequis

| Outil   | Version testée |
| ------- | -------------- |
| Node.js | 24.11 (≥ 20.19 requis par Angular 20) |
| npm     | 11.6 |
| Chrome  | pour les tests unitaires (Karma) |

L'Angular CLI global n'est **pas** nécessaire : les scripts utilisent la version locale du projet.

## Installation et lancement

```powershell
git clone <url-du-depot>
cd stagehub
npm install
npm start
```

`npm start` lance **en parallèle** :

- l'API json-server sur **http://localhost:3000** (fichier `db.json`) ;
- l'application Angular sur **http://localhost:4200**.

| Script             | Rôle |
| ------------------ | ---- |
| `npm start`        | API + application (via `concurrently`) |
| `npm run api`      | json-server seul : `json-server --watch db.json --port 3000` |
| `npm run web`      | serveur de développement Angular seul |
| `npm run build`    | build de production dans `dist/stagehub` |
| `npm test`         | tests unitaires (Karma, mode watch) |
| `npm run test:ci`  | tests unitaires une seule fois, Chrome headless |
| `npm run reset-db` | restaure les données de démonstration (`db.seed.json` → `db.json`) |

> Lancement équivalent à la consigne de l'énoncé : `npx json-server db.json --port 3000`
> (json-server 0.17.4 est installé en dépendance de développement).

L'URL de l'API est centralisée dans [`src/environments/environment.ts`](src/environments/environment.ts).

## Comptes de démonstration

| Rôle           | E-mail            | Mot de passe |
| -------------- | ----------------- | ------------ |
| Étudiante      | `sara@esin.ma`    | `1234` |
| Étudiant       | `youssef@esin.ma` | `1234` |
| Étudiante      | `imane@esin.ma`   | `1234` |
| Administrateur | `admin@esin.ma`   | `admin` |

La page de connexion propose aussi deux boutons de remplissage rapide (étudiante / admin).

Données fournies : **6 entreprises, 18 offres** (dont 2 expirées), **3 étudiants, 1 administrateur,
10 candidatures** couvrant les quatre états.

## Fonctionnalités

### Obligatoires

| Id | Fonctionnalité | Où |
| -- | -------------- | -- |
| F1 | Liste des offres en cartes, recherche par mot-clé (multi-mots, insensible aux accents), filtres ville et type, tri par date de publication | `/offres` |
| F2 | Détail d'une offre (route paramétrée `/offres/:id`), entreprise, bouton « Postuler » adapté au contexte | `/offres/:id` |
| F3 | Connexion (formulaire réactif), menus et boutons différents selon le rôle, déconnexion | `/login`, navbar |
| F4 | Formulaire de candidature : lettre ≥ 100 caractères (espaces exclus), acceptation des conditions, **double candidature impossible** | `/offres/:id/postuler` |
| F5 | Mes candidatures avec badge coloré par état (Envoyée bleu, Entretien orange, Acceptée vert, Refusée rouge) | `/mes-candidatures` |
| F6 | Ajout, modification, suppression d'offres (formulaire réactif) avec **confirmation avant suppression** | `/admin/offres` |
| F7 | Liste de toutes les candidatures, changement d'état | `/admin/candidatures` |
| F8 | Barre de navigation, page 404, barre de chargement globale, messages d'erreur HTTP avec bouton « Réessayer » | partout |

### Attendues

| Id  | Fonctionnalité | Où |
| --- | -------------- | -- |
| F9  | Favoris de l'étudiant conservés dans le `localStorage` (une clé par utilisateur) | cœur sur les cartes, `/favoris` |
| F10 | Tableau de bord : nombre d'offres, candidatures par état, offres les plus demandées, taux d'acceptation | `/admin` |
| F11 | Pipe personnalisé `joursRestants` : « Expire dans 5 jours », « Expire demain », « Expirée » | cartes, détail, admin |

### Bonus (§ 5.3)

- **Graphiques Chart.js** dans le tableau de bord (candidatures par état, offres les plus demandées) ;
- **Lazy loading** : tout l'espace admin est chargé à la demande (`loadChildren`) et protégé par un `CanMatch` ;
- **Pagination** de la liste des offres (et des tableaux admin) ;
- **Mode sombre** mémorisé, sans flash au chargement ;
- **Tests unitaires** : 4 services, le pipe, 2 composants (38 tests) ;
- **Docker** : image multi-étapes servie par Nginx + `docker-compose` avec json-server.

### Autres finitions

- Garde `CanDeactivate` : confirmation avant de quitter un formulaire modifié ;
- Aperçu en direct de la carte pendant la saisie d'une offre ;
- Validateur croisé « date limite postérieure à la date de publication » ;
- Squelettes de chargement, snackbars de succès / erreur, états vides illustrés ;
- Interface entièrement en français (dates, paginateur), accessible au clavier, responsive (mobile 390 px, tablette, desktop).

## Carte des routes

| Route | Composant | Accès |
| ----- | --------- | ----- |
| `/` | `HomeComponent` | public |
| `/offres` | `OffresComponent` | public |
| `/offres/:id` | `OffreDetailComponent` (lazy) | public |
| `/offres/:id/postuler` | `PostulerComponent` (lazy) | `authGuard` + `etudiantGuard`, `unsavedChangesGuard` |
| `/login` | `LoginComponent` (lazy) | `guestGuard` (déjà connecté → redirection) |
| `/mes-candidatures` | `MesCandidaturesComponent` (lazy) | `authGuard` + `etudiantGuard` |
| `/favoris` | `FavorisComponent` (lazy) | `authGuard` + `etudiantGuard` |
| `/admin` | `DashboardComponent` | `adminGuard` (CanMatch) — module lazy `ADMIN_ROUTES` |
| `/admin/offres` | `AdminOffresComponent` | admin |
| `/admin/offres/nouvelle` | `OffreFormComponent` | admin, `unsavedChangesGuard` |
| `/admin/offres/:id/modifier` | `OffreFormComponent` | admin, `unsavedChangesGuard` |
| `/admin/candidatures` | `AdminCandidaturesComponent` | admin |
| `**` | `NotFoundComponent` | public (404) |

```
                 ┌──────────── public ────────────┐
   /  ──►  /offres  ──►  /offres/:id  ──► /login?returnUrl=…
                               │
                     [étudiant connecté]
                               ▼
               /offres/:id/postuler ──► /mes-candidatures
                          /favoris

   [admin]  /admin ──► /admin/offres ──► /admin/offres/nouvelle
                 │                  └──► /admin/offres/:id/modifier
                 └──► /admin/candidatures
```

## Architecture

```
src/app/
├── models/          user.ts, entreprise.ts, offre.ts, candidature.ts, dashboard.ts
├── services/        auth, offre, entreprise, candidature, favoris, dashboard,
│                    theme, notification, loading (+ *.spec.ts)
├── guards/          auth.guard.ts (authGuard, guestGuard), admin.guard.ts,
│                    etudiant.guard.ts, unsaved-changes.guard.ts
├── interceptors/    loading.interceptor.ts, error.interceptor.ts
├── pipes/           jours-restants.pipe.ts (+ spec)
├── components/      navbar, footer, offre-card, etat-badge, entreprise-logo,
│                    page-header, page-state, stat-card, chart, confirm-dialog
├── pages/           home, offres, offre-detail, login, postuler, mes-candidatures,
│                    favoris, not-found, admin/{dashboard, admin-offres, offre-form,
│                    admin-candidatures, admin.routes.ts}
├── utils/           dates, validateurs, normalisation de texte, erreurs, paginateur FR
├── app.routes.ts    carte des routes
└── app.config.ts    providers (router, HttpClient + intercepteurs, locale fr-FR, Material)
```

Principes respectés :

- **Aucun appel HTTP dans les composants** : tout passe par les services (`OffreService`, `CandidatureService`…) ;
- **Composants standalone** uniquement, nouveau control flow (`@if`, `@for`, `@switch`) ;
- **Signals** pour l'état (`signal`, `computed`, `linkedSignal`, `input`, `output`, `toSignal`) ;
- **Interfaces TypeScript** pour chaque entité, mode `strict` activé.

## Choix techniques

| Sujet | Choix | Justification |
| ----- | ----- | ------------- |
| Framework | Angular 20.3 (standalone) | ≥ 18 exigé ; version stable compatible avec le CLI installé |
| UI | Angular Material 20 (thème Material 3) | composants accessibles, `color-scheme` natif pour le mode sombre |
| État | Signals + services injectables | état simple, réactif, sans bibliothèque externe |
| Formulaires | Reactive Forms + validateurs personnalisés | `texteMinimum`, `auMoins`, `dateApres` (validateur de groupe) |
| API | json-server **0.17.4** | ids numériques (comme l'annexe), `_expand`, `_sort`, suppression en cascade des candidatures |
| Filtres F1 | côté client (`computed`) | 18 offres : réactivité instantanée, recherche sans accents |
| Session | `localStorage` (sans mot de passe) | authentification simulée demandée par l'énoncé |
| Graphiques | Chart.js 4, enveloppé dans `ChartComponent` | pas de dépendance à ng2-charts ; chargé seulement dans le chunk admin |
| Polices / icônes | Inter + Material Symbols installés via npm | fonctionnement hors ligne le jour de la soutenance |
| Erreurs HTTP | intercepteur → `ApiError` avec message français | un seul endroit pour traduire les erreurs |

## Tests

```powershell
npm run test:ci
```

| Fichier | Ce qui est vérifié |
| ------- | ------------------ |
| `auth.service.spec.ts` | requête `/users?email=`, rôles, mot de passe jamais stocké, erreurs, restauration de session |
| `candidature.service.spec.ts` | **refus des doublons sans POST**, PATCH d'état, rattachement des entreprises |
| `favoris.service.spec.ts` | ajout/retrait, persistance par utilisateur, données corrompues, déconnexion |
| `dashboard.service.spec.ts` | calcul des indicateurs F10 |
| `jours-restants.pipe.spec.ts` | toutes les formulations du pipe F11 |
| `etat-badge.component.spec.ts` | classe de couleur et libellé pour chaque état |
| `offre-card.component.spec.ts` | rendu, lien `/offres/:id`, favori, badge, offre expirée |
| `app.spec.ts` | shell de l'application |

Résultat : **38 tests, 38 succès**.

## Docker (bonus)

```powershell
docker compose up --build
```

- application servie par Nginx : http://localhost:8080
- API json-server : http://localhost:3000

Le `Dockerfile` compile l'application avec Node puis copie le résultat dans une image Nginx
(`nginx.conf` redirige toutes les routes vers `index.html` pour le routeur Angular).

## Captures d'écran

| | |
| - | - |
| ![Liste](docs/captures/02-liste-offres.png) | ![Détail](docs/captures/04-detail-offre.png) |
| ![Mes candidatures](docs/captures/07-mes-candidatures.png) | ![Tableau de bord](docs/captures/10-dashboard-admin.png) |
| ![Formulaire offre](docs/captures/11-formulaire-offre.png) | ![Mode sombre](docs/captures/15-dashboard-sombre.png) |

Toutes les captures (desktop, tablette, mobile) sont dans [`docs/captures`](docs/captures).

---

**Équipe** : Salah Eddine Ayoubi et Mohamed Taha Srhiri et Yassine Mounacir — Enseignant : Pr Y. El Bouzekri El Idrissi.
Usage d'outils d'IA : déclaré dans le rapport, conformément au § 11 de l'énoncé.
