import { Component, inject } from '@angular/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterOutlet } from '@angular/router';
import { FooterComponent } from './components/footer/footer.component';
import { NavbarComponent } from './components/navbar/navbar.component';
import { LoadingService } from './services/loading.service';
import { ThemeService } from './services/theme.service';

/** Composant racine : barre de navigation, barre de chargement globale, page courante, pied de page. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent, FooterComponent, MatProgressBarModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  readonly loading = inject(LoadingService);
  /** Injecté ici pour appliquer le thème mémorisé dès le démarrage. */
  private readonly theme = inject(ThemeService);
}
