import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { descreverPrazo, diasAte } from '../core/datas/datas';
import { extrairMensagem } from '../core/http/extrair-mensagem';
import { ToastService } from '../core/ui/toast.service';
import { TarefaLista, TarefaResultado } from '../features/tasks/tarefa.models';
import { TarefaService } from '../features/tasks/tarefa.service';

// Uma tarefa com caixa de marcar. Cuida sozinha de concluir, desfazer e dos avisos de erro.
@Component({
  selector: 'app-tarefa-linha',
  imports: [RouterLink, LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'listitem' },
  template: `
    <div class="linha" [class.feita]="feita()">
      <input
        type="checkbox"
        [id]="'tarefa-' + tarefa().id"
        [checked]="feita()"
        [disabled]="ocupada()"
        (change)="alternar()"
      />
      <label [for]="'tarefa-' + tarefa().id">
        <span class="titulo">{{ tarefa().titulo }}</span>
        <span class="meta small">
          <span class="prazo" [class]="classePrazo()">{{ prazo() }}</span>
          <span class="muted"> · {{ tarefa().planejamentoTitulo }}</span>
        </span>
      </label>

      @if (tarefa().prioridade === 'Alta' && !feita()) {
        <span class="selo selo-alerta">Alta</span>
      }

      <a class="btn-icone" [routerLink]="['/planos', tarefa().planejamentoId]" [attr.aria-label]="'Abrir o plano ' + tarefa().planejamentoTitulo">
        <svg class="ic" lucideIcon="arrow-right"></svg>
      </a>
    </div>
  `,
  styles: `
    :host { display: block; }
    .linha { display: flex; align-items: flex-start; gap: var(--space-3); padding: var(--space-3) 0; }
    input { width: 22px; height: 22px; margin: 1px 0 0; accent-color: var(--primary); flex: none; cursor: pointer; }
    input:disabled { cursor: progress; }
    label { flex: 1; display: grid; gap: 2px; cursor: pointer; }
    .titulo { font-weight: 500; }
    .feita .titulo { color: var(--muted); text-decoration: line-through; font-weight: 400; }
    .prazo { font-variant-numeric: tabular-nums; }
    .prazo.atrasada { color: var(--danger); font-weight: 500; }
    .prazo.hoje { color: var(--warn-text); font-weight: 500; }
  `
})
export class TarefaLinha {
  private readonly tarefas = inject(TarefaService);
  private readonly toast = inject(ToastService);

  readonly tarefa = input.required<TarefaLista>();
  readonly alterada = output<TarefaResultado>();

  // O que a pessoa acabou de fazer na tela, antes de a lista ser recarregada
  private readonly sobreposto = signal<TarefaLista['status'] | null>(null);
  protected readonly ocupada = signal(false);

  protected readonly feita = computed(() => (this.sobreposto() ?? this.tarefa().status) === 'Concluida');
  protected readonly prazo = computed(() =>
    this.feita() ? 'Concluída' : descreverPrazo(this.tarefa().dataVencimento)
  );
  protected readonly classePrazo = computed(() => {
    if (this.feita()) return '';
    const dias = diasAte(this.tarefa().dataVencimento);
    return dias < 0 ? 'atrasada' : dias === 0 ? 'hoje' : '';
  });

  constructor() {
    // Quando a lista traz dados novos, vale o que veio do servidor
    effect(() => {
      this.tarefa();
      this.sobreposto.set(null);
    });
  }

  protected alternar(): void {
    if (this.ocupada()) return;

    const concluir = !this.feita();
    this.sobreposto.set(concluir ? 'Concluida' : 'Pendente');
    this.ocupada.set(true);

    const chamada = concluir ? this.tarefas.concluir(this.tarefa().id) : this.tarefas.reabrir(this.tarefa().id);

    chamada.subscribe({
      next: resultado => {
        this.ocupada.set(false);
        this.alterada.emit(resultado);

        if (resultado.plano.status === 'Concluido') {
          this.toast.mostrar('Plano concluído. Tudo em dia.');
        } else if (concluir) {
          this.toast.mostrar('Tarefa concluída.', { rotulo: 'Desfazer', executar: () => this.alternar() });
        }
      },
      error: erro => {
        this.ocupada.set(false);
        this.sobreposto.set(concluir ? 'Pendente' : 'Concluida');
        this.toast.erro(extrairMensagem(erro));
      }
    });
  }
}
