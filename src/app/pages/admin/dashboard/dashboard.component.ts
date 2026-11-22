import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { ChartConfiguration } from 'chart.js';
import { ChartComponent } from '../../../components/chart/chart.component';
import { EtatBadgeComponent } from '../../../components/etat-badge/etat-badge.component';
import { PageHeaderComponent } from '../../../components/page-header/page-header.component';
import { PageStateComponent } from '../../../components/page-state/page-state.component';
import { StatCardComponent } from '../../../components/stat-card/stat-card.component';
import { DashboardStats, ETATS_CANDIDATURE, TYPES_STAGE } from '../../../models';
import { AuthService } from '../../../services/auth.service';
import { DashboardService } from '../../../services/dashboard.service';
import { ThemeService } from '../../../services/theme.service';
import { messageErreur } from '../../../utils/api-error';

/** Couleurs des états (bleu, orange, vert, rouge — §4 du cahier des charges), par thème. */
const COULEURS_ETATS = {
  clair: ['#2563eb', '#ea580c', '#16a34a', '#dc2626'],
  sombre: ['#3b82f6', '#f97316', '#22c55e', '#ef4444'],
};

/** F10 — Tableau de bord administrateur : indicateurs + graphiques Chart.js (bonus). */
@Component({
  selector: 'app-dashboard',
  imports: [
    RouterLink,
    DatePipe,
    MatButtonModule,
    MatIconModule,
    ChartComponent,
    EtatBadgeComponent,
    PageHeaderComponent,
    PageStateComponent,
    StatCardComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  private readonly dashboardService = inject(DashboardService);
  private readonly theme = inject(ThemeService);
  readonly auth = inject(AuthService);

  readonly etats = ETATS_CANDIDATURE;
  readonly types = TYPES_STAGE;
  readonly stats = signal<DashboardStats | null>(null);
  readonly loading = signal(true);
  readonly erreur = signal<string | null>(null);

  readonly maxDemandes = computed(() =>
    Math.max(1, ...(this.stats()?.offresPlusDemandees.map((p) => p.nbCandidatures) ?? [1])),
  );

  /** Couleurs d'axes et de grille adaptées au thème (recalculées en mode sombre). */
  private readonly encre = computed(() =>
    this.theme.dark()
      ? { texte: '#9aa6b6', grille: 'rgba(255,255,255,0.07)', fond: '#161b22' }
      : { texte: '#5b6678', grille: 'rgba(15,23,42,0.06)', fond: '#ffffff' },
  );

  /** Candidatures par état : barres étiquetées (l'état est lisible sans dépendre de la couleur). */
  readonly configEtats = computed<ChartConfiguration | null>(() => {
    const s = this.stats();
    if (!s) return null;
    const encre = this.encre();
    const couleurs = this.theme.dark() ? COULEURS_ETATS.sombre : COULEURS_ETATS.clair;
    return {
      type: 'bar',
      data: {
        labels: [...this.etats],
        datasets: [
          {
            label: 'Candidatures',
            data: this.etats.map((e) => s.candidaturesParEtat[e]),
            backgroundColor: couleurs,
            borderRadius: 4,
            borderSkipped: 'start',
            maxBarThickness: 44,
          },
        ],
      },
      options: {
        plugins: { legend: { display: false }, tooltip: this.tooltip() },
        scales: {
          x: { grid: { display: false }, ticks: { color: encre.texte, font: { weight: 600 } } },
          y: {
            beginAtZero: true,
            ticks: { color: encre.texte, precision: 0 },
            grid: { color: encre.grille },
            border: { display: false },
          },
        },
      },
    };
  });

  /** Offres les plus demandées : barres horizontales (une seule série → pas de légende). */
  readonly configPopulaires = computed<ChartConfiguration | null>(() => {
    const s = this.stats();
    if (!s) return null;
    const encre = this.encre();
    return {
      type: 'bar',
      data: {
        labels: s.offresPlusDemandees.map((p) =>
          p.offre.titre.length > 28 ? p.offre.titre.slice(0, 27) + '…' : p.offre.titre,
        ),
        datasets: [
          {
            label: 'Candidatures',
            data: s.offresPlusDemandees.map((p) => p.nbCandidatures),
            backgroundColor: this.theme.dark() ? '#7cacf8' : '#1d5fd6',
            borderRadius: 4,
            borderSkipped: 'start',
            maxBarThickness: 26,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        plugins: { legend: { display: false }, tooltip: this.tooltip() },
        scales: {
          x: {
            beginAtZero: true,
            ticks: { color: encre.texte, precision: 0 },
            grid: { color: encre.grille },
            border: { display: false },
          },
          y: { grid: { display: false }, ticks: { color: encre.texte } },
        },
      },
    };
  });

  constructor() {
    this.charger();
  }

  charger(): void {
    this.loading.set(true);
    this.erreur.set(null);
    this.dashboardService.getStats().subscribe({
      next: (stats) => {
        this.stats.set(stats);
        this.loading.set(false);
      },
      error: (err) => {
        this.erreur.set(messageErreur(err));
        this.loading.set(false);
      },
    });
  }

  pourcentage(n: number, total: number): number {
    return total === 0 ? 0 : Math.round((n / total) * 100);
  }

  private tooltip() {
    return {
      backgroundColor: this.theme.dark() ? '#e6edf3' : '#0f172a',
      titleColor: this.theme.dark() ? '#0f172a' : '#ffffff',
      bodyColor: this.theme.dark() ? '#0f172a' : '#ffffff',
      padding: 10,
      cornerRadius: 8,
      displayColors: false,
    };
  }
}
