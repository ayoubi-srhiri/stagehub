import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { Candidature, CandidaturePayload } from '../models';
import { CandidatureEnDoubleError, CandidatureService } from './candidature.service';

describe('CandidatureService', () => {
  let service: CandidatureService;
  let http: HttpTestingController;
  const url = `${environment.apiUrl}/candidatures`;

  const payload: CandidaturePayload = {
    offreId: 7,
    userId: 1,
    lettreMotivation: 'x'.repeat(120),
    dateCandidature: '2026-11-22',
    etat: 'Envoyée',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CandidatureService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('crée la candidature quand aucune candidature identique n’existe', () => {
    let creee: Candidature | undefined;
    service.create(payload).subscribe((c) => (creee = c));

    const verif = http.expectOne(`${url}?offreId=7&userId=1`);
    expect(verif.request.method).toBe('GET');
    verif.flush([]);

    const post = http.expectOne(url);
    expect(post.request.method).toBe('POST');
    expect(post.request.body).toEqual(payload);
    post.flush({ ...payload, id: 11 });

    expect(creee?.id).toBe(11);
  });

  it('refuse une candidature en double sans envoyer de POST', () => {
    let erreur: unknown;
    service.create(payload).subscribe({ error: (e) => (erreur = e) });

    http.expectOne(`${url}?offreId=7&userId=1`).flush([{ ...payload, id: 3 }]);
    http.expectNone((req) => req.method === 'POST');

    expect(erreur).toEqual(jasmine.any(CandidatureEnDoubleError));
    expect((erreur as Error).message).toBe('Vous avez déjà postulé à cette offre.');
  });

  it('findByOffreAndUser renvoie null si aucune candidature', () => {
    let resultat: Candidature | null | undefined;
    service.findByOffreAndUser(1, 2).subscribe((c) => (resultat = c));
    http.expectOne(`${url}?offreId=1&userId=2`).flush([]);
    expect(resultat).toBeNull();
  });

  it("met à jour uniquement l'état avec PATCH", () => {
    service.updateEtat(4, 'Acceptée').subscribe();
    const req = http.expectOne(`${url}/4`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ etat: 'Acceptée' });
    req.flush({});
  });

  it("rattache l'entreprise à l'offre de chaque candidature", () => {
    let liste: Candidature[] = [];
    service.getByUser(1).subscribe((l) => (liste = l));

    http
      .expectOne((r) => r.url === url && r.params.get('userId') === '1')
      .flush([{ ...payload, id: 1, offre: { id: 7, entrepriseId: 3, titre: 'Flutter' } }]);
    http
      .expectOne((r) => r.url === `${environment.apiUrl}/entreprises`)
      .flush([{ id: 3, nom: 'MarocPay', ville: 'Casablanca', secteur: 'FinTech', logoUrl: '' }]);

    expect(liste[0].offre?.entreprise?.nom).toBe('MarocPay');
  });
});
