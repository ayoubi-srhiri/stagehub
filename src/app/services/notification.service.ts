import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

/** Messages de retour (succès / erreur / information) affichés en snackbar. */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly snackBar = inject(MatSnackBar);

  success(message: string): void {
    this.open(message, 'snack-success', 3500);
  }

  error(message: string): void {
    this.open(message, 'snack-error', 6000);
  }

  info(message: string): void {
    this.open(message, 'snack-info', 3500);
  }

  private open(message: string, panelClass: string, duration: number): void {
    this.snackBar.open(message, 'Fermer', {
      duration,
      panelClass: [panelClass],
      horizontalPosition: 'end',
      verticalPosition: 'bottom',
    });
  }
}
