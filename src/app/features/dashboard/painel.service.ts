import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { Dashboard, PlanoResumo } from './painel.models';

@Injectable({ providedIn: 'root' })
export class PainelService {
  private readonly http = inject(HttpClient);

  dashboard(): Observable<Dashboard> {
    return this.http.get<Dashboard>('/api/dashboard');
  }

  historico(): Observable<PlanoResumo[]> {
    return this.http.get<PlanoResumo[]>('/api/historico');
  }
}
