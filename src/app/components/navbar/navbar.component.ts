import { Component, computed, inject } from '@angular/core';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { FavorisService } from '../../services/favoris.service';
import { NotificationService } from '../../services/notification.service';
import { ThemeService } from '../../services/theme.service';

interface LienNav {
  libelle: string;
  route: string;
  icone: string;
  exact?: boolean;
}

/** Barre de navigation : les liens affichés dépendent du rôle de l'utilisateur (F3, F8). */
@Component({
  selector: 'app-navbar',
  imports: [
    RouterLink,
    RouterLinkActive,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatBadgeModule,
    MatDividerModule,
    MatTooltipModule,
  ],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent {
  readonly auth = inject(AuthService);
  readonly favoris = inject(FavorisService);
  readonly theme = inject(ThemeService);
  private readonly router = inject(Router);
  private readonly notification = inject(NotificationService);

  readonly liens = computed<LienNav[]>(() => {
    if (this.auth.isAdmin()) {
      return [
        { libelle: 'Tableau de bord', route: '/admin', icone: 'dashboard', exact: true },
        { libelle: 'Gérer les offres', route: '/admin/offres', icone: 'work' },
        { libelle: 'Candidatures', route: '/admin/candidatures', icone: 'assignment_ind' },
        { libelle: 'Offres publiques', route: '/offres', icone: 'travel_explore', exact: true },
      ];
    }
    if (this.auth.isEtudiant()) {
      return [
        { libelle: 'Offres', route: '/offres', icone: 'travel_explore', exact: true },
        { libelle: 'Mes candidatures', route: '/mes-candidatures', icone: 'assignment' },
        { libelle: 'Favoris', route: '/favoris', icone: 'favorite' },
      ];
    }
    return [
      { libelle: 'Accueil', route: '/', icone: 'home', exact: true },
      { libelle: 'Offres', route: '/offres', icone: 'travel_explore', exact: true },
    ];
  });

  readonly initiales = computed(() => {
    const u = this.auth.currentUser();
    return u ? `${u.prenom.charAt(0)}${u.nom.charAt(0)}`.toUpperCase() : '';
  });

  deconnexion(): void {
    const prenom = this.auth.currentUser()?.prenom ?? '';
    this.auth.logout();
    this.notification.info(`À bientôt ${prenom} ! Vous êtes déconnecté(e).`);
    this.router.navigateByUrl('/');
  }
}
