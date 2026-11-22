/** Erreur HTTP normalisée, avec un message lisible en français. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Récupère un message affichable à partir de n'importe quelle erreur. */
export function messageErreur(err: unknown, defaut = 'Une erreur inattendue est survenue.'): string {
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return defaut;
}
