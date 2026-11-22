import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EtatCandidature } from '../../models';
import { EtatBadgeComponent } from './etat-badge.component';

describe('EtatBadgeComponent', () => {
  let fixture: ComponentFixture<EtatBadgeComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [EtatBadgeComponent] });
    fixture = TestBed.createComponent(EtatBadgeComponent);
  });

  const cas: [EtatCandidature, string][] = [
    ['Envoyée', 'etat-envoyee'],
    ['Entretien', 'etat-entretien'],
    ['Acceptée', 'etat-acceptee'],
    ['Refusée', 'etat-refusee'],
  ];

  for (const [etat, classe] of cas) {
    it(`affiche « ${etat} » avec la classe ${classe}`, () => {
      fixture.componentRef.setInput('etat', etat);
      fixture.detectChanges();
      const span: HTMLElement = fixture.nativeElement.querySelector('span');
      expect(span.textContent).toContain(etat);
      expect(span.classList).toContain(classe);
      expect(span.getAttribute('aria-label')).toBe(`État : ${etat}`);
    });
  }
});
