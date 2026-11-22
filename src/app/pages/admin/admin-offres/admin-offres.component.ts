import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { forkJoin, switchMap, EMPTY } from 'rxjs';
import { confirmer } from '../../../components/confirm-dialog/confirm-dialog.component';
import { EntrepriseLogoComponent } from '../../../components/entreprise-logo/entreprise-logo.component';
import { PageHeaderComponent } from '../../../components/page-header/page-header.component';
import { PageStateComponent } from '../../../components/page-state/page-state.component';
import { Offre } from '../../../models';
import { JoursRestantsPipe } from '../../../pipes/jours-restants.pipe';
import { CandidatureService } from '../../../services/candidature.service';
import { NotificationService } from '../../../services/notification.service';
import { OffreService } from '../../../services/offre.service';
import { messageErreur } from '../../../utils/api-error';
import { estExpiree } from '../../../utils/date.utils';
import { classeType, normaliser } from '../../../utils/text.utils';

interface LigneOffre {
  offre: Offre;
  nbCandidatures: number;
}

/** F6 — Gestion des offres (liste, accès à l'ajout / modification, suppression confirmée). */
@Component({
  selector: 'app-admin-offres',
  imports: [
    RouterLink,
    DatePipe,
    ReactiveFormsModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatFormFieldModule,
    MatInputModule,
    JoursRestantsPipe,
    EntrepriseLogoComponent,
    PageHeaderComponent,
    PageStateComponent,
  ],
  templateUrl: './admin-offres.component.html',
  styleUrl: './admin-offres.component.scss',
})
export class AdminOffresComponent {
  private readonly offreService = inject(OffreService);
  private readonly candidatureService = inject(CandidatureService);
  private readonly notification = inject(NotificationService);
  private readonly dialog = inject(MatDialog);

  readonly colonnes = ['titre', 'type', 'ville', 'datePublication', 'dateLimite', 'candidatures', 'actions'];

  readonly lignes = signal<LigneOffre[]>([]);
  readonly loading = signal(true);
  readonly erreur = signal<string | null>(null);
  readonly suppressionEnCours = signal<number | null>(null);

  readonly recherche = new FormControl('', { nonNullable: true });
  private readonly terme = toSignal(this.recherche.valueChanges, { initialValue: '' });

  readonly tri = signal<Sort>({ active: 'datePublication', direction: 'desc' });
  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);

  readonly filtrees = computed(() => {
    const q = normaliser(this.terme());
    const { active, direction } = this.tri();
    const liste = this.lignes().filter(
      ({ offre: o }) =>
        !q || normaliser(`${o.titre} ${o.entreprise?.nom} ${o.ville} ${o.type}`).includes(q),
    );
    if (!direction) return liste;
    const sens = direction === 'asc' ? 1 : -1;
    return [...liste].sort((a, b) => sens * this.comparer(a, b, active));
  });

  readonly page = computed(() => {
    const debut = this.pageIndex() * this.pageSize();
    return this.filtrees().slice(debut, debut + this.pageSize());
  });

  readonly classeType = classeType;
  readonly estExpiree = estExpiree;

  constructor() {
    this.recherche.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.pageIndex.set(0));
    this.charger();
  }

  charger(): void {
    this.loading.set(true);
    this.erreur.set(null);
    forkJoin([this.offreService.getAll(), this.candidatureService.getAll()]).subscribe({
      next: ([offres, candidatures]) => {
        const compte = new Map<number, number>();
        for (const c of candidatures) compte.set(c.offreId, (compte.get(c.offreId) ?? 0) + 1);
        this.lignes.set(offres.map((offre) => ({ offre, nbCandidatures: compte.get(offre.id) ?? 0 })));
        this.loading.set(false);
      },
      error: (err) => {
        this.erreur.set(messageErreur(err));
        this.loading.set(false);
      },
    });
  }

  changerTri(sort: Sort): void {
    this.tri.set(sort);
    this.pageIndex.set(0);
  }

  changerPage(e: PageEvent): void {
    this.pageIndex.set(e.pageIndex);
    this.pageSize.set(e.pageSize);
  }

  /** Suppression avec confirmation préalable (exigence F6). */
  supprimer(ligne: LigneOffre): void {
    const { offre, nbCandidatures } = ligne;
    const avertissement =
      nbCandidatures > 0
        ? ` Les ${nbCandidatures} candidature(s) associée(s) seront également supprimées.`
        : '';
    confirmer(this.dialog, {
      titre: "Supprimer l'offre ?",
      message: `« ${offre.titre} » (${offre.entreprise?.nom ?? 'entreprise'}) sera définitivement supprimée.${avertissement}`,
      confirmer: 'Supprimer',
      danger: true,
      icone: 'delete_forever',
    })
      .pipe(
        switchMap((ok) => {
          if (!ok) return EMPTY;
          this.suppressionEnCours.set(offre.id);
          return this.offreService.delete(offre.id);
        }),
      )
      .subscribe({
        next: () => {
          this.suppressionEnCours.set(null);
          this.lignes.update((l) => l.filter((x) => x.offre.id !== offre.id));
          if (this.page().length === 0 && this.pageIndex() > 0) {
            this.pageIndex.update((i) => i - 1);
          }
          this.notification.success(`L'offre « ${offre.titre} » a été supprimée.`);
        },
        error: (err) => {
          this.suppressionEnCours.set(null);
          this.notification.error(messageErreur(err, 'La suppression a échoué.'));
        },
      });
  }

  private comparer(a: LigneOffre, b: LigneOffre, colonne: string): number {
    switch (colonne) {
      case 'titre':
        return a.offre.titre.localeCompare(b.offre.titre, 'fr');
      case 'type':
        return a.offre.type.localeCompare(b.offre.type, 'fr');
      case 'ville':
        return a.offre.ville.localeCompare(b.offre.ville, 'fr');
      case 'dateLimite':
        return a.offre.dateLimite.localeCompare(b.offre.dateLimite);
      case 'candidatures':
        return a.nbCandidatures - b.nbCandidatures;
      default:
        return a.offre.datePublication.localeCompare(b.offre.datePublication) || a.offre.id - b.offre.id;
    }
  }
}
