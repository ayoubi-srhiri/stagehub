import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

export type TypeEtatPage = 'loading' | 'error' | 'empty';

/**
 * Affichage standard des états d'une page (F8) : chargement, erreur (avec « Réessayer »)
 * ou liste vide. Le contenu projeté permet d'ajouter une action (ex. un lien).
 */
@Component({
  selector: 'app-page-state',
  imports: [MatProgressSpinnerModule, MatIconModule, MatButtonModule],
  template: `
    <div class="state" [class]="type()" [attr.role]="type() === 'error' ? 'alert' : 'status'">
      @switch (type()) {
        @case ('loading') {
          <mat-spinner diameter="44" strokeWidth="4" />
          <p class="title">{{ titre() || 'Chargement en cours…' }}</p>
        }
        @case ('error') {
          <div class="icon"><mat-icon>cloud_off</mat-icon></div>
          <p class="title">{{ titre() || 'Une erreur est survenue' }}</p>
          @if (message()) {
            <p class="message">{{ message() }}</p>
          }
          <button mat-flat-button (click)="retry.emit()">
            <mat-icon>refresh</mat-icon> Réessayer
          </button>
        }
        @case ('empty') {
          <div class="icon"><mat-icon>{{ icone() }}</mat-icon></div>
          <p class="title">{{ titre() || 'Aucun résultat' }}</p>
          @if (message()) {
            <p class="message">{{ message() }}</p>
          }
        }
      }
      <ng-content />
    </div>
  `,
  styles: `
    .state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 10px;
      padding: 56px 24px;
      text-align: center;
      background: var(--sh-surface);
      border: 1px dashed var(--sh-border);
      border-radius: var(--sh-radius);
    }
    .icon {
      display: grid;
      place-items: center;
      width: 64px;
      height: 64px;
      border-radius: 20px;
      background: var(--sh-primary-soft);
      color: var(--sh-primary);
      margin-bottom: 4px;
    }
    .icon mat-icon {
      width: 32px;
      height: 32px;
      font-size: 32px;
    }
    .error .icon {
      background: var(--etat-refusee-bg);
      color: var(--etat-refusee-fg);
    }
    .title {
      margin: 6px 0 0;
      font-size: 17px;
      font-weight: 600;
    }
    .message {
      margin: 0 0 8px;
      max-width: 520px;
      color: var(--sh-muted);
      line-height: 1.55;
    }
  `,
})
export class PageStateComponent {
  readonly type = input.required<TypeEtatPage>();
  readonly titre = input('');
  readonly message = input('');
  readonly icone = input('search_off');
  readonly retry = output<void>();
}
