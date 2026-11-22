import { inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { CanDeactivateFn } from '@angular/router';
import { confirmer } from '../components/confirm-dialog/confirm-dialog.component';

/** Contrat implémenté par les pages contenant un formulaire. */
export interface AvecFormulaire {
  aDesModificationsNonEnregistrees(): boolean;
}

/** Demande confirmation avant de quitter un formulaire modifié mais non enregistré. */
export const unsavedChangesGuard: CanDeactivateFn<AvecFormulaire> = (component) => {
  if (!component?.aDesModificationsNonEnregistrees()) {
    return true;
  }
  return confirmer(inject(MatDialog), {
    titre: 'Quitter sans enregistrer ?',
    message: 'Les informations saisies dans le formulaire seront perdues.',
    confirmer: 'Quitter la page',
    annuler: 'Rester',
    danger: true,
  });
};
