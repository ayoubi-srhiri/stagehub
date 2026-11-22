import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, map } from 'rxjs';
import {
  Candidature,
  DashboardStats,
  ETATS_CANDIDATURE,
  EtatCandidature,
  Offre,
  TYPES_STAGE,
  TypeStage,
} from '../models';
import { estExpiree } from '../utils/date.utils';
import { CandidatureService } from './candidature.service';
import { EntrepriseService } from './entreprise.service';
import { OffreService } from './offre.service';

/**
 * Calcule les indicateurs du tableau de bord (F10) à partir des trois collections.
 * Le calcul est une fonction pure (`calculer`), ce qui la rend facile à tester.
 */
@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly offreService = inject(OffreService);
  private readonly candidatureService = inject(CandidatureService);
  private readonly entrepriseService = inject(EntrepriseService);

  getStats(): Observable<DashboardStats> {
    return forkJoin([
      this.offreService.getAll(),
      this.candidatureService.getAll(),
      this.entrepriseService.getAll(),
    ]).pipe(
      map(([offres, candidatures, entreprises]) =>
        this.calculer(offres, candidatures, entreprises.length),
      ),
    );
  }

  calculer(
    offres: Offre[],
    candidatures: Candidature[],
    nbEntreprises: number,
    now: Date = new Date(),
  ): DashboardStats {
    const candidaturesParEtat = Object.fromEntries(
      ETATS_CANDIDATURE.map((e) => [e, 0]),
    ) as Record<EtatCandidature, number>;
    const parOffre = new Map<number, number>();
    for (const c of candidatures) {
      candidaturesParEtat[c.etat] = (candidaturesParEtat[c.etat] ?? 0) + 1;
      parOffre.set(c.offreId, (parOffre.get(c.offreId) ?? 0) + 1);
    }

    const offresParType = Object.fromEntries(TYPES_STAGE.map((t) => [t, 0])) as Record<
      TypeStage,
      number
    >;
    for (const o of offres) {
      offresParType[o.type] = (offresParType[o.type] ?? 0) + 1;
    }

    const nbExpirees = offres.filter((o) => estExpiree(o.dateLimite, now)).length;
    const traitees = candidaturesParEtat['Acceptée'] + candidaturesParEtat['Refusée'];

    const offresPlusDemandees = offres
      .map((offre) => ({ offre, nbCandidatures: parOffre.get(offre.id) ?? 0 }))
      .filter((p) => p.nbCandidatures > 0)
      .sort((a, b) => b.nbCandidatures - a.nbCandidatures || a.offre.titre.localeCompare(b.offre.titre))
      .slice(0, 5);

    return {
      nbOffres: offres.length,
      nbOffresActives: offres.length - nbExpirees,
      nbOffresExpirees: nbExpirees,
      nbCandidatures: candidatures.length,
      nbEntreprises,
      candidaturesParEtat,
      offresParType,
      offresPlusDemandees,
      tauxAcceptation:
        traitees === 0 ? 0 : Math.round((candidaturesParEtat['Acceptée'] / traitees) * 100),
      dernieresCandidatures: [...candidatures]
        .sort((a, b) => b.dateCandidature.localeCompare(a.dateCandidature) || b.id - a.id)
        .slice(0, 5),
    };
  }
}
