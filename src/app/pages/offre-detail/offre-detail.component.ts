import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, switchMap, tap } from 'rxjs';
import { EntrepriseLogoComponent } from '../../components/entreprise-logo/entreprise-logo.component';
import { EtatBadgeComponent } from '../../components/etat-badge/etat-badge.component';
import { OffreCardComponent } from '../../components/offre-card/offre-card.component';
import { PageStateComponent } from '../../components/page-state/page-state.component';
import { Candidature, Offre } from '../../models';
import { JoursRestantsPipe } from '../../pipes/jours-restants.pipe';
import { AuthService } from '../../services/auth.service';
import { CandidatureService } from '../../services/candidature.service';
import { FavorisService } from '../../services/favoris.service';
import { NotificationService } from '../../services/notification.service';
import { OffreService } from '../../services/offre.service';
import { ApiError, messageErreur } from '../../utils/api-error';
import { estExpiree, joursAvant } from '../../utils/date.utils';
import { classeType } from '../../utils/text.utils';

/** F2 — Détail d'une offre (route paramétrée /offres/:id). */
@Component({
  selector: 'app-offre-detail',
  imports: [
    RouterLink,
    DatePipe,
    DecimalPipe,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    JoursRestantsPipe,
    EntrepriseLogoComponent,
    EtatBadgeComponent,
    OffreCardComponent,
    PageStateComponent,
  ],
  templateUrl: './offre-detail.component.html',
  styleUrl: './offre-detail.component.scss',
})
export class OffreDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly offreService = inject(OffreService);
  private readonly candidatureService = inject(CandidatureService);
  private readonly notification = inject(NotificationService);
  readonly auth = inject(AuthService);
  readonly favoris = inject(FavorisService);

  readonly offre = signal<Offre | null>(null);
  readonly similaires = signal<Offre[]>([]);
  readonly candidature = signal<Candidature | null>(null);
  readonly loading = signal(true);
  readonly erreur = signal<string | null>(null);
  readonly introuvable = signal(false);

  private id = 0;

  readonly expiree = computed(() => {
    const o = this.offre();
    return o ? estExpiree(o.dateLimite) : false;
  });
  readonly urgente = computed(() => {
    const o = this.offre();
    return o ? joursAvant(o.dateLimite) <= 14 && !this.expiree() : false;
  });
  readonly classeType = computed(() => classeType(this.offre()?.type ?? ''));
  readonly estFavori = computed(() => this.favoris.favoris().includes(this.offre()?.id ?? -1));

  constructor() {
    // On s'abonne aux paramètres : naviguer vers une offre similaire recharge la page.
    this.route.paramMap
      .pipe(
        map((params) => Number(params.get('id'))),
        tap((id) => {
          this.id = id;
          this.reinitialiserEtat();
        }),
        switchMap((id) => this.charger$(id)),
        takeUntilDestroyed(),
      )
      .subscribe();
  }

  recharger(): void {
    this.reinitialiserEtat();
    this.charger$(this.id).subscribe();
  }

  basculerFavori(): void {
    const o = this.offre();
    if (!o) return;
    const ajoute = this.favoris.toggle(o.id);
    this.notification.success(ajoute ? 'Offre ajoutée aux favoris' : 'Offre retirée des favoris');
  }

  basculerFavoriSimilaire(o: Offre): void {
    const ajoute = this.favoris.toggle(o.id);
    this.notification.success(ajoute ? 'Offre ajoutée aux favoris' : 'Offre retirée des favoris');
  }

  private reinitialiserEtat(): void {
    this.loading.set(true);
    this.erreur.set(null);
    this.introuvable.set(false);
    this.offre.set(null);
    this.candidature.set(null);
  }

  private charger$(id: number) {
    if (!Number.isInteger(id) || id <= 0) {
      this.introuvable.set(true);
      this.loading.set(false);
      return of(null);
    }
    const user = this.auth.currentUser();
    const candidature$ =
      user && this.auth.isEtudiant()
        ? this.candidatureService.findByOffreAndUser(id, user.id).pipe(catchError(() => of(null)))
        : of(null);
    const toutes$ = this.offreService.getAll().pipe(catchError(() => of([] as Offre[])));

    return forkJoin([this.offreService.getById(id), candidature$, toutes$]).pipe(
      tap(([offre, candidature, toutes]) => {
        this.offre.set(offre);
        this.candidature.set(candidature);
        this.similaires.set(
          toutes
            .filter((o) => o.id !== offre.id && !estExpiree(o.dateLimite))
            .filter((o) => o.type === offre.type || o.entrepriseId === offre.entrepriseId)
            .slice(0, 3),
        );
        this.loading.set(false);
      }),
      catchError((err) => {
        if (err instanceof ApiError && err.status === 404) {
          this.introuvable.set(true);
        } else {
          this.erreur.set(messageErreur(err));
        }
        this.loading.set(false);
        return of(null);
      }),
    );
  }
}
