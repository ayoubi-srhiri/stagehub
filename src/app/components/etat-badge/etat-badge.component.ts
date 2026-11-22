import { Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { EtatCandidature } from '../../models';
import { normaliser } from '../../utils/text.utils';

const ICONES: Record<EtatCandidature, string> = {
  Envoyée: 'send',
  Entretien: 'event_available',
  Acceptée: 'check_circle',
  Refusée: 'cancel',
};

/**
 * Badge coloré représentant l'état d'une candidature (F5) :
 * Envoyée = bleu, Entretien = orange, Acceptée = vert, Refusée = rouge.
 */
@Component({
  selector: 'app-etat-badge',
  imports: [MatIconModule],
  template: `
    <span [class]="classe()" role="status" [attr.aria-label]="'État : ' + etat()">
      <mat-icon aria-hidden="true">{{ icone() }}</mat-icon>
      {{ etat() }}
    </span>
  `,
  styles: `
    :host {
      display: inline-flex;
    }
    span {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 12px 4px 8px;
      border-radius: 999px;
      font-size: 12.5px;
      font-weight: 600;
      line-height: 18px;
      white-space: nowrap;
    }
    mat-icon {
      width: 16px;
      height: 16px;
      font-size: 16px;
    }
    .etat-envoyee {
      background: var(--etat-envoyee-bg);
      color: var(--etat-envoyee-fg);
    }
    .etat-entretien {
      background: var(--etat-entretien-bg);
      color: var(--etat-entretien-fg);
    }
    .etat-acceptee {
      background: var(--etat-acceptee-bg);
      color: var(--etat-acceptee-fg);
    }
    .etat-refusee {
      background: var(--etat-refusee-bg);
      color: var(--etat-refusee-fg);
    }
  `,
})
export class EtatBadgeComponent {
  readonly etat = input.required<EtatCandidature>();

  readonly classe = computed(() => `badge etat-${normaliser(this.etat())}`);
  readonly icone = computed(() => ICONES[this.etat()] ?? 'circle');
}
