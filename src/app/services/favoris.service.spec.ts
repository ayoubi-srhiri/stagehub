import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService, SESSION_KEY } from './auth.service';
import { FAVORIS_KEY_PREFIX, FavorisService } from './favoris.service';

describe('FavorisService', () => {
  function creer(sessionUserId: number | null) {
    localStorage.clear();
    if (sessionUserId !== null) {
      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ id: sessionUserId, nom: 'X', prenom: 'Y', email: 'x@y', role: 'ETUDIANT' }),
      );
    }
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    return { favoris: TestBed.inject(FavorisService), auth: TestBed.inject(AuthService) };
  }

  afterEach(() => localStorage.clear());

  it('ajoute puis retire une offre et persiste dans le localStorage', () => {
    const { favoris } = creer(1);
    expect(favoris.toggle(5)).toBeTrue();
    expect(favoris.isFavori(5)).toBeTrue();
    expect(JSON.parse(localStorage.getItem(FAVORIS_KEY_PREFIX + '1')!)).toEqual([5]);

    expect(favoris.toggle(5)).toBeFalse();
    expect(favoris.count()).toBe(0);
    expect(JSON.parse(localStorage.getItem(FAVORIS_KEY_PREFIX + '1')!)).toEqual([]);
  });

  it('recharge les favoris existants de l’utilisateur', () => {
    localStorage.setItem(FAVORIS_KEY_PREFIX + '3', JSON.stringify([2, 9]));
    localStorage.setItem(SESSION_KEY, JSON.stringify({ id: 3, nom: 'B', prenom: 'Y', email: 'y@e', role: 'ETUDIANT' }));
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const favoris = TestBed.inject(FavorisService);
    expect(favoris.favoris()).toEqual([2, 9]);
  });

  it('ignore une valeur corrompue dans le localStorage', () => {
    localStorage.setItem(FAVORIS_KEY_PREFIX + '4', '{pas du json');
    localStorage.setItem(SESSION_KEY, JSON.stringify({ id: 4, nom: 'T', prenom: 'I', email: 'i@e', role: 'ETUDIANT' }));
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    expect(TestBed.inject(FavorisService).favoris()).toEqual([]);
  });

  it('ne fait rien sans utilisateur connecté', () => {
    const { favoris } = creer(null);
    expect(favoris.toggle(1)).toBeFalse();
    expect(favoris.count()).toBe(0);
  });

  it('vide la liste affichée après déconnexion', () => {
    const { favoris, auth } = creer(1);
    favoris.toggle(8);
    auth.logout();
    expect(favoris.favoris()).toEqual([]);
    // Les favoris restent enregistrés pour la prochaine connexion.
    expect(JSON.parse(localStorage.getItem(FAVORIS_KEY_PREFIX + '1')!)).toEqual([8]);
  });
});
