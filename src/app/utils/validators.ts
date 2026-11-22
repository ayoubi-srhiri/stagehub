import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Longueur minimale calculée SANS les espaces de début/fin :
 * 100 espaces ne constituent pas une lettre de motivation valide.
 */
export function texteMinimum(min: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const brut = typeof control.value === 'string' ? control.value : '';
    if (brut.length === 0) {
      return null; // champ vide : laissé à Validators.required
    }
    const valeur = brut.trim();
    return valeur.length < min ? { texteMinimum: { requis: min, actuel: valeur.length } } : null;
  };
}

/** Le tableau (ex. liste de compétences) doit contenir au moins `min` éléments. */
export function auMoins(min: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const valeur = control.value;
    const taille = Array.isArray(valeur) ? valeur.length : 0;
    return taille < min ? { auMoins: { requis: min, actuel: taille } } : null;
  };
}

/** Validateur de groupe : la date `fin` doit être postérieure à la date `debut`. */
export function dateApres(debut: string, fin: string): ValidatorFn {
  return (groupe: AbstractControl): ValidationErrors | null => {
    const d = groupe.get(debut)?.value as string | null;
    const f = groupe.get(fin)?.value as string | null;
    if (!d || !f) {
      return null;
    }
    return f <= d ? { dateApres: true } : null;
  };
}
