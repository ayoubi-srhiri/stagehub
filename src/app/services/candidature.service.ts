import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, map, switchMap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Candidature, CandidaturePayload, Entreprise, EtatCandidature } from '../models';
import { EntrepriseService } from './entreprise.service';

/** Levée lorsqu'un étudiant tente de postuler deux fois à la même offre. */
export class CandidatureEnDoubleError extends Error {
  constructor() {
    super('Vous avez déjà postulé à cette offre.');
    this.name = 'CandidatureEnDoubleError';
  }
}

/** Accès à la collection `candidatures`. */
@Injectable({ providedIn: 'root' })
export class CandidatureService {
  private readonly http = inject(HttpClient);
  private readonly entrepriseService = inject(EntrepriseService);
  private readonly url = `${environment.apiUrl}/candidatures`;

  /** Toutes les candidatures (admin), avec l'offre, son entreprise et l'étudiant. */
  getAll(): Observable<Candidature[]> {
    const candidatures$ = this.http.get<Candidature[]>(this.url, {
      params: { _expand: ['offre', 'user'], _sort: 'dateCandidature', _order: 'desc' },
    });
    return this.avecEntreprises(candidatures$);
  }

  /** Candidatures d'un étudiant donné. */
  getByUser(userId: number): Observable<Candidature[]> {
    const candidatures$ = this.http.get<Candidature[]>(this.url, {
      params: { userId, _expand: 'offre', _sort: 'dateCandidature', _order: 'desc' },
    });
    return this.avecEntreprises(candidatures$);
  }

  /** Candidature existante d'un étudiant pour une offre, ou `null`. */
  findByOffreAndUser(offreId: number, userId: number): Observable<Candidature | null> {
    return this.http
      .get<Candidature[]>(this.url, { params: { offreId, userId } })
      .pipe(map((liste) => liste[0] ?? null));
  }

  /**
   * Dépose une candidature. On revérifie dans le service qu'aucune candidature n'existe déjà
   * pour ce couple (offre, étudiant) : impossible de postuler deux fois (F4).
   */
  create(payload: CandidaturePayload): Observable<Candidature> {
    return this.findByOffreAndUser(payload.offreId, payload.userId).pipe(
      switchMap((existante) =>
        existante
          ? throwError(() => new CandidatureEnDoubleError())
          : this.http.post<Candidature>(this.url, payload),
      ),
    );
  }

  updateEtat(id: number, etat: EtatCandidature): Observable<Candidature> {
    return this.http.patch<Candidature>(`${this.url}/${id}`, { etat });
  }

  /** Rattache l'entreprise à chaque offre (json-server ne gère pas l'expand imbriqué). */
  private avecEntreprises(candidatures$: Observable<Candidature[]>): Observable<Candidature[]> {
    return forkJoin([candidatures$, this.entrepriseService.getAll()]).pipe(
      map(([candidatures, entreprises]) => {
        const parId = new Map<number, Entreprise>(entreprises.map((e) => [e.id, e]));
        return candidatures.map((c) =>
          c.offre
            ? { ...c, offre: { ...c.offre, entreprise: parId.get(c.offre.entrepriseId) } }
            : c,
        );
      }),
    );
  }
}
