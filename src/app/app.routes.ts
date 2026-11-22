import { Routes } from '@angular/router';
import { adminGuard } from './guards/admin.guard';
import { authGuard, guestGuard } from './guards/auth.guard';
import { etudiantGuard } from './guards/etudiant.guard';
import { unsavedChangesGuard } from './guards/unsaved-changes.guard';
import { HomeComponent } from './pages/home/home.component';
import { OffresComponent } from './pages/offres/offres.component';

/**
 * Carte de navigation de StageHub.
 * - Espace public : accueil, offres, détail, connexion.
 * - Espace étudiant : postuler, mes candidatures, favoris (authGuard + etudiantGuard).
 * - Espace administrateur : chargé en différé (lazy loading) et protégé par adminGuard.
 */
export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'StageHub — Accueil' },
  { path: 'offres', component: OffresComponent, title: 'Offres de stage — StageHub' },
  {
    path: 'offres/:id',
    loadComponent: () =>
      import('./pages/offre-detail/offre-detail.component').then((m) => m.OffreDetailComponent),
    title: "Détail de l'offre — StageHub",
  },
  {
    path: 'offres/:id/postuler',
    canActivate: [authGuard, etudiantGuard],
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () =>
      import('./pages/postuler/postuler.component').then((m) => m.PostulerComponent),
    title: 'Postuler — StageHub',
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent),
    title: 'Connexion — StageHub',
  },
  {
    path: 'mes-candidatures',
    canActivate: [authGuard, etudiantGuard],
    loadComponent: () =>
      import('./pages/mes-candidatures/mes-candidatures.component').then(
        (m) => m.MesCandidaturesComponent,
      ),
    title: 'Mes candidatures — StageHub',
  },
  {
    path: 'favoris',
    canActivate: [authGuard, etudiantGuard],
    loadComponent: () =>
      import('./pages/favoris/favoris.component').then((m) => m.FavorisComponent),
    title: 'Mes favoris — StageHub',
  },
  {
    path: 'admin',
    canMatch: [adminGuard],
    loadChildren: () => import('./pages/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./pages/not-found/not-found.component').then((m) => m.NotFoundComponent),
    title: 'Page introuvable — StageHub',
  },
];
