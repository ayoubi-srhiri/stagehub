import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Entreprise } from '../models';

/** Lecture de la collection `entreprises`. */
@Injectable({ providedIn: 'root' })
export class EntrepriseService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/entreprises`;

  getAll(): Observable<Entreprise[]> {
    return this.http.get<Entreprise[]>(this.url, { params: { _sort: 'nom', _order: 'asc' } });
  }

  getById(id: number): Observable<Entreprise> {
    return this.http.get<Entreprise>(`${this.url}/${id}`);
  }
}
