import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Offre } from '../../models';
import { OffreCardComponent } from './offre-card.component';

describe('OffreCardComponent', () => {
  let fixture: ComponentFixture<OffreCardComponent>;
  let el: HTMLElement;

  const offre: Offre = {
    id: 1,
    titre: 'Développeur Angular',
    description: 'Description',
    entrepriseId: 1,
    entreprise: { id: 1, nom: 'TechNova', ville: 'Casablanca', secteur: 'Logiciel', logoUrl: '' },
    ville: 'Casablanca',
    type: 'PFE',
    duree: 6,
    competences: ['Angular', 'TypeScript', 'RxJS', 'Material', 'Jasmine'],
    datePublication: '2026-11-01',
    dateLimite: '2099-12-31',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [OffreCardComponent],
      providers: [provideRouter([])],
    });
    fixture = TestBed.createComponent(OffreCardComponent);
    fixture.componentRef.setInput('offre', offre);
    fixture.detectChanges();
    el = fixture.nativeElement;
  });

  it("affiche le titre, l'entreprise, la ville, le type et la durée", () => {
    expect(el.querySelector('.title')?.textContent).toContain('Développeur Angular');
    expect(el.querySelector('.company-name')?.textContent).toContain('TechNova');
    expect(el.textContent).toContain('Casablanca');
    expect(el.querySelector('.pill-type-pfe')?.textContent).toContain('PFE');
    expect(el.textContent).toContain('6 mois');
  });

  it('limite les compétences affichées à 3 et indique le reste', () => {
    expect(el.querySelectorAll('.skill:not(.more)').length).toBe(3);
    expect(el.querySelector('.skill.more')?.textContent?.trim()).toBe('+2');
  });

  it('utilise le pipe joursRestants pour la date limite', () => {
    expect(el.textContent).toMatch(/Expire dans \d+ jours/);
  });

  it('lien vers le détail de l’offre (/offres/:id)', () => {
    expect(el.querySelector('a.title')?.getAttribute('href')).toBe('/offres/1');
  });

  it("n'affiche pas le bouton favori par défaut (visiteur)", () => {
    expect(el.querySelector('button.fav')).toBeNull();
  });

  it("émet favoriToggle au clic sur le cœur", () => {
    fixture.componentRef.setInput('afficherFavori', true);
    fixture.detectChanges();
    const emis: Offre[] = [];
    fixture.componentInstance.favoriToggle.subscribe((o) => emis.push(o));

    (el.querySelector('button.fav') as HTMLButtonElement).click();
    expect(emis).toEqual([offre]);
  });

  it("affiche le badge d'état à la place du bouton si l'étudiant a déjà postulé", () => {
    fixture.componentRef.setInput('etatCandidature', 'Entretien');
    fixture.detectChanges();
    expect(el.querySelector('app-etat-badge')?.textContent).toContain('Entretien');
    expect(el.querySelector('a.cta')).toBeNull();
  });

  it('marque une offre expirée', () => {
    fixture.componentRef.setInput('offre', { ...offre, dateLimite: '2020-01-01' });
    fixture.detectChanges();
    expect(el.querySelector('.card')?.classList).toContain('expired');
    expect(el.querySelector('.pill-expired')?.textContent).toContain('Expirée');
  });
});
