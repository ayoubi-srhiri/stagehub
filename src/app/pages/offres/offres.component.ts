import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ActivatedRoute } from '@angular/router';
import { debounceTime, map } from 'rxjs';
import { OffreCardComponent } from '../../components/offre-card/offre-card.component';
import { PageStateComponent } from '../../components/page-state/page-state.component';
import { EtatCandidature, Offre, TYPES_STAGE, TypeStage } from '../../models';
import { AuthService } from '../../services/auth.service';
import { CandidatureService } from '../../services/candidature.service';
import { FavorisService } from '../../services/favoris.service';
import { NotificationService } from '../../services/notification.service';
import { OffreService } from '../../services/offre.service';
import { messageErreur } from '../../utils/api-error';
import { estExpiree } from '../../utils/date.utils';
import { normaliser } from '../../utils/text.utils';

type Tri = 'recent' | 'ancien';

/**
 * F1 — Liste des offres : cartes, recherche par mot-clé, filtres ville / type,
 * tri par date de publication et pagination (bonus).
 * Les filtres sont un formulaire réactif ; la liste affichée est un `computed` (signals).
 */
@Component({
  selector: 'app-offres',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatSlideToggleModule,
    MatIconModule,
    MatPaginatorModule,
    OffreCardComponent,
    PageStateComponent,
  ],
  templateUrl: './offres.component.html',
  styleUrl: './offres.component.scss',
})
export class OffresComponent {
  private readonly offreService = inject(OffreService);
  private readonly candidatureService = inject(CandidatureService);
  private readonly notification = inject(NotificationService);
  private readonly route = inject(ActivatedRoute);
  readonly auth = inject(AuthService);
  readonly favoris = inject(FavorisService);

  readonly types = TYPES_STAGE;
  readonly squelettes = Array.from({ length: 6 }, (_, i) => i);

  readonly offres = signal<Offre[]>([]);
  readonly loading = signal(true);
  readonly erreur = signal<string | null>(null);
  /** offreId → état de la candidature de l'étudiant connecté. */
  readonly mesCandidatures = signal(new Map<number, EtatCandidature>());

  /** Filtres initialisés à partir de l'URL (ex. /offres?type=PFE depuis l'accueil). */
  private readonly params = this.route.snapshot.queryParamMap;
  readonly filtres = new FormGroup({
    recherche: new FormControl(this.params.get('q') ?? '', { nonNullable: true }),
    ville: new FormControl(this.params.get('ville') ?? '', { nonNullable: true }),
    type: new FormControl<TypeStage | ''>(this.typeDepuisUrl(), { nonNullable: true }),
    tri: new FormControl<Tri>('recent', { nonNullable: true }),
    masquerExpirees: new FormControl(false, { nonNullable: true }),
  });

  private readonly valeurs = toSignal(
    this.filtres.valueChanges.pipe(
      debounceTime(150),
      map(() => this.filtres.getRawValue()),
    ),
    { initialValue: this.filtres.getRawValue() },
  );

  readonly pageIndex = signal(0);
  readonly pageSize = signal(9);

  readonly villes = computed(() =>
    [...new Set(this.offres().map((o) => o.ville))].sort((a, b) => a.localeCompare(b, 'fr')),
  );

  readonly filtrees = computed(() => {
    const { recherche, ville, type, tri, masquerExpirees } = this.valeurs();
    const mots = normaliser(recherche).split(/\s+/).filter(Boolean);

    const resultat = this.offres().filter((o) => {
      if (ville && o.ville !== ville) return false;
      if (type && o.type !== type) return false;
      if (masquerExpirees && estExpiree(o.dateLimite)) return false;
      if (mots.length === 0) return true;
      const texte = normaliser(
        [o.titre, o.description, o.ville, o.type, o.entreprise?.nom, o.entreprise?.secteur, ...o.competences].join(' '),
      );
      return mots.every((mot) => texte.includes(mot));
    });

    const sens = tri === 'recent' ? -1 : 1;
    return resultat.sort(
      (a, b) => sens * (a.datePublication.localeCompare(b.datePublication) || a.id - b.id),
    );
  });

  readonly pageCourante = computed(() => {
    const debut = this.pageIndex() * this.pageSize();
    return this.filtrees().slice(debut, debut + this.pageSize());
  });

  readonly nbFiltresActifs = computed(() => {
    const v = this.valeurs();
    return [v.recherche.trim(), v.ville, v.type, v.masquerExpirees].filter(Boolean).length;
  });

  constructor() {
    // Toute modification des filtres ramène à la première page.
    this.filtres.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.pageIndex.set(0));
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

    const user = this.auth.currentUser();
    if (user && this.auth.isEtudiant()) {
      this.candidatureService.getByUser(user.id).subscribe({
        next: (liste) => this.mesCandidatures.set(new Map(liste.map((c) => [c.offreId, c.etat]))),
        error: () => this.mesCandidatures.set(new Map()),
      });
    }
  }

  reinitialiser(): void {
    this.filtres.reset({ recherche: '', ville: '', type: '', tri: 'recent', masquerExpirees: false });
  }

  changerPage(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    document.getElementById('resultats')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  basculerFavori(offre: Offre): void {
    const ajoute = this.favoris.toggle(offre.id);
    this.notification.success(ajoute ? `« ${offre.titre} » ajoutée aux favoris` : 'Offre retirée des favoris');
  }

  private typeDepuisUrl(): TypeStage | '' {
    const type = this.params.get('type');
    return TYPES_STAGE.includes(type as TypeStage) ? (type as TypeStage) : '';
  }
}
