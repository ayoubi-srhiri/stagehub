# StageHub — Éléments pour le rapport PDF (8 pages max.) et la soutenance

Ce document rassemble la matière du rapport demandé au § 9 de l'énoncé :
maquettes, routes, choix techniques, captures d'écran, répartition du travail.
Les sections marquées **À COMPLÉTER** dépendent du binôme et ne doivent pas être inventées.

---

## 1. Plan conseillé du rapport (8 pages)

| Page | Contenu |
| ---- | ------- |
| 1 | Page de garde : titre, binôme, module, enseignant, lien du dépôt Git, comptes de test |
| 2 | Contexte, acteurs, périmètre réalisé (tableau F1–F11 + bonus, § 2 ci-dessous) |
| 3 | Maquettes des écrans principaux (§ 3) |
| 4 | Carte des routes et guards (§ 4) |
| 5 | Architecture et choix techniques (§ 5) |
| 6–7 | Captures d'écran commentées (§ 6) |
| 8 | Répartition du travail, difficultés, déclaration d'usage de l'IA (§ 7–8) |

## 2. Checklist de conformité au cahier des charges

| Exigence | Statut | Preuve |
| -------- | ------ | ------ |
| F1 cartes, recherche, filtres ville/type, tri date | ✅ | `pages/offres` — vérifié dans le navigateur |
| F2 route `/offres/:id`, offre + entreprise, « Postuler » | ✅ | `pages/offre-detail` |
| F3 connexion, menus selon rôle, déconnexion | ✅ | `pages/login`, `components/navbar` |
| F4 lettre ≥ 100 car., conditions, pas de doublon | ✅ | `pages/postuler`, `CandidatureService.create` + test unitaire |
| F5 mes candidatures + badges couleur | ✅ | `pages/mes-candidatures`, `components/etat-badge` |
| F6 CRUD offres + confirmation de suppression | ✅ | `pages/admin/admin-offres`, `offre-form`, `confirm-dialog` |
| F7 toutes les candidatures + changement d'état | ✅ | `pages/admin/admin-candidatures` |
| F8 navbar, 404, chargement, erreurs HTTP | ✅ | `navbar`, `not-found`, intercepteurs, `page-state` |
| F9 favoris localStorage | ✅ | `FavorisService` |
| F10 tableau de bord | ✅ | `DashboardService`, `pages/admin/dashboard` |
| F11 pipe `joursRestants` | ✅ | `pipes/jours-restants.pipe.ts` |
| Bonus graphique | ✅ | Chart.js, `components/chart` |
| Bonus lazy loading admin | ✅ | `loadChildren` + `canMatch` |
| Bonus pagination | ✅ | `MatPaginator` sur `/offres` |
| Bonus mode sombre | ✅ | `ThemeService` |
| Bonus tests (2 services + 1 composant) | ✅ | 4 services, 1 pipe, 2 composants — 38 tests |
| Bonus Docker + Nginx | ✅ image construite et testée (`docker compose up --build` : app sur :8080, API sur :3000, liste des offres et connexion admin vérifiées dans Chrome) | `Dockerfile`, `docker-compose.yml` |
| Angular ≥ 18 standalone | ✅ | Angular 20.3 |
| Material, responsive | ✅ | captures mobile/tablette |
| json-server port 3000, URL dans environment | ✅ | `environment.ts`, `npm run api` |
| Dossiers components/pages/services/models/guards/pipes | ✅ | `src/app` |
| Pas de HTTP dans les composants | ✅ | seuls les services injectent `HttpClient` |
| db.json ≥ 5 entreprises, 15 offres, 3 étudiants, 1 admin | ✅ | 6 / 18 / 3 / 1 + 10 candidatures |
| README (installation, lancement, comptes, captures) | ✅ | `README.md` |
| Tag v1.0 | **À FAIRE** à la livraison : `git tag -a v1.0 -m "Livraison StageHub"` |
| Dépôt partagé avec l'enseignant | **À FAIRE** par le binôme |

## 3. Maquettes (structure des écrans principaux)

L'énoncé demande des maquettes papier ou Figma. Les schémas ci-dessous donnent la structure à
reproduire ; les captures du § 6 peuvent servir de « maquette haute fidélité ».

**Liste des offres (F1)**

