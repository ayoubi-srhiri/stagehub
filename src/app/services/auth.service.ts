import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { SessionUser, User } from '../models';

export const SESSION_KEY = 'stagehub.session';

/**
 * Authentification simplifiée (cf. §3 du cahier des charges) :
 * on vérifie e-mail + mot de passe dans la collection `users`.
 * L'utilisateur connecté est exposé sous forme de signal et conservé dans le localStorage
 * pour survivre à un rechargement de page.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/users`;

  private readonly _user = signal<SessionUser | null>(this.restaurerSession());

  readonly currentUser = this._user.asReadonly();
  readonly isAuthenticated = computed(() => this._user() !== null);
  readonly isAdmin = computed(() => this._user()?.role === 'ADMIN');
  readonly isEtudiant = computed(() => this._user()?.role === 'ETUDIANT');

  login(email: string, motDePasse: string): Observable<SessionUser> {
    return this.http
      .get<User[]>(this.url, { params: { email: email.trim().toLowerCase() } })
      .pipe(
        map((users) => {
          const user = users.find((u) => u.motDePasse === motDePasse);
          if (!user) {
            throw new Error('E-mail ou mot de passe incorrect.');
          }
          const { motDePasse: _ignore, ...session } = user;
          return session;
        }),
        tap((session) => {
          this._user.set(session);
          localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        }),
      );
  }

  logout(): void {
    this._user.set(null);
    localStorage.removeItem(SESSION_KEY);
  }

  private restaurerSession(): SessionUser | null {
    try {
      const brut = localStorage.getItem(SESSION_KEY);
      return brut ? (JSON.parse(brut) as SessionUser) : null;
    } catch {
      return null;
    }
  }
}
