import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  template: `
    <footer>
      <div class="container inner">
        <div class="brand">
          <img src="favicon.svg" alt="" width="26" height="26" />
          <span>Stage<strong>Hub</strong></span>
          <span class="muted">— offres de stage et candidatures de l'ESIN</span>
        </div>
        <nav aria-label="Liens de pied de page">
          <a routerLink="/offres">Offres</a>
          <a routerLink="/login">Connexion</a>
        </nav>
        <p class="muted small">
          Mini-projet Advanced Front-end Dev — 5ᵉ année Génie Logiciel · 2026–2027
        </p>
      </div>
    </footer>
  `,
  styles: `
    footer {
      margin-top: auto;
      border-top: 1px solid var(--sh-border);
      background: var(--sh-surface);
    }
    .inner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px 24px;
      padding-top: 22px;
      padding-bottom: 22px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      font-size: 14px;
    }
    .brand strong {
      color: var(--sh-primary);
    }
    nav {
      display: flex;
      gap: 18px;
    }
    nav a {
      font-size: 14px;
      color: var(--sh-muted);
      text-decoration: none;
    }
    nav a:hover {
      color: var(--sh-primary);
    }
    .small {
      width: 100%;
      margin: 0;
      font-size: 12.5px;
    }
  `,
})
export class FooterComponent {}
