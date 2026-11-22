import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { ApiError } from '../utils/api-error';

/** Traduit une erreur HTTP en message compréhensible par l'utilisateur. */
export function traduireErreurHttp(err: HttpErrorResponse): string {
  switch (err.status) {
    case 0:
      return "Impossible de joindre l'API. Vérifiez que json-server est lancé sur le port 3000 (npm run api).";
    case 400:
      return 'Requête invalide.';
    case 404:
      return "La ressource demandée n'existe pas.";
    case 500:
      return 'Erreur interne du serveur.';
    default:
      return `Erreur ${err.status} lors de la communication avec le serveur.`;
  }
}

/** Normalise toutes les erreurs HTTP en `ApiError` avec un message en français (F8). */
export const errorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse) {
        console.error(`[HTTP ${err.status}] ${req.method} ${req.urlWithParams}`, err);
        return throwError(() => new ApiError(traduireErreurHttp(err), err.status));
      }
      return throwError(() => err);
    }),
  );
