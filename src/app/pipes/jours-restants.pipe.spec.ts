import { JoursRestantsPipe } from './jours-restants.pipe';

describe('JoursRestantsPipe', () => {
  const pipe = new JoursRestantsPipe();
  const ref = new Date(2026, 10, 22, 15, 30); // 22 novembre 2026, 15h30

  it('affiche « Expire dans N jours »', () => {
    expect(pipe.transform('2026-11-27', ref)).toBe('Expire dans 5 jours');
    expect(pipe.transform('2026-12-31', ref)).toBe('Expire dans 39 jours');
  });

  it('gère aujourd’hui et demain', () => {
    expect(pipe.transform('2026-11-22', ref)).toBe("Expire aujourd'hui");
    expect(pipe.transform('2026-11-23', ref)).toBe('Expire demain');
  });

  it('affiche « Expirée » pour une date passée', () => {
    expect(pipe.transform('2026-11-21', ref)).toBe('Expirée');
    expect(pipe.transform('2025-01-01', ref)).toBe('Expirée');
  });

  it('renvoie une chaîne vide pour une valeur absente ou invalide', () => {
    expect(pipe.transform(null, ref)).toBe('');
    expect(pipe.transform(undefined, ref)).toBe('');
    expect(pipe.transform('pas-une-date', ref)).toBe('');
  });
});
