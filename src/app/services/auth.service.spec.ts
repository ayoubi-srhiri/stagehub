import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { User } from '../models';
import { AuthService, SESSION_KEY } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  const sara: User = {
    id: 1,
    nom: 'Alaoui',
    prenom: 'Sara',
    email: 'sara@esin.ma',
    motDePasse: '1234',
    role: 'ETUDIANT',
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it("n'a aucun utilisateur connecté au départ", () => {
    expect(service.isAuthenticated()).toBeFalse();
    expect(service.isAdmin()).toBeFalse();
  });

  it("interroge /users?email=... (e-mail normalisé) et connecte l'utilisateur", () => {
    let prenom = '';
    service.login('  SARA@esin.ma ', '1234').subscribe((u) => (prenom = u.prenom));

    const req = http.expectOne(`${environment.apiUrl}/users?email=sara@esin.ma`);
    expect(req.request.method).toBe('GET');
    req.flush([sara]);

    expect(prenom).toBe('Sara');
    expect(service.isAuthenticated()).toBeTrue();
    expect(service.isEtudiant()).toBeTrue();
    expect(service.isAdmin()).toBeFalse();
  });

  it('ne stocke jamais le mot de passe dans la session', () => {
    service.login('sara@esin.ma', '1234').subscribe();
    http.expectOne(() => true).flush([sara]);

    const session = JSON.parse(localStorage.getItem(SESSION_KEY)!);
    expect(session.email).toBe('sara@esin.ma');
    expect(session.motDePasse).toBeUndefined();
    expect('motDePasse' in service.currentUser()!).toBeFalse();
  });

  it('renvoie une erreur si le mot de passe est incorrect', () => {
    let message = '';
    service.login('sara@esin.ma', 'faux').subscribe({ error: (e: Error) => (message = e.message) });
    http.expectOne(() => true).flush([sara]);

    expect(message).toBe('E-mail ou mot de passe incorrect.');
    expect(service.isAuthenticated()).toBeFalse();
  });

  it('renvoie une erreur si aucun utilisateur ne correspond', () => {
    let erreur = false;
    service.login('inconnu@esin.ma', '1234').subscribe({ error: () => (erreur = true) });
    http.expectOne(() => true).flush([]);
    expect(erreur).toBeTrue();
  });

  it('reconnaît un administrateur', () => {
    service.login('admin@esin.ma', 'admin').subscribe();
    http
      .expectOne(() => true)
      .flush([{ ...sara, id: 2, email: 'admin@esin.ma', motDePasse: 'admin', role: 'ADMIN' }]);
    expect(service.isAdmin()).toBeTrue();
    expect(service.isEtudiant()).toBeFalse();
  });

  it('déconnecte et efface la session', () => {
    service.login('sara@esin.ma', '1234').subscribe();
    http.expectOne(() => true).flush([sara]);

    service.logout();
    expect(service.currentUser()).toBeNull();
    expect(localStorage.getItem(SESSION_KEY)).toBeNull();
  });

  it('restaure la session depuis le localStorage', () => {
    const { motDePasse: _mdp, ...session } = sara;
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });

    const restaure = TestBed.inject(AuthService);
    expect(restaure.currentUser()?.prenom).toBe('Sara');
  });
});
