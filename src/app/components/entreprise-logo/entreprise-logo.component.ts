import { Component, computed, input, signal } from '@angular/core';
import { Entreprise } from '../../models';

/** Logo d'entreprise, avec repli sur les initiales si l'image est absente ou introuvable. */
@Component({
  selector: 'app-entreprise-logo',
  template: `
    @if (entreprise()?.logoUrl && !erreur()) {
      <img
        [src]="entreprise()!.logoUrl"
        [alt]="'Logo ' + entreprise()!.nom"
        [width]="taille()"
        [height]="taille()"
        loading="lazy"
        (error)="erreur.set(true)"
      />
    } @else {
      <span class="initiales" [style.font-size.px]="taille() * 0.38">{{ initiales() }}</span>
    }
  `,
  styles: `
    :host {
      display: inline-grid;
      place-items: center;
      flex-shrink: 0;
      overflow: hidden;
      border-radius: 28%;
      background: var(--sh-surface-2);
    }
    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .initiales {
      font-weight: 700;
      color: var(--sh-primary);
    }
  `,
  host: {
    '[style.width.px]': 'taille()',
    '[style.height.px]': 'taille()',
  },
})
export class EntrepriseLogoComponent {
  readonly entreprise = input<Entreprise | undefined>();
  readonly taille = input(48);

  readonly erreur = signal(false);
  readonly initiales = computed(() =>
    (this.entreprise()?.nom ?? '?')
      .split(/\s+/)
      .slice(0, 2)
      .map((mot) => mot.charAt(0).toUpperCase())
      .join(''),
  );
}
