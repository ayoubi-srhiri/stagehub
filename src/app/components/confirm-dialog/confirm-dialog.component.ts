import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { Observable, map } from 'rxjs';

export interface ConfirmDialogData {
  titre: string;
  message: string;
  confirmer?: string;
  annuler?: string;
  /** Action destructrice : bouton rouge et icône d'avertissement. */
  danger?: boolean;
  icone?: string;
}

/** Boîte de dialogue de confirmation réutilisable (ex. avant suppression d'une offre). */
@Component({
  selector: 'app-confirm-dialog',
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="head" [class.danger]="data.danger">
      <div class="icon">
        <mat-icon>{{ data.icone ?? (data.danger ? 'warning' : 'help') }}</mat-icon>
      </div>
      <h2 mat-dialog-title>{{ data.titre }}</h2>
    </div>
    <mat-dialog-content>
      <p class="message">{{ data.message }}</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button [mat-dialog-close]="false">{{ data.annuler ?? 'Annuler' }}</button>
      <button
        mat-flat-button
        [class.btn-danger]="data.danger"
        [mat-dialog-close]="true"
        cdkFocusInitial
      >
        {{ data.confirmer ?? 'Confirmer' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    .head {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 20px 24px 0;
    }
    .head h2 {
      padding: 0 0 0 12px;
      margin: 0;
    }
    .head h2::before {
      display: none;
    }
    .icon {
      display: grid;
      place-items: center;
      width: 44px;
      height: 44px;
      flex-shrink: 0;
      border-radius: 12px;
      background: var(--sh-primary-soft);
      color: var(--sh-primary);
    }
    .danger .icon {
      background: var(--etat-refusee-bg);
      color: var(--etat-refusee-fg);
    }
    .message {
      margin: 8px 0 0;
      line-height: 1.6;
      color: var(--sh-muted);
    }
    .btn-danger {
      --mat-button-filled-container-color: #dc2626;
      --mat-button-filled-label-text-color: #fff;
    }
  `,
})
export class ConfirmDialogComponent {
  readonly data = inject<ConfirmDialogData>(MAT_DIALOG_DATA);
}

/** Ouvre la boîte de confirmation et émet `true` si l'utilisateur confirme. */
export function confirmer(dialog: MatDialog, data: ConfirmDialogData): Observable<boolean> {
  return dialog
    .open<ConfirmDialogComponent, ConfirmDialogData, boolean>(ConfirmDialogComponent, {
      data,
      width: '440px',
      maxWidth: '92vw',
      autoFocus: 'dialog',
    })
    .afterClosed()
    .pipe(map((resultat) => resultat === true));
}
