import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { extrairMensagem } from '../../core/http/extrair-mensagem';
import { TarefaLinha } from '../../shared/tarefa-linha';
import { TarefaLista } from './tarefa.models';
import { TarefaService } from './tarefa.service';

const FILTROS = [
  { chave: 'pendentes', rotulo: 'Pendentes', vazio: 'Nenhuma tarefa pendente. Tudo em dia.' },
  { chave: 'atrasadas', rotulo: 'Atrasadas', vazio: 'Nenhuma tarefa atrasada.' },
  { chave: 'hoje', rotulo: 'Hoje', vazio: 'Nada para hoje.' },
  { chave: 'semana', rotulo: 'Esta semana', vazio: 'Nada para os próximos 7 dias.' },
  { chave: 'concluidas', rotulo: 'Concluídas', vazio: 'Você ainda não concluiu nenhuma tarefa.' }
];

@Component({
  selector: 'app-tarefas',
  imports: [RouterLink, TarefaLinha],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tarefas.html',
  styleUrl: './tarefas.css'
})
export class Tarefas {
  private readonly tarefas = inject(TarefaService);

  protected readonly filtros = FILTROS;
  protected readonly filtro = signal('pendentes');
  protected readonly carregando = signal(true);
  protected readonly erro = signal<string | null>(null);
  protected readonly lista = signal<TarefaLista[]>([]);

  protected readonly textoVazio = computed(() => FILTROS.find(f => f.chave === this.filtro())?.vazio ?? '');

  constructor() {
    // O filtro vive no endereço (/tarefas?filtro=atrasadas), então dá para linkar direto para ele
    inject(ActivatedRoute).queryParamMap.pipe(takeUntilDestroyed()).subscribe(parametros => {
      const pedido = parametros.get('filtro') ?? 'pendentes';
      this.filtro.set(FILTROS.some(f => f.chave === pedido) ? pedido : 'pendentes');
      this.carregar();
    });
  }

  protected carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);

    this.tarefas.listar(this.filtro()).subscribe({
      next: lista => {
        this.lista.set(lista);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.erro.set(extrairMensagem(erro));
        this.carregando.set(false);
      }
    });
  }
}
