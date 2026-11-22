import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { EtatBadgeComponent } from '../../../components/etat-badge/etat-badge.component';
import { Candidature } from '../../../models';

/** Affiche la lettre de motivation d'une candidature (admin). */
@Component({
  selector: 'app-lettre-dialog',
  imports: [MatDialogModule, MatButtonModule, DatePipe, EtatBadgeComponent],
  template: `
    <h2 mat-dialog-title>Lettre de motivation</h2>
    <mat-dialog-content>
      <div class="meta">
        <div>
          <strong>{{ c.user?.prenom }} {{ c.user?.nom }}</strong>
          <span>{{ c.user?.email }}</span>
        </div>
        <app-etat-badge [etat]="c.etat" />
      </div>
      <p class="offre">
        {{ c.offre?.titre ?? 'Offre supprimée' }} · {{ c.offre?.entreprise?.nom }} — reçue le
        {{ c.dateCandidature | date: 'longDate' }}
      </p>
      <blockquote>{{ c.lettreMotivation }}</blockquote>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-flat-button mat-dialog-close>Fermer</button>
    </mat-dialog-actions>
  `,
  styles: `
    .meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .meta div {
      display: flex;
      flex-direction: column;
    }
    .meta span,
    .offre {
      font-size: 13px;
      color: var(--sh-muted);
    }
    blockquote {
      margin: 12px 0 0;
      padding: 16px;
      border-left: 4px solid var(--sh-primary);
      border-radius: 8px;
      line-height: 1.7;
      background: var(--sh-surface-2);
      color: var(--sh-text);
      white-space: pre-line;
    }
  `,
})
export class LettreDialogComponent {
  readonly c = inject<Candidature>(MAT_DIALOG_DATA);
}
