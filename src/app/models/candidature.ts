import { Offre } from './offre';
import { User } from './user';

/** États possibles d'une candidature. */
export type EtatCandidature = 'Envoyée' | 'Entretien' | 'Acceptée' | 'Refusée';

export const ETATS_CANDIDATURE: readonly EtatCandidature[] = [
  'Envoyée',
  'Entretien',
  'Acceptée',
  'Refusée',
];

/** Candidature d'un étudiant à une offre (collection `candidatures`). */
export interface Candidature {
  id: number;
  offreId: number;
  userId: number;
  lettreMotivation: string;
  /** Date ISO (AAAA-MM-JJ). */
  dateCandidature: string;
  etat: EtatCandidature;
  /** Présents avec `_expand=offre` / `_expand=user`. */
  offre?: Offre;
  user?: User;
}

export type CandidaturePayload = Omit<Candidature, 'id' | 'offre' | 'user'>;
