import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { Plano, RespostaEnvio } from './planejamento.models';

@Injectable({ providedIn: 'root' })
export class PlanejamentoService {
  private readonly http = inject(HttpClient);

  criarRascunho(situacaoSlug: string, respostas: RespostaEnvio[]): Observable<Plano> {
    return this.http.post<Plano>('/api/planejamentos', { situacaoSlug, respostas });
  }

  obter(id: number): Observable<Plano> {
    return this.http.get<Plano>(`/api/planejamentos/${id}`);
  }

  atualizarRespostas(id: number, respostas: RespostaEnvio[]): Observable<Plano> {
    return this.http.put<Plano>(`/api/planejamentos/${id}/respostas`, { respostas });
  }

  ativar(id: number): Observable<Plano> {
    return this.http.post<Plano>(`/api/planejamentos/${id}/ativar`, {});
  }

  descartar(id: number): Observable<void> {
    return this.http.delete<void>(`/api/planejamentos/${id}`);
  }

  proximoMes(id: number): Observable<Plano> {
    return this.http.post<Plano>(`/api/planejamentos/${id}/proximo-mes`, {});
  }
}
