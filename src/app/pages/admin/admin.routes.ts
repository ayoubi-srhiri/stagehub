import { Routes } from '@angular/router';
import { unsavedChangesGuard } from '../../guards/unsaved-changes.guard';

/**
 * Routes de l'administration, chargées en différé (lazy loading, bonus §5.3).
 * Le bundle correspondant n'est téléchargé qu'après le passage de `adminGuard`.
 */
export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./dashboard/dashboard.component').then((m) => m.DashboardComponent),
    title: 'Tableau de bord — StageHub',
  },
  {
    path: 'offres',
    loadComponent: () =>
      import('./admin-offres/admin-offres.component').then((m) => m.AdminOffresComponent),
    title: 'Gestion des offres — StageHub',
  },
  {
    path: 'offres/nouvelle',
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () =>
      import('./offre-form/offre-form.component').then((m) => m.OffreFormComponent),
    title: 'Nouvelle offre — StageHub',
  },
  {
    path: 'offres/:id/modifier',
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () =>
      import('./offre-form/offre-form.component').then((m) => m.OffreFormComponent),
    title: "Modifier l'offre — StageHub",
  },
  {
    path: 'candidatures',
    loadComponent: () =>
      import('./admin-candidatures/admin-candidatures.component').then(
        (m) => m.AdminCandidaturesComponent,
      ),
    title: 'Candidatures — StageHub',
  },
];
