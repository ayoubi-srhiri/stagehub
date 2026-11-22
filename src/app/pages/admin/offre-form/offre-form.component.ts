import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatChipInputEvent, MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { OffreCardComponent } from '../../../components/offre-card/offre-card.component';
import { PageHeaderComponent } from '../../../components/page-header/page-header.component';
import { PageStateComponent } from '../../../components/page-state/page-state.component';
import { AvecFormulaire } from '../../../guards/unsaved-changes.guard';
import { Entreprise, Offre, OffrePayload, TYPES_STAGE, TypeStage } from '../../../models';
import { EntrepriseService } from '../../../services/entreprise.service';
import { NotificationService } from '../../../services/notification.service';
import { OffreService } from '../../../services/offre.service';
import { messageErreur } from '../../../utils/api-error';
import { todayIso } from '../../../utils/date.utils';
import { normaliser } from '../../../utils/text.utils';
import { auMoins, dateApres, texteMinimum } from '../../../utils/validators';

const VILLES = [
  'Agadir', 'Casablanca', 'Fès', 'Kénitra', 'Marrakech', 'Meknès', 'Oujda', 'Rabat', 'Tanger', 'Tétouan',
];

/** F6 — Formulaire réactif d'ajout / de modification d'une offre (route /admin/offres/nouvelle ou /:id/modifier). */
@Component({
  selector: 'app-offre-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatChipsModule,
    MatAutocompleteModule,
    MatSlideToggleModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    OffreCardComponent,
    PageHeaderComponent,
    PageStateComponent,
  ],
  templateUrl: './offre-form.component.html',
  styleUrl: './offre-form.component.scss',
})
export class OffreFormComponent implements AvecFormulaire {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly offreService = inject(OffreService);
  private readonly entrepriseService = inject(EntrepriseService);
  private readonly notification = inject(NotificationService);

  readonly types = TYPES_STAGE;
  readonly separateurs = [ENTER, COMMA] as const;

  /** Identifiant de l'offre en modification ; `null` en création. */
  readonly offreId: number | null = this.route.snapshot.paramMap.has('id')
    ? Number(this.route.snapshot.paramMap.get('id'))
    : null;
  readonly modeEdition = this.offreId !== null;

  readonly entreprises = signal<Entreprise[]>([]);
  readonly loading = signal(true);
  readonly erreur = signal<string | null>(null);
  readonly enregistrement = signal(false);
  private enregistre = false;