```
┌───────────────────────────────────────────────────────────────┐
│ [logo] StageHub   Accueil  Offres                [☾] [Se connecter] │
├───────────────────────────────────────────────────────────────┤
│  Offres de stage (bandeau dégradé)                            │
│ ┌───────────────────────────────────────────────────────────┐ │
│ │ [🔍 Rechercher…........] [Ville ▾] [Trier par ▾]           │ │
│ │ (Tous|PFE|Été|Alternance)          [◯ Masquer expirées]    │ │
│ └───────────────────────────────────────────────────────────┘ │
│ 18 offres trouvées                     [Réinitialiser filtres] │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐                        │
│ │logo Entr.♡│ │          │ │          │  ← carte d'offre       │
│ │Titre      │ │   ...    │ │   ...    │                        │
│ │PFE·Ville·6m│ │          │ │          │                        │
│ │compétences│ │          │ │          │                        │
│ │Expire dans│ │          │ │          │                        │
│ └──────────┘ └──────────┘ └──────────┘                        │
│                         Éléments par page [9▾]  1–9 sur 18 < > │
└───────────────────────────────────────────────────────────────┘
```

**Détail d'une offre (F2)** : colonne principale (en-tête logo + titre + pastilles, description,
compétences, à propos de l'entreprise) ; colonne latérale fixe (échéance colorée, résumé,
bouton Postuler / état de la candidature / favori) ; offres similaires en bas.

**Postuler (F4)** : rappel de l'offre ; identité de l'étudiant ; zone de texte avec compteur et
barre de progression jusqu'à 100 caractères ; case « J'accepte les conditions » ; boutons Annuler /
Envoyer.

**Tableau de bord (F10)** : 4 indicateurs en ligne ; grille 2×2 : candidatures par état
(barres + badges), offres les plus demandées (barres horizontales + classement),
répartition par type, dernières candidatures.

## 4. Routes et guards

Voir la section « Carte des routes » du README (tableau + schéma). Points à expliquer :

- `authGuard` (`CanActivateFn`) redirige vers `/login?returnUrl=…` ; après connexion on revient à la page demandée ;
- `etudiantGuard` empêche l'admin de postuler ; `guestGuard` empêche un utilisateur connecté de revoir `/login` ;
- `adminGuard` est un **`CanMatchFn`** : pour un non-admin, le code de l'admin n'est même pas téléchargé (lazy loading) ;
- `unsavedChangesGuard` (`CanDeactivateFn`) : confirmation avant de quitter un formulaire modifié ;
- la route `**` affiche la page 404 ; une offre inexistante (`/offres/999`) affiche « Offre introuvable ».

## 5. Choix techniques

Voir le tableau « Choix techniques » du README. Arguments utiles en soutenance :

1. **json-server 0.17.4 et non 1.0 bêta** : la v1 génère des ids texte et ne gère plus `_expand` comme
   l'annexe ; la 0.17 garde des ids numériques et supprime automatiquement les candidatures d'une offre supprimée.
2. **Double vérification anti-doublon** : la page vérifie à l'ouverture, **et** `CandidatureService.create`
   revérifie juste avant le POST (cas de deux onglets ouverts). Testé unitairement.
3. **Signals** : `computed` pour les listes filtrées et paginées, `linkedSignal` pour recharger les favoris
   quand l'utilisateur change, `input()` / `output()` pour les composants.
