import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Offre, OffrePayload } from '../models';

/** Accès CRUD à la collection `offres` de json-server. */
@Injectable({ providedIn: 'root' })
export class OffreService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/offres`;

  /** Toutes les offres, entreprise incluse, les plus récentes d'abord. */
  getAll(): Observable<Offre[]> {
    return this.http.get<Offre[]>(this.url, {
      params: { _expand: 'entreprise', _sort: 'datePublication', _order: 'desc' },
    });
  }

  getById(id: number): Observable<Offre> {
    return this.http.get<Offre>(`${this.url}/${id}`, { params: { _expand: 'entreprise' } });
  }

  create(offre: OffrePayload): Observable<Offre> {
    return this.http.post<Offre>(this.url, offre);
  }

  update(id: number, offre: OffrePayload): Observable<Offre> {
    return this.http.put<Offre>(`${this.url}/${id}`, offre);
  }

  /** json-server supprime aussi les candidatures liées (ressources dépendantes `offreId`). */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
