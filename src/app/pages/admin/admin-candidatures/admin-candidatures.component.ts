import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { EtatBadgeComponent } from '../../../components/etat-badge/etat-badge.component';
import { PageHeaderComponent } from '../../../components/page-header/page-header.component';
import { PageStateComponent } from '../../../components/page-state/page-state.component';
import { Candidature, ETATS_CANDIDATURE, EtatCandidature } from '../../../models';
import { CandidatureService } from '../../../services/candidature.service';
import { NotificationService } from '../../../services/notification.service';
import { messageErreur } from '../../../utils/api-error';
import { normaliser } from '../../../utils/text.utils';
import { LettreDialogComponent } from './lettre-dialog.component';

/** F7 — Traitement des candidatures : liste complète et changement d'état. */
@Component({
  selector: 'app-admin-candidatures',
  imports: [
    RouterLink,
    DatePipe,
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    EtatBadgeComponent,
    PageHeaderComponent,
    PageStateComponent,
  ],
  templateUrl: './admin-candidatures.component.html',
  styleUrl: './admin-candidatures.component.scss',
})
export class AdminCandidaturesComponent {
  private readonly candidatureService = inject(CandidatureService);
  private readonly notification = inject(NotificationService);
  private readonly dialog = inject(MatDialog);

  readonly etats = ETATS_CANDIDATURE;
  readonly colonnes = ['etudiant', 'offre', 'date', 'etat', 'changement', 'actions'];

  readonly candidatures = signal<Candidature[]>([]);
  readonly loading = signal(true);
  readonly erreur = signal<string | null>(null);
  /** Identifiant de la candidature en cours de mise à jour. */
  readonly majEnCours = signal<number | null>(null);

  readonly filtreEtat = signal<EtatCandidature | 'Toutes'>('Toutes');
  readonly recherche = new FormControl('', { nonNullable: true });
  private readonly terme = toSignal(this.recherche.valueChanges, { initialValue: '' });
  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);

  readonly compteurs = computed(() => {
    const c = Object.fromEntries(this.etats.map((e) => [e, 0])) as Record<EtatCandidature, number>;
    for (const x of this.candidatures()) c[x.etat]++;
    return c;
  });

  readonly filtrees = computed(() => {
    const etat = this.filtreEtat();
    const q = normaliser(this.terme());
    return this.candidatures().filter(
      (c) =>
        (etat === 'Toutes' || c.etat === etat) &&
        (!q ||
          normaliser(
            `${c.user?.prenom} ${c.user?.nom} ${c.user?.email} ${c.offre?.titre} ${c.offre?.entreprise?.nom}`,
          ).includes(q)),
    );
  });

  readonly page = computed(() => {
    const debut = this.pageIndex() * this.pageSize();
    return this.filtrees().slice(debut, debut + this.pageSize());
  });

  constructor() {
    this.recherche.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.pageIndex.set(0));
    this.charger();
  }

  charger(): void {
    this.loading.set(true);
    this.erreur.set(null);
    this.candidatureService.getAll().subscribe({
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

  filtrer(etat: EtatCandidature | 'Toutes'): void {
    this.filtreEtat.set(etat);
    this.pageIndex.set(0);
  }

  changerPage(e: PageEvent): void {
    this.pageIndex.set(e.pageIndex);
    this.pageSize.set(e.pageSize);
  }

  /** Changement d'état : mise à jour optimiste, annulée si l'API renvoie une erreur. */
  changerEtat(candidature: Candidature, etat: EtatCandidature): void {
    const precedent = candidature.etat;
    if (etat === precedent) return;
    this.appliquer(candidature.id, etat);
    this.majEnCours.set(candidature.id);

    this.candidatureService.updateEtat(candidature.id, etat).subscribe({
      next: () => {
        this.majEnCours.set(null);
        const nom = `${candidature.user?.prenom ?? ''} ${candidature.user?.nom ?? ''}`.trim();
        this.notification.success(`Candidature de ${nom} : « ${etat} ».`);
      },
      error: (err) => {
        this.majEnCours.set(null);
        this.appliquer(candidature.id, precedent);
        this.notification.error(messageErreur(err, "Le changement d'état a échoué."));
      },
    });
  }

  ouvrirLettre(candidature: Candidature): void {
    this.dialog.open(LettreDialogComponent, { data: candidature, width: '640px', maxWidth: '94vw' });
  }

  private appliquer(id: number, etat: EtatCandidature): void {
    this.candidatures.update((liste) => liste.map((c) => (c.id === id ? { ...c, etat } : c)));
  }
}
