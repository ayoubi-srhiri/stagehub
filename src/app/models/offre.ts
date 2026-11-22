import { Entreprise } from './entreprise';

/** Types de stage autorisés par le cahier des charges. */
export type TypeStage = 'PFE' | 'Été' | 'Alternance';

export const TYPES_STAGE: readonly TypeStage[] = ['PFE', 'Été', 'Alternance'];

/** Offre de stage (collection `offres`). */
export interface Offre {
  id: number;
  titre: string;
  description: string;
  entrepriseId: number;
  ville: string;
  type: TypeStage;
  /** Durée en mois. */
  duree: number;
  competences: string[];
  /** Date ISO (AAAA-MM-JJ). */
  datePublication: string;
  /** Date ISO (AAAA-MM-JJ). */
  dateLimite: string;
  /** Gratification mensuelle en MAD (champ ajouté). */
  remuneration?: number;
  /** Télétravail partiel possible (champ ajouté). */
  teletravail?: boolean;
  /** Présent uniquement quand l'API est appelée avec `_expand=entreprise`. */
  entreprise?: Entreprise;
}

/** Données envoyées à l'API (l'id est généré par json-server). */
export type OffrePayload = Omit<Offre, 'id' | 'entreprise'>;
