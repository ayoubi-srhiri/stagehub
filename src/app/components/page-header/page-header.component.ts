import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

/** En-tête de page (titre, sous-titre, icône) ; les actions sont projetées à droite. */
@Component({
  selector: 'app-page-header',
  imports: [MatIconModule],
  template: `
    <header>
      <div class="left">
        @if (icone()) {
          <div class="icon"><mat-icon>{{ icone() }}</mat-icon></div>
        }
        <div>
          <h1>{{ titre() }}</h1>
          @if (sousTitre()) {
            <p>{{ sousTitre() }}</p>
          }
        </div>
      </div>
      <div class="actions"><ng-content /></div>
    </header>
  `,
  styles: `
    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 16px;
      margin-bottom: 24px;
    }
    .left {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .icon {
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      border-radius: 14px;
      background: var(--sh-primary-soft);
      color: var(--sh-primary);
    }
    h1 {
      font-size: clamp(22px, 3vw, 28px);
      font-weight: 700;
    }
    p {
      margin: 4px 0 0;
      color: var(--sh-muted);
    }
    .actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
  `,
})
export class PageHeaderComponent {
  readonly titre = input.required<string>();
  readonly sousTitre = input('');
  readonly icone = input('');
}
