import { DOCUMENT } from '@angular/common';
import { Injectable, effect, inject, signal } from '@angular/core';

const THEME_KEY = 'stagehub.theme';

/** Mode clair / sombre (bonus), mémorisé dans le localStorage. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);

  readonly dark = signal<boolean>(this.preferenceInitiale());

  constructor() {
    effect(() => {
      const sombre = this.dark();
      this.document.documentElement.classList.toggle('dark', sombre);
      localStorage.setItem(THEME_KEY, sombre ? 'dark' : 'light');
    });
  }

  toggle(): void {
    this.dark.update((v) => !v);
  }

  private preferenceInitiale(): boolean {
    const enregistre = localStorage.getItem(THEME_KEY);
    if (enregistre) {
      return enregistre === 'dark';
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  }
}
