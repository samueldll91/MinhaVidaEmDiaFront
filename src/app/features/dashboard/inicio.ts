import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { extrairMensagem } from '../../core/http/extrair-mensagem';
import { AnelProgresso } from '../../shared/anel-progresso';
import { TarefaLinha } from '../../shared/tarefa-linha';
import { Dashboard, PlanoResumo } from './painel.models';
import { PainelService } from './painel.service';

@Component({
  selector: 'app-inicio',
  imports: [RouterLink, LucideDynamicIcon, AnelProgresso, TarefaLinha],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './inicio.html',
  styleUrl: './inicio.css'
})
export class Inicio {
  private readonly painel = inject(PainelService);

  protected readonly carregando = signal(true);
  protected readonly erro = signal<string | null>(null);
  protected readonly dados = signal<Dashboard | null>(null);

  // A frase de cima responde à pergunta "o que eu faço agora?"
  protected readonly resumo = computed(() => {
    const d = this.dados();
    if (!d) return '';

    if (d.totalParaHoje > 0) {
      return `Você tem ${d.totalParaHoje} ${d.totalParaHoje === 1 ? 'tarefa' : 'tarefas'} para hoje.`;
    }
    if (d.totalAtrasadas > 0) return 'Vamos colocar as tarefas atrasadas em dia?';
    if (d.emAndamento.length > 0) return 'Tudo em dia por aqui.';
    return 'O que você quer resolver hoje?';
  });

  constructor() {
    this.carregar();
  }

  protected carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);

    this.painel.dashboard().subscribe({
      next: dados => {
        this.dados.set(dados);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.erro.set(extrairMensagem(erro));
        this.carregando.set(false);
      }
    });
  }

  // Depois de marcar uma tarefa, atualiza os números e as listas sem piscar a tela
  protected recarregarSilencioso(): void {
    setTimeout(() => {
      this.painel.dashboard().subscribe({ next: dados => this.dados.set(dados) });
    }, 900);
  }

  protected textoDias(plano: PlanoResumo): string {
    if (plano.recorrente || plano.diasParaDataAlvo === null) return '';

    const dias = plano.diasParaDataAlvo;
    if (dias === 0) return 'É hoje';
    if (dias === 1) return 'É amanhã';
    return dias > 1 ? `Em ${dias} dias` : 'A data já passou';
  }
}
