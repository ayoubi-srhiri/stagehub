import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

/** Carte d'indicateur pour le tableau de bord (F10). */
@Component({
  selector: 'app-stat-card',
  imports: [MatIconModule],
  template: `
    <div class="card surface">
      <div class="icon" [style.color]="couleur()" [style.background]="fond()">
        <mat-icon>{{ icone() }}</mat-icon>
      </div>
      <div>
        <p class="label">{{ libelle() }}</p>
        <p class="value">{{ valeur() }}</p>
        @if (detail()) {
          <p class="detail">{{ detail() }}</p>
        }
      </div>
    </div>
  `,
  styles: `
    .card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 18px 20px;
      height: 100%;
    }
    .icon {
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      border-radius: 14px;
      flex-shrink: 0;
    }
    .label {
      margin: 0;
      font-size: 13px;
      color: var(--sh-muted);
      font-weight: 500;
    }
    .value {
      margin: 2px 0 0;
      font-size: 28px;
      font-weight: 700;
      letter-spacing: -0.02em;
    }
    .detail {
      margin: 0;
      font-size: 12px;
      color: var(--sh-muted);
    }
  `,
})
export class StatCardComponent {
  readonly libelle = input.required<string>();
  readonly valeur = input.required<string | number>();
  readonly icone = input('insights');
  readonly couleur = input('var(--sh-primary)');
  readonly fond = input('var(--sh-primary-soft)');
  readonly detail = input('');
}
