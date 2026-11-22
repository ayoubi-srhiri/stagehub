import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { EntrepriseLogoComponent } from '../../components/entreprise-logo/entreprise-logo.component';
import { OffreCardComponent } from '../../components/offre-card/offre-card.component';
import { PageStateComponent } from '../../components/page-state/page-state.component';
import { Entreprise, Offre, TYPES_STAGE, TypeStage } from '../../models';
import { AuthService } from '../../services/auth.service';
import { EntrepriseService } from '../../services/entreprise.service';
import { FavorisService } from '../../services/favoris.service';
import { NotificationService } from '../../services/notification.service';
import { OffreService } from '../../services/offre.service';
import { messageErreur } from '../../utils/api-error';
import { estExpiree } from '../../utils/date.utils';

interface Categorie {
  type: TypeStage;
  titre: string;
  description: string;
  icone: string;
}

/** Page d'accueil publique. */
@Component({
  selector: 'app-home',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    OffreCardComponent,
    EntrepriseLogoComponent,
    PageStateComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  private readonly offreService = inject(OffreService);
  private readonly entrepriseService = inject(EntrepriseService);
  private readonly router = inject(Router);
  private readonly notification = inject(NotificationService);
  readonly auth = inject(AuthService);
  readonly favoris = inject(FavorisService);

  readonly recherche = new FormControl('', { nonNullable: true });

  readonly offres = signal<Offre[]>([]);
  readonly entreprises = signal<Entreprise[]>([]);
  readonly loading = signal(true);
  readonly erreur = signal<string | null>(null);

  readonly categories: Categorie[] = [
    { type: 'PFE', titre: 'Projet de fin d’études', description: '4 à 6 mois pour votre PFE', icone: 'school' },
    { type: 'Été', titre: 'Stage d’été', description: '1 à 3 mois pendant l’été', icone: 'wb_sunny' },
    { type: 'Alternance', titre: 'Alternance', description: 'Contrats de 12 mois', icone: 'sync_alt' },
  ];

  readonly offresActives = computed(() => this.offres().filter((o) => !estExpiree(o.dateLimite)));
  readonly dernieres = computed(() => this.offresActives().slice(0, 6));
  readonly nbVilles = computed(() => new Set(this.offres().map((o) => o.ville)).size);
  readonly parType = computed(() => {
    const compte = Object.fromEntries(TYPES_STAGE.map((t) => [t, 0])) as Record<TypeStage, number>;
    for (const o of this.offresActives()) compte[o.type]++;
    return compte;
  });

  constructor() {
    this.charger();
  }

  charger(): void {
    this.loading.set(true);
    this.erreur.set(null);
    forkJoin([this.offreService.getAll(), this.entrepriseService.getAll()]).subscribe({
      next: ([offres, entreprises]) => {
        this.offres.set(offres);
        this.entreprises.set(entreprises);
        this.loading.set(false);
      },
      error: (err) => {
        this.erreur.set(messageErreur(err));
        this.loading.set(false);
      },
    });
  }

  rechercher(): void {
    const q = this.recherche.value.trim();
    this.router.navigate(['/offres'], { queryParams: q ? { q } : {} });
  }

  basculerFavori(offre: Offre): void {
    const ajoute = this.favoris.toggle(offre.id);
    this.notification.success(ajoute ? 'Offre ajoutée aux favoris' : 'Offre retirée des favoris');
  }
}
