/** Minuscule + suppression des accents, pour une recherche tolérante (« ete » trouve « Été »). */
export function normaliser(texte: string | null | undefined): string {
  return (texte ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

/** Classe CSS associée à un type de stage. */
export function classeType(type: string): string {
  return `pill-type-${normaliser(type)}`;
}
