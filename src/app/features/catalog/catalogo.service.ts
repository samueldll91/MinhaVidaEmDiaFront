import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { CategoriaComSituacoes, Pergunta, SituacaoDetalhe } from './catalogo.models';

@Injectable({ providedIn: 'root' })
export class CatalogoService {
  private readonly http = inject(HttpClient);

  listarCategorias(): Observable<CategoriaComSituacoes[]> {
    return this.http.get<CategoriaComSituacoes[]>('/api/categorias');
  }

  obterSituacao(slug: string): Observable<SituacaoDetalhe> {
    return this.http.get<SituacaoDetalhe>(`/api/situacoes/${encodeURIComponent(slug)}`);
  }

  listarPerguntas(slug: string): Observable<Pergunta[]> {
    return this.http.get<Pergunta[]>(`/api/situacoes/${encodeURIComponent(slug)}/perguntas`);
  }
}
