import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

/**
 * Réserve une page aux étudiants (postuler, mes candidatures, favoris).
 * À utiliser après `authGuard` qui gère le cas « non connecté ».
 */
export const etudiantGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  if (auth.isEtudiant()) {
    return true;
  }
  inject(NotificationService).error('Cette fonctionnalité est réservée aux étudiants.');
  return inject(Router).createUrlTree([auth.isAdmin() ? '/admin' : '/offres']);
};
