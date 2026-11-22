import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Candidature, EtatCandidature, Offre, TypeStage } from '../models';
import { DashboardService } from './dashboard.service';

function offre(id: number, type: TypeStage, dateLimite: string): Offre {
  return {
    id,
    titre: `Offre ${id}`,
    description: '',
    entrepriseId: 1,
    ville: 'Rabat',
    type,
    duree: 6,
    competences: [],
    datePublication: '2026-11-01',
    dateLimite,
  };
}

function cand(id: number, offreId: number, etat: EtatCandidature): Candidature {
  return { id, offreId, userId: 1, lettreMotivation: '', dateCandidature: `2026-11-${10 + id}`, etat };
}

describe('DashboardService.calculer', () => {
  let service: DashboardService;
  const aujourdhui = new Date(2026, 10, 22);

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(DashboardService);
  });

  it('calcule les indicateurs à partir des collections', () => {
    const offres = [
      offre(1, 'PFE', '2026-12-31'),
      offre(2, 'Été', '2026-11-01'), // expirée
      offre(3, 'PFE', '2027-01-15'),
    ];
    const candidatures = [
      cand(1, 1, 'Envoyée'),
      cand(2, 1, 'Acceptée'),
      cand(3, 1, 'Refusée'),
      cand(4, 3, 'Entretien'),
      cand(5, 3, 'Acceptée'),
    ];

    const s = service.calculer(offres, candidatures, 4, aujourdhui);

    expect(s.nbOffres).toBe(3);
    expect(s.nbOffresExpirees).toBe(1);
    expect(s.nbOffresActives).toBe(2);
    expect(s.nbCandidatures).toBe(5);
    expect(s.nbEntreprises).toBe(4);
    expect(s.candidaturesParEtat).toEqual({ Envoyée: 1, Entretien: 1, Acceptée: 2, Refusée: 1 });
    expect(s.offresParType).toEqual({ PFE: 2, Été: 1, Alternance: 0 });
    // 2 acceptées sur 3 traitées
    expect(s.tauxAcceptation).toBe(67);
    // Offres les plus demandées, sans les offres sans candidature
    expect(s.offresPlusDemandees.map((p) => [p.offre.id, p.nbCandidatures])).toEqual([
      [1, 3],
      [3, 2],
    ]);
    expect(s.dernieresCandidatures[0].id).toBe(5);
  });

  it('gère les collections vides', () => {
    const s = service.calculer([], [], 0, aujourdhui);
    expect(s.tauxAcceptation).toBe(0);
    expect(s.offresPlusDemandees).toEqual([]);
    expect(s.candidaturesParEtat['Envoyée']).toBe(0);
  });
});