4. **Intercepteurs** : `loadingInterceptor` (barre de progression globale) et `errorInterceptor`
   (message français unique, ex. « Impossible de joindre l'API… json-server… port 3000 »).
5. **Accessibilité des couleurs** : les couleurs des états sont imposées (bleu/orange/vert/rouge) ;
   vert et rouge sont peu distinguables pour les daltoniens, donc chaque badge porte aussi une **icône et un
   libellé**, et le graphique utilise des barres étiquetées plutôt qu'un camembert.

## 6. Captures d'écran (dossier `docs/captures`)

Générées automatiquement pendant la vérification de bout en bout (Chrome, 1366×860 et 390×844)
par le script [`e2e-verification.mjs`](e2e-verification.mjs) (40 vérifications : F1 à F11, guards,
mode sombre, responsive). Pour le relancer, application démarrée (`npm start`) :

```powershell
npm install --no-save playwright-core
node docs/e2e-verification.mjs docs/captures
npm run reset-db   # le script crée/modifie des données
```

| Fichier | Écran | Fonctionnalité |
| ------- | ----- | -------------- |
| 01-accueil.png | Accueil | page publique |
| 02-liste-offres.png | Liste des offres | F1, pagination |
| 03-filtres.png | Filtres PFE + Rabat | F1 |
| 04-detail-offre.png | Détail offre 1 | F2, F11 |
| 05-page-404.png | 404 | F8 |
| 06-login-validation.png | Erreurs de validation | F3 |
| 07-mes-candidatures.png | Mes candidatures (Sara) | F5 |
| 08-favoris.png | Favoris | F9 |
| 09-postuler-validation.png | Validation de la lettre | F4 |
| 10-dashboard-admin.png | Tableau de bord | F10, graphiques |
| 11-formulaire-offre.png | Création d'offre + aperçu | F6 |
| 12-gestion-offres.png | Tableau des offres | F6 |
| 13-lettre-dialog.png | Lecture d'une lettre | F7 |
| 14-candidatures-admin.png | Traitement des candidatures | F7 |
| 15-dashboard-sombre.png / 16-offres-sombre.png | Mode sombre | bonus |
| 17–21-mobile-*.png | Mobile 390 px (accueil, offres, détail, login, menu) | responsive |
| 22-tablette-offres.png | Tablette 820 px | responsive |

Captures **à faire manuellement** (non automatisées) : la confirmation de suppression ouverte,
la snackbar « candidature envoyée », l'écran « déjà postulé », et le message d'erreur quand
json-server est arrêté (arrêter l'API puis recharger `/offres`).

## 7. Répartition du travail — À COMPLÉTER PAR LE BINÔME

L'énoncé note la contribution **visible dans l'historique Git**. Le code a été produit avec l'aide
d'un assistant IA depuis un seul poste : l'historique actuel ne reflète donc pas une répartition
entre deux personnes. Ne pas l'inventer. Suggestion honnête :

- chaque membre reprend une partie (ex. A : F1, F2, F9, F11, tests ; B : F3–F8, F10, admin, Docker),
  la relit, l'explique, l'améliore et **committe sous son propre nom** (`git config user.name "Prénom Nom"`) ;
- remplir le tableau avec ce qui a réellement été fait :

| Membre | Parties prises en charge | Commits |
| ------ | ------------------------ | ------- |
| … | … | … |
| … | … | … |

## 8. Déclaration d'usage de l'IA (obligatoire, § 11)

Texte proposé, à adapter :

> « Ce projet a été réalisé avec l'aide de l'assistant Claude (Anthropic) pour la génération initiale
> du code, des données de démonstration, des tests et de la documentation. Nous avons relu, exécuté
> et vérifié l'ensemble des fonctionnalités, et nous sommes en mesure d'expliquer chaque partie du code. »

## 9. Préparation de la soutenance (10 min de démo + 5 min de questions)

**Scénario de démonstration (≈ 10 min)** — penser à lancer `npm run reset-db` juste avant :

1. Visiteur : accueil → recherche « angular » → filtres → pagination → détail → « Postuler » redirige vers la connexion.
2. Sara : connexion (retour automatique), favoris (cœur + rechargement), offre expirée, candidature
   (lettre trop courte → erreurs → lettre valide), puis « déjà postulé », mes candidatures.
3. Admin : tableau de bord, création d'offre (date invalide, aperçu), modification, suppression confirmée,
   changement d'état d'une candidature → vérifier côté Sara que le badge a changé.
4. Mode sombre, affichage mobile (outils développeur), page 404, arrêt de json-server → message d'erreur.

**Questions probables et fichiers à connaître**

| Question | Où regarder |
| -------- | ----------- |
| Comment empêchez-vous la double candidature ? | `candidature.service.ts` (`create`), `postuler.component.ts` |
| Différence `CanActivate` / `CanMatch` ? | `admin.guard.ts`, `app.routes.ts` |
| Comment le menu change selon le rôle ? | `navbar.component.ts` (`liens` = `computed`) |
| Qu'est-ce qu'un signal / `computed` ? | `offres.component.ts` (`filtrees`, `pageCourante`) |
| Comment fonctionne le pipe ? | `jours-restants.pipe.ts` + son test |
| Validateur personnalisé ? | `utils/validators.ts` (`texteMinimum`, `dateApres`) |
| Où sont gérées les erreurs HTTP ? | `interceptors/error.interceptor.ts`, `page-state.component.ts` |
| Comment sont stockés les favoris ? | `favoris.service.ts` (clé `stagehub.favoris.<id>`) |
| Pourquoi le lazy loading ? | `admin.routes.ts`, sortie de `ng build` (chunks séparés) |
