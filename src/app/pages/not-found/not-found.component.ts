import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

/** F8 — Page 404 (route joker `**`). */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink, MatButtonModule, MatIconModule],
  template: `
    <div class="container wrap">
      <div class="code" aria-hidden="true">4<span><mat-icon>work_off</mat-icon></span>4</div>
      <h1>Page introuvable</h1>
      <p class="muted">
        L'adresse demandée n'existe pas ou n'est plus disponible. Vérifiez l'URL ou revenez à la liste
        des offres.
      </p>
      <div class="actions">
        <button mat-stroked-button (click)="location.back()">
          <mat-icon>arrow_back</mat-icon> Page précédente
        </button>
        <a mat-flat-button routerLink="/offres"><mat-icon>travel_explore</mat-icon> Voir les offres</a>
      </div>
    </div>
  `,
  styles: `
    .wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 80px 20px;
      text-align: center;
    }
    .code {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: clamp(90px, 18vw, 150px);
      font-weight: 900;
      line-height: 1;
      letter-spacing: -0.05em;
      background: var(--sh-hero);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
    .code span {
      display: grid;
      place-items: center;
      width: 0.8em;
      height: 0.8em;
      border-radius: 50%;
      background: var(--sh-primary-soft);
    }
    .code mat-icon {
      width: auto;
      height: auto;
      font-size: 0.45em;
      color: var(--sh-primary);
    }
    h1 {
      margin-top: 18px;
      font-size: 28px;
    }
    p {
      max-width: 460px;
      line-height: 1.6;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 12px;
      margin-top: 12px;
    }
  `,
})
export class NotFoundComponent {
  readonly location = inject(Location);
}
