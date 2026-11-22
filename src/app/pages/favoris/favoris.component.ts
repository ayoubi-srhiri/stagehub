import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { OffreCardComponent } from '../../components/offre-card/offre-card.component';
import { PageHeaderComponent } from '../../components/page-header/page-header.component';
import { PageStateComponent } from '../../components/page-state/page-state.component';
import { Offre } from '../../models';
import { FavorisService } from '../../services/favoris.service';
import { NotificationService } from '../../services/notification.service';
import { OffreService } from '../../services/offre.service';
import { messageErreur } from '../../utils/api-error';

/** F9 — Offres favorites de l'étudiant (identifiants conservés dans le localStorage). */
@Component({
  selector: 'app-favoris',
  imports: [
    RouterLink,
    MatButtonModule,
    MatIconModule,
    OffreCardComponent,
    PageHeaderComponent,
    PageStateComponent,
  ],
  template: `
    <div class="container page">
      <app-page-header
        titre="Mes favoris"
        sousTitre="Les offres que vous avez mises de côté, enregistrées sur cet appareil."
        icone="favorite"
      />

      @if (loading()) {
        <app-page-state type="loading" titre="Chargement de vos favoris…" />
      } @else if (erreur()) {
        <app-page-state type="error" [message]="erreur()!" (retry)="charger()" />
      } @else if (offresFavorites().length === 0) {
        <app-page-state
          type="empty"
          icone="heart_plus"
          titre="Aucune offre en favori"
          message="Cliquez sur le cœur d'une offre pour la retrouver ici."
        >
          <a mat-flat-button routerLink="/offres">Parcourir les offres</a>
        </app-page-state>
      } @else {
        <p class="count">
          <strong>{{ offresFavorites().length }}</strong>
          {{ offresFavorites().length > 1 ? 'offres sauvegardées' : 'offre sauvegardée' }}
        </p>
        <div class="grid-cards">
          @for (offre of offresFavorites(); track offre.id) {
            <app-offre-card
              [offre]="offre"
              [afficherFavori]="true"
              [favori]="true"
              (favoriToggle)="retirer($event)"
            />
          }
        </div>
      }
    </div>
  `,
  styles: `
    .count {
      margin: 0 0 14px;
    }
  `,
})
export class FavorisComponent {
  private readonly offreService = inject(OffreService);
  private readonly notification = inject(NotificationService);
  readonly favoris = inject(FavorisService);

  readonly offres = signal<Offre[]>([]);
  readonly loading = signal(true);
  readonly erreur = signal<string | null>(null);

  /** Recalculé automatiquement dès qu'un favori est retiré (signals). */
  readonly offresFavorites = computed(() => {
    const ids = this.favoris.favoris();
    return this.offres().filter((o) => ids.includes(o.id));
  });

  constructor() {
    this.charger();
  }

  charger(): void {
    this.loading.set(true);
    this.erreur.set(null);
    this.offreService.getAll().subscribe({
      next: (offres) => {
        this.offres.set(offres);
        this.loading.set(false);
      },
      error: (err) => {
        this.erreur.set(messageErreur(err));
        this.loading.set(false);
      },
    });
  }

  retirer(offre: Offre): void {
    this.favoris.toggle(offre.id);
    this.notification.info(`« ${offre.titre} » retirée des favoris`);
  }
}
