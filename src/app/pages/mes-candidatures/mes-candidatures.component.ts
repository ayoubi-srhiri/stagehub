import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { EntrepriseLogoComponent } from '../../components/entreprise-logo/entreprise-logo.component';
import { EtatBadgeComponent } from '../../components/etat-badge/etat-badge.component';
import { PageHeaderComponent } from '../../components/page-header/page-header.component';
import { PageStateComponent } from '../../components/page-state/page-state.component';
import { Candidature, ETATS_CANDIDATURE, EtatCandidature } from '../../models';
import { AuthService } from '../../services/auth.service';
import { CandidatureService } from '../../services/candidature.service';
import { messageErreur } from '../../utils/api-error';
import { normaliser } from '../../utils/text.utils';

interface Etape {
  libelle: string;
  statut: 'fait' | 'courant' | 'refuse' | 'avenir';
}

/** F5 — Candidatures de l'étudiant connecté, avec badge de couleur selon l'état. */
@Component({
  selector: 'app-mes-candidatures',
  imports: [
    RouterLink,
    DatePipe,
    MatButtonModule,
    MatIconModule,
    EtatBadgeComponent,
    EntrepriseLogoComponent,
    PageHeaderComponent,
    PageStateComponent,
  ],
  templateUrl: './mes-candidatures.component.html',
  styleUrl: './mes-candidatures.component.scss',
})
export class MesCandidaturesComponent {
  private readonly candidatureService = inject(CandidatureService);
  private readonly auth = inject(AuthService);

  readonly etats = ETATS_CANDIDATURE;
  readonly candidatures = signal<Candidature[]>([]);
  readonly loading = signal(true);
  readonly erreur = signal<string | null>(null);
  readonly filtre = signal<EtatCandidature | null>(null);

  readonly compteurs = computed(() => {
    const c = Object.fromEntries(this.etats.map((e) => [e, 0])) as Record<EtatCandidature, number>;
    for (const cand of this.candidatures()) c[cand.etat]++;
    return c;
  });

  readonly affichees = computed(() => {
    const f = this.filtre();
    return f ? this.candidatures().filter((c) => c.etat === f) : this.candidatures();
  });

  constructor() {
    this.charger();
  }

  charger(): void {
    const user = this.auth.currentUser();
    if (!user) return;
    this.loading.set(true);
    this.erreur.set(null);
    this.candidatureService.getByUser(user.id).subscribe({
      next: (liste) => {
        this.candidatures.set(liste);
        this.loading.set(false);
      },
      error: (err) => {
        this.erreur.set(messageErreur(err));
        this.loading.set(false);
      },
    });
  }

  basculerFiltre(etat: EtatCandidature): void {
    this.filtre.update((f) => (f === etat ? null : etat));
  }

  classeEtat(etat: EtatCandidature): string {
    return `stat etat-${normaliser(etat)}`;
  }

  /** Frise : Envoyée → Entretien → Décision. */
  etapes(etat: EtatCandidature): Etape[] {
    switch (etat) {
      case 'Envoyée':
        return [
          { libelle: 'Envoyée', statut: 'courant' },
          { libelle: 'Entretien', statut: 'avenir' },
          { libelle: 'Décision', statut: 'avenir' },
        ];
      case 'Entretien':
        return [
          { libelle: 'Envoyée', statut: 'fait' },
          { libelle: 'Entretien', statut: 'courant' },
          { libelle: 'Décision', statut: 'avenir' },
        ];
      case 'Acceptée':
        return [
          { libelle: 'Envoyée', statut: 'fait' },
          { libelle: 'Entretien', statut: 'fait' },
          { libelle: 'Acceptée', statut: 'fait' },
        ];
      case 'Refusée':
        return [
          { libelle: 'Envoyée', statut: 'fait' },
          { libelle: 'Étude', statut: 'fait' },
          { libelle: 'Refusée', statut: 'refuse' },
        ];
    }
  }
}
