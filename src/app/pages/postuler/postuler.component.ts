import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { EntrepriseLogoComponent } from '../../components/entreprise-logo/entreprise-logo.component';
import { EtatBadgeComponent } from '../../components/etat-badge/etat-badge.component';
import { PageStateComponent } from '../../components/page-state/page-state.component';
import { AvecFormulaire } from '../../guards/unsaved-changes.guard';
import { Candidature, Offre } from '../../models';
import { JoursRestantsPipe } from '../../pipes/jours-restants.pipe';
import { AuthService } from '../../services/auth.service';
import { CandidatureEnDoubleError, CandidatureService } from '../../services/candidature.service';
import { NotificationService } from '../../services/notification.service';
import { OffreService } from '../../services/offre.service';
import { ApiError, messageErreur } from '../../utils/api-error';
import { estExpiree, todayIso } from '../../utils/date.utils';
import { texteMinimum } from '../../utils/validators';

export const LETTRE_MIN = 100;
export const LETTRE_MAX = 2000;

/**
 * F4 — Postuler à une offre.
 * Formulaire réactif : lettre de motivation (100 caractères minimum) + acceptation des conditions.
 * Une candidature en double est impossible (contrôle à l'ouverture ET au moment de l'envoi).
 */
@Component({
  selector: 'app-postuler',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    DatePipe,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    JoursRestantsPipe,
    EntrepriseLogoComponent,
    EtatBadgeComponent,
    PageStateComponent,
  ],
  templateUrl: './postuler.component.html',
  styleUrl: './postuler.component.scss',
})
export class PostulerComponent implements AvecFormulaire {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly offreService = inject(OffreService);
  private readonly candidatureService = inject(CandidatureService);
  private readonly notification = inject(NotificationService);
  private readonly auth = inject(AuthService);

  readonly min = LETTRE_MIN;
  readonly max = LETTRE_MAX;
  readonly user = this.auth.currentUser;

  readonly form = this.fb.group({
    lettreMotivation: [
      '',
      [Validators.required, texteMinimum(LETTRE_MIN), Validators.maxLength(LETTRE_MAX)],
    ],
    accepteConditions: [false, Validators.requiredTrue],
  });

  private readonly lettre = toSignal(this.form.controls.lettreMotivation.valueChanges, {
    initialValue: '',
  });
  readonly nbCaracteres = computed(() => this.lettre().trim().length);
  readonly progression = computed(() => Math.min(100, (this.nbCaracteres() / LETTRE_MIN) * 100));

  readonly offre = signal<Offre | null>(null);
  readonly existante = signal<Candidature | null>(null);
  readonly loading = signal(true);
  readonly erreur = signal<string | null>(null);
  readonly introuvable = signal(false);
  readonly envoi = signal(false);
  private envoyee = false;

  readonly expiree = computed(() => {
    const o = this.offre();
    return o ? estExpiree(o.dateLimite) : false;
  });

  readonly offreId = Number(this.route.snapshot.paramMap.get('id'));

  constructor() {
    this.charger();
  }

  charger(): void {
    const user = this.auth.currentUser();
    if (!user) return;
    this.loading.set(true);
    this.erreur.set(null);
    forkJoin([
      this.offreService.getById(this.offreId),
      this.candidatureService.findByOffreAndUser(this.offreId, user.id),
    ]).subscribe({
      next: ([offre, existante]) => {
        this.offre.set(offre);
        this.existante.set(existante);
        this.loading.set(false);
      },
      error: (err) => {
        if (err instanceof ApiError && err.status === 404) {
          this.introuvable.set(true);
        } else {
          this.erreur.set(messageErreur(err));
        }
        this.loading.set(false);
      },
    });
  }

  envoyer(): void {
    const user = this.auth.currentUser();
    const offre = this.offre();
    if (this.form.invalid || !user || !offre) {
      this.form.markAllAsTouched();
      return;
    }
    this.envoi.set(true);
    this.candidatureService
      .create({
        offreId: offre.id,
        userId: user.id,
        lettreMotivation: this.form.controls.lettreMotivation.value.trim(),
        dateCandidature: todayIso(),
        etat: 'Envoyée',
      })
      .subscribe({
        next: () => {
          this.envoyee = true;
          this.envoi.set(false);
          this.notification.success('Votre candidature a bien été envoyée !');
          this.router.navigate(['/mes-candidatures']);
        },
        error: (err) => {
          this.envoi.set(false);
          if (err instanceof CandidatureEnDoubleError) {
            // Rechargement pour afficher la candidature existante.
            this.envoyee = true;
            this.charger();
          }
          this.notification.error(messageErreur(err));
        },
      });
  }

  aDesModificationsNonEnregistrees(): boolean {
    return this.form.dirty && !this.envoyee;
  }
}
