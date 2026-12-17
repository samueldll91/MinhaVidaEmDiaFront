import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { AtualizarTarefa, TarefaLista, TarefaResultado } from './tarefa.models';

@Injectable({ providedIn: 'root' })
export class TarefaService {
  private readonly http = inject(HttpClient);

  // filtro: pendentes, atrasadas, hoje, semana, proximas ou concluidas
  listar(filtro: string): Observable<TarefaLista[]> {
    return this.http.get<TarefaLista[]>('/api/tarefas', { params: { filtro } });
  }

  concluir(id: number): Observable<TarefaResultado> {
    return this.http.post<TarefaResultado>(`/api/tarefas/${id}/concluir`, {});
  }

  reabrir(id: number): Observable<TarefaResultado> {
    return this.http.post<TarefaResultado>(`/api/tarefas/${id}/reabrir`, {});
  }

  atualizar(id: number, dados: AtualizarTarefa): Observable<TarefaLista> {
    return this.http.put<TarefaLista>(`/api/tarefas/${id}`, dados);
  }
}
