import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { formatarData } from '../../core/datas/datas';
import { extrairMensagem } from '../../core/http/extrair-mensagem';
import { Plano } from './planejamento.models';
import { PlanejamentoService } from './planejamento.service';

// Temporário: mostra o rascunho que a API montou. A tela de verdade do plano (acordeões, marcar
// tarefas, ativar e ajustar respostas) chega na entrega 5.5.
@Component({
  selector: 'app-plano-provisorio',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (carregando()) {
      <div class="esqueleto" aria-busy="true"></div>
    } @else if (erro(); as mensagem) {
      <section class="bloco">
        <div class="aviso aviso-erro" role="alert">{{ mensagem }}</div>
        <a class="btn btn-secundario" routerLink="/situacoes">Ver as situações</a>
      </section>
    } @else if (plano(); as p) {
      <section class="bloco">
        <span class="selo selo-neutro">{{ p.status === 'Rascunho' ? 'Rascunho' : p.status }}</span>
        <h1>{{ p.titulo }}</h1>
        <p class="muted">
          {{ p.totalTarefas }} tarefas em {{ p.etapas.length }} etapas, com data de referência
          em {{ formatarData(p.dataAlvo) }}.
        </p>

        @if (antecipadas > 0) {
          <div class="aviso aviso-atencao" role="note">
            Alguns prazos já tinham passado. Colocamos {{ antecipadas }}
            {{ antecipadas === 1 ? 'tarefa' : 'tarefas' }} para hoje.
          </div>
        }

        @for (etapa of p.etapas; track etapa.id) {
          <article class="cartao etapa">
            <h2>{{ etapa.titulo }}</h2>
            <ul>
              @for (tarefa of etapa.tarefas; track tarefa.id) {
                <li>
                  <span class="data small muted">{{ formatarData(tarefa.dataVencimento) }}</span>
                  <span>{{ tarefa.titulo }}</span>
                </li>
              }
            </ul>
          </article>
        }

        <p class="muted small">
          Prévia provisória: a tela completa do plano, com marcar tarefas e ativar, chega na próxima entrega.
        </p>
      </section>
    }
  `,
  styles: `
    .bloco { display: grid; gap: var(--space-3); justify-items: start; max-width: 720px; }
    .etapa { display: grid; gap: var(--space-3); width: 100%; }
    .etapa h2 { font-size: 17px; }
    ul { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-2); }
    li { display: flex; gap: var(--space-3); align-items: baseline; }
    .data { min-width: 84px; font-variant-numeric: tabular-nums; }
  `
})
export class PlanoProvisorio {
  private readonly planos = inject(PlanejamentoService);
  private readonly id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));

  protected readonly carregando = signal(true);
  protected readonly erro = signal<string | null>(null);
  protected readonly plano = signal<Plano | null>(null);
  protected readonly formatarData = formatarData;

  // O aviso de "prazo apertado" vem só na resposta da criação; o questionário o repassa pela navegação
  protected readonly antecipadas: number = Number(history.state?.['antecipadas'] ?? 0);

  constructor() {
    if (!Number.isInteger(this.id)) {
      this.erro.set('Não encontramos esse planejamento.');
      this.carregando.set(false);
      return;
    }

    this.planos.obter(this.id).subscribe({
      next: plano => {
        this.plano.set(plano);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.erro.set(erro.status === 404 ? 'Não encontramos esse planejamento.' : extrairMensagem(erro));
        this.carregando.set(false);
      }
    });
  }
}
