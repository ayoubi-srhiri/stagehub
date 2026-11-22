import { Candidature, EtatCandidature } from './candidature';
import { Offre, TypeStage } from './offre';

/** Offre accompagnée de son nombre de candidatures. */
export interface OffrePopulaire {
  offre: Offre;
  nbCandidatures: number;
}

/** Indicateurs du tableau de bord administrateur (F10). */
export interface DashboardStats {
  nbOffres: number;
  nbOffresActives: number;
  nbOffresExpirees: number;
  nbCandidatures: number;
  nbEntreprises: number;
  candidaturesParEtat: Record<EtatCandidature, number>;
  offresParType: Record<TypeStage, number>;
  offresPlusDemandees: OffrePopulaire[];
  tauxAcceptation: number;
  dernieresCandidatures: Candidature[];
}
