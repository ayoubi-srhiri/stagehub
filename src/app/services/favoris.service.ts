import { Injectable, computed, inject, linkedSignal } from '@angular/core';
import { AuthService } from './auth.service';

export const FAVORIS_KEY_PREFIX = 'stagehub.favoris.';

/**
 * Favoris de l'étudiant connecté (F9), persistés dans le localStorage.
 * Une clé distincte par utilisateur : chaque étudiant retrouve ses propres favoris.
 *
 * `linkedSignal` recharge automatiquement la liste quand l'utilisateur connecté change
 * (connexion / déconnexion) tout en restant modifiable localement.
 */
@Injectable({ providedIn: 'root' })
export class FavorisService {
  private readonly auth = inject(AuthService);

  private readonly ids = linkedSignal<number[]>(() => this.charger(this.auth.currentUser()?.id));

  /** Identifiants des offres favorites. */
  readonly favoris = this.ids.asReadonly();
  readonly count = computed(() => this.ids().length);

  isFavori(offreId: number): boolean {
    return this.ids().includes(offreId);
  }

  /** Ajoute ou retire une offre ; renvoie `true` si l'offre est désormais en favori. */
  toggle(offreId: number): boolean {
    const userId = this.auth.currentUser()?.id;
    if (userId === undefined) {
      return false;
    }
    const estFavori = this.isFavori(offreId);
    const nouveaux = estFavori ? this.ids().filter((id) => id !== offreId) : [...this.ids(), offreId];
    this.ids.set(nouveaux);
    localStorage.setItem(FAVORIS_KEY_PREFIX + userId, JSON.stringify(nouveaux));
    return !estFavori;
  }

  private charger(userId: number | undefined): number[] {
    if (userId === undefined) {
      return [];
    }
    try {
      const brut = localStorage.getItem(FAVORIS_KEY_PREFIX + userId);
      const valeur: unknown = brut ? JSON.parse(brut) : [];
      return Array.isArray(valeur) ? valeur.filter((v): v is number => typeof v === 'number') : [];
    } catch {
      return [];
    }
  }
}
