import { Injectable, computed, signal } from '@angular/core';

/** Compte les requêtes HTTP en cours pour afficher la barre de chargement globale (F8). */
@Injectable({ providedIn: 'root' })
export class LoadingService {
  private readonly enCours = signal(0);

  readonly isLoading = computed(() => this.enCours() > 0);

  start(): void {
    this.enCours.update((n) => n + 1);
  }

  stop(): void {
    this.enCours.update((n) => Math.max(0, n - 1));
  }
}
