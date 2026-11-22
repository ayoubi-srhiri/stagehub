import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

/**
 * Protège l'espace d'administration.
 * C'est un `CanMatchFn` : le code de l'admin (chargé en lazy loading) n'est même pas
 * téléchargé si l'utilisateur n'est pas administrateur.
 */
export const adminGuard: CanMatchFn = (_route, segments) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const notification = inject(NotificationService);

  if (!auth.isAuthenticated()) {
    notification.info('Connectez-vous avec un compte administrateur.');
    const returnUrl = '/' + segments.map((s) => s.path).join('/');
    return router.createUrlTree(['/login'], { queryParams: { returnUrl } });
  }
  if (!auth.isAdmin()) {
    notification.error("Accès réservé à l'administrateur.");
    return router.createUrlTree(['/offres']);
  }
  return true;
};
