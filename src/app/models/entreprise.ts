/** Entreprise partenaire (collection `entreprises`). */
export interface Entreprise {
  id: number;
  nom: string;
  ville: string;
  secteur: string;
  logoUrl: string;
  description?: string;
  siteWeb?: string;
  taille?: string;
}
