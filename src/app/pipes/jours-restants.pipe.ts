import { Pipe, PipeTransform } from '@angular/core';
import { joursAvant } from '../utils/date.utils';

/**
 * Pipe personnalisé (F11) : transforme une date limite en texte lisible.
 *
 *   {{ '2026-12-31' | joursRestants }}  →  « Expire dans 39 jours »
 *   {{ '2026-11-01' | joursRestants }}  →  « Expirée »
 *
 * Le second paramètre (optionnel) fixe la date de référence, ce qui rend le pipe testable.
 */
@Pipe({ name: 'joursRestants' })
export class JoursRestantsPipe implements PipeTransform {
  transform(dateLimite: string | null | undefined, reference: Date = new Date()): string {
    if (!dateLimite) {
      return '';
    }
    const jours = joursAvant(dateLimite, reference);
    if (Number.isNaN(jours)) {
      return '';
    }
    if (jours < 0) {
      return 'Expirée';
    }
    if (jours === 0) {
      return "Expire aujourd'hui";
    }
    if (jours === 1) {
      return 'Expire demain';
    }
    return `Expire dans ${jours} jours`;
  }
}
