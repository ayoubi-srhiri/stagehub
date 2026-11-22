import { DatePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { EtatCandidature, Offre } from '../../models';
import { JoursRestantsPipe } from '../../pipes/jours-restants.pipe';
import { joursAvant } from '../../utils/date.utils';
import { classeType } from '../../utils/text.utils';
import { EntrepriseLogoComponent } from '../entreprise-logo/entreprise-logo.component';
import { EtatBadgeComponent } from '../etat-badge/etat-badge.component';

/** Nombre maximal de compétences affichées sur la carte. */
const MAX_COMPETENCES = 3;

/** Carte d'offre réutilisable (liste des offres, favoris, accueil, offres similaires). */
@Component({
  selector: 'app-offre-card',
  imports: [
    RouterLink,
    DatePipe,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    JoursRestantsPipe,
    EntrepriseLogoComponent,
    EtatBadgeComponent,
  ],
  templateUrl: './offre-card.component.html',
  styleUrl: './offre-card.component.scss',
})
export class OffreCardComponent {
  readonly offre = input.required<Offre>();
  /** Affiche le bouton favori (étudiant connecté uniquement). */
  readonly afficherFavori = input(false);
  readonly favori = input(false);
  /** État de la candidature de l'étudiant pour cette offre, s'il a déjà postulé. */
  readonly etatCandidature = input<EtatCandidature | undefined>();

  readonly favoriToggle = output<Offre>();

  readonly classeType = computed(() => classeType(this.offre().type));
  readonly jours = computed(() => joursAvant(this.offre().dateLimite));
  readonly classeEcheance = computed(() => {
    const j = this.jours();
    if (j < 0) return 'pill pill-expired';
    if (j <= 14) return 'pill pill-urgent';
    return 'pill pill-ok';
  });
  readonly competencesVisibles = computed(() => this.offre().competences.slice(0, MAX_COMPETENCES));
  readonly competencesRestantes = computed(() =>
    Math.max(0, this.offre().competences.length - MAX_COMPETENCES),
  );
  readonly estNouvelle = computed(() => joursAvant(this.offre().datePublication) >= -7);

  basculerFavori(event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    this.favoriToggle.emit(this.offre());
  }
}