  readonly form = this.fb.group(
    {
      titre: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],
      entrepriseId: this.fb.control<number | null>(null, Validators.required),
      ville: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      type: this.fb.control<TypeStage>('PFE', Validators.required),
      duree: [6, [Validators.required, Validators.min(1), Validators.max(12), Validators.pattern(/^\d+$/)]],
      description: ['', [Validators.required, texteMinimum(30), Validators.maxLength(2000)]],
      competences: this.fb.control<string[]>([], auMoins(1)),
      datePublication: [todayIso(), Validators.required],
      dateLimite: ['', Validators.required],
      remuneration: this.fb.control<number | null>(null, [Validators.min(0), Validators.max(50000)]),
      teletravail: [false],
    },
    { validators: dateApres('datePublication', 'dateLimite') },
  );

  private readonly valeurs = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });
  private readonly saisieVille = toSignal(this.form.controls.ville.valueChanges, { initialValue: '' });

  readonly villesSuggerees = computed(() => {
    const q = normaliser(this.saisieVille());
    return VILLES.filter((v) => normaliser(v).includes(q));
  });

  /** Aperçu en direct de la carte telle qu'elle apparaîtra dans la liste. */
  readonly apercu = computed<Offre>(() => {
    const v = { ...this.form.getRawValue(), ...this.valeurs() };
    return {
      id: this.offreId ?? 0,
      titre: v.titre || 'Titre de l’offre',
      description: v.description ?? '',
      entrepriseId: v.entrepriseId ?? 0,
      entreprise: this.entreprises().find((e) => e.id === v.entrepriseId),
      ville: v.ville || 'Ville',
      type: v.type ?? 'PFE',
      duree: Number(v.duree) || 0,
      competences: v.competences?.length ? v.competences : ['Compétence'],
      datePublication: v.datePublication || todayIso(),
      dateLimite: v.dateLimite || todayIso(),
      teletravail: v.teletravail,
    };
  });

  constructor() {
    this.charger();
  }

  charger(): void {
    this.loading.set(true);
    this.erreur.set(null);
    this.entrepriseService.getAll().subscribe({
      next: (entreprises) => {
        this.entreprises.set(entreprises);
        if (this.offreId === null) {
          this.loading.set(false);
          return;
        }
        this.offreService.getById(this.offreId).subscribe({
          next: (offre) => {
            this.remplir(offre);
            this.loading.set(false);
          },
          error: (err) => {
            this.erreur.set(messageErreur(err));
            this.loading.set(false);
          },
        });
      },
      error: (err) => {
        this.erreur.set(messageErreur(err));
        this.loading.set(false);
      },
    });
  }

  /** Pré-remplit la ville à partir de l'entreprise choisie si le champ est vide. */
  entrepriseChoisie(id: number): void {
    const ville = this.form.controls.ville;
    const entreprise = this.entreprises().find((e) => e.id === id);
    if (entreprise && !ville.value) {
      ville.setValue(entreprise.ville);
    }
  }

  ajouterCompetence(event: MatChipInputEvent): void {
    const valeur = event.value.trim();
    const ctrl = this.form.controls.competences;
    if (valeur && !ctrl.value.some((c) => normaliser(c) === normaliser(valeur))) {
      ctrl.setValue([...ctrl.value, valeur]);
      ctrl.markAsDirty();
    }
    ctrl.markAsTouched();
    event.chipInput.clear();
  }

  retirerCompetence(competence: string): void {
    const ctrl = this.form.controls.competences;
    ctrl.setValue(ctrl.value.filter((c) => c !== competence));
    ctrl.markAsDirty();
    ctrl.markAsTouched();
  }

  enregistrer(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notification.error('Le formulaire contient des erreurs. Vérifiez les champs en rouge.');
      return;
    }
    const v = this.form.getRawValue();
    const payload: OffrePayload = {
      titre: v.titre.trim(),
      description: v.description.trim(),
      entrepriseId: v.entrepriseId!,
      ville: v.ville.trim(),
      type: v.type,
      duree: Number(v.duree),
      competences: v.competences,
      datePublication: v.datePublication,
      dateLimite: v.dateLimite,
      teletravail: v.teletravail,
      ...(v.remuneration !== null && v.remuneration !== undefined
        ? { remuneration: Number(v.remuneration) }
        : {}),
    };

    this.enregistrement.set(true);
    const requete$ =
      this.offreId === null
        ? this.offreService.create(payload)
        : this.offreService.update(this.offreId, payload);

    requete$.subscribe({
      next: (offre) => {
        this.enregistre = true;
        this.enregistrement.set(false);
        this.notification.success(
          this.modeEdition ? `Offre « ${offre.titre} » mise à jour.` : `Offre « ${offre.titre} » publiée.`,
        );
        this.router.navigate(['/admin/offres']);
      },
      error: (err) => {
        this.enregistrement.set(false);
        this.notification.error(messageErreur(err, "L'enregistrement a échoué."));
      },
    });
  }

  aDesModificationsNonEnregistrees(): boolean {
    return this.form.dirty && !this.enregistre;
  }

  private remplir(offre: Offre): void {
    this.form.setValue({
      titre: offre.titre,
      entrepriseId: offre.entrepriseId,
      ville: offre.ville,
      type: offre.type,
      duree: offre.duree,
      description: offre.description,
      competences: [...offre.competences],
      datePublication: offre.datePublication,
      dateLimite: offre.dateLimite,
      remuneration: offre.remuneration ?? null,
      teletravail: offre.teletravail ?? false,
    });
    this.form.markAsPristine();
  }
}
