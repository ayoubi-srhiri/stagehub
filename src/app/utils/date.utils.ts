/** Date du jour au format ISO court (AAAA-MM-JJ), en heure locale. */
export function todayIso(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Nombre de jours entiers entre aujourd'hui et la date donnée (négatif si passée). */
export function joursAvant(dateIso: string, now: Date = new Date()): number {
  const [y, m, d] = dateIso.slice(0, 10).split('-').map(Number);
  const cible = Date.UTC(y, m - 1, d);
  const aujourdhui = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((cible - aujourdhui) / 86_400_000);
}

/** Une offre est expirée quand sa date limite est strictement passée. */
export function estExpiree(dateLimite: string, now: Date = new Date()): boolean {
  return joursAvant(dateLimite, now) < 0;
}
