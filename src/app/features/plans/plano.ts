import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { descreverPrazo, diasAte, formatarData, maisAnosIso } from '../../core/datas/datas';
import { extrairMensagem } from '../../core/http/extrair-mensagem';
import { ToastService } from '../../core/ui/toast.service';
import { AnelProgresso } from '../../shared/anel-progresso';
import { Prioridade } from '../tasks/tarefa.models';
import { TarefaService } from '../tasks/tarefa.service';
import { EtapaDoPlano, Plano, TarefaDoPlano } from './planejamento.models';
import { PlanejamentoService } from './planejamento.service';

const PESO: Record<Prioridade, number> = { Baixa: 0, Media: 1, Alta: 2 };

@Component({
  selector: 'app-plano',
  imports: [ReactiveFormsModule, RouterLink, LucideDynamicIcon, AnelProgresso],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './plano.html',
  styleUrl: './plano.css'
})
export class PlanoPagina {
  private readonly planos = inject(PlanejamentoService);
  private readonly tarefas = inject(TarefaService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  private readonly dialogoEdicao = viewChild.required<ElementRef<HTMLDialogElement>>('dialogoEdicao');
  private readonly dialogoDescartar = viewChild.required<ElementRef<HTMLDialogElement>>('dialogoDescartar');

  protected readonly carregando = signal(true);
  protected readonly erro = signal<string | null>(null);
  protected readonly plano = signal<Plano | null>(null);
  protected readonly antecipadas = signal(0);
  protected readonly etapaAbertaInicial = signal<number | null>(null);
  protected readonly processando = signal(false);
  protected readonly ocupadas = signal<ReadonlySet<number>>(new Set<number>());

  // Progresso calculado a partir das tarefas na tela: o anel reage na hora ao marcar
  protected readonly total = computed(() => this.plano()?.etapas.reduce((n, e) => n + e.tarefas.length, 0) ?? 0);
  protected readonly concluidas = computed(
    () => this.plano()?.etapas.reduce((n, e) => n + e.tarefas.filter(t => t.status === 'Concluida').length, 0) ?? 0
  );
  protected readonly percentual = computed(() =>
    this.total() === 0 ? 0 : Math.round((100 * this.concluidas()) / this.total())
  );

  // Edição de tarefa
  protected readonly tarefaEmEdicao = signal<TarefaDoPlano | null>(null);
  protected readonly erroEdicao = signal<string | null>(null);
  protected readonly salvandoEdicao = signal(false);
  protected readonly tentouEdicao = signal(false);
  protected readonly limiteData = maisAnosIso(3);

  protected readonly formEdicao = this.fb.group({
    titulo: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(200)]],
    descricao: ['', [Validators.maxLength(1000)]],
    prioridade: this.fb.control<Prioridade>('Media', Validators.required),
    dataVencimento: ['', [Validators.required]]
  });

  protected readonly descreverPrazo = descreverPrazo;
  protected readonly formatarData = formatarData;

  constructor() {
    // Escuta o endereço: ao abrir outro plano (ex.: "próximo mês"), a tela se recarrega
    inject(ActivatedRoute).paramMap.pipe(takeUntilDestroyed()).subscribe(parametros => {
      this.carregar(Number(parametros.get('id')));
    });
  }

  // ---------- Carregar ----------

  private carregar(id: number): void {
    this.carregando.set(true);
    this.erro.set(null);
    this.antecipadas.set(Number(history.state?.['antecipadas'] ?? 0));

    if (!Number.isInteger(id)) {
      this.erro.set('Não encontramos esse planejamento.');
      this.carregando.set(false);
      return;
    }

    this.planos.obter(id).subscribe({
      next: plano => {
        this.plano.set(plano);
        this.etapaAbertaInicial.set(this.etapaAtual(plano.etapas));
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.erro.set(erro.status === 404 ? 'Não encontramos esse planejamento.' : extrairMensagem(erro));
        this.carregando.set(false);
      }
    });
  }

  // A etapa que começa aberta: a primeira que ainda tem tarefa pendente
  private etapaAtual(etapas: EtapaDoPlano[]): number | null {
    const comPendencia = etapas.find(e => e.tarefas.some(t => t.status === 'Pendente'));
    return (comPendencia ?? etapas[0])?.id ?? null;
  }

  // ---------- Textos ----------

  protected rotuloStatus(status: Plano['status']): string {
    return { Rascunho: 'Prévia', Ativo: 'Em andamento', Concluido: 'Concluído' }[status];
  }

  protected textoData(p: Plano): string {
    if (p.recorrente) return '';

    const dias = diasAte(p.dataAlvo);
    const quando = dias === 0 ? 'hoje' : dias === 1 ? 'amanhã' : dias > 1 ? `em ${dias} dias` : 'já passou';

    return `Data principal: ${formatarData(p.dataAlvo)} (${quando})`;
  }

  protected contagem(etapa: EtapaDoPlano): string {
    return `${etapa.tarefas.filter(t => t.status === 'Concluida').length}/${etapa.tarefas.length}`;
  }

  protected classePrazo(tarefa: TarefaDoPlano): string {
    if (tarefa.status === 'Concluida') return '';
    const dias = diasAte(tarefa.dataVencimento);
    return dias < 0 ? 'atrasada' : dias === 0 ? 'hoje' : '';
  }

  // ---------- Marcar e desmarcar ----------

  protected alternar(tarefa: TarefaDoPlano): void {
    if (this.ocupadas().has(tarefa.id)) return;

    const concluir = tarefa.status === 'Pendente';
    const anterior = tarefa.status;

    this.marcarOcupada(tarefa.id, true);
    this.mudarTarefa(tarefa.id, { status: concluir ? 'Concluida' : 'Pendente' });

    const chamada = concluir ? this.tarefas.concluir(tarefa.id) : this.tarefas.reabrir(tarefa.id);

    chamada.subscribe({
      next: resultado => {
        this.marcarOcupada(tarefa.id, false);
        this.plano.update(p => p && { ...p, status: resultado.plano.status });

        if (resultado.plano.status === 'Concluido') {
          this.toast.mostrar('Plano concluído. Tudo em dia.');
        } else if (concluir) {
          this.toast.mostrar('Tarefa concluída.', {
            rotulo: 'Desfazer',
            executar: () => this.desfazer(tarefa.id)
          });
        }
      },
      error: erro => {
        // Não deu certo: volta a tarefa para como estava
        this.marcarOcupada(tarefa.id, false);
        this.mudarTarefa(tarefa.id, { status: anterior });
        this.toast.erro(extrairMensagem(erro));
      }
    });
  }

  private desfazer(id: number): void {
    const tarefa = this.plano()?.etapas.flatMap(e => e.tarefas).find(t => t.id === id);
    if (tarefa?.status === 'Concluida') this.alternar(tarefa);
  }

  private marcarOcupada(id: number, ocupada: boolean): void {
    this.ocupadas.update(atual => {
      const novo = new Set(atual);
      if (ocupada) novo.add(id);
      else novo.delete(id);
      return novo;
    });
  }

  private mudarTarefa(id: number, mudanca: Partial<TarefaDoPlano>, reordenar = false): void {
    this.plano.update(p => {
      if (!p) return p;

      return {
        ...p,
        etapas: p.etapas.map(etapa => {
          if (!etapa.tarefas.some(t => t.id === id)) return etapa;

          const lista = etapa.tarefas.map(t => (t.id === id ? { ...t, ...mudanca } : t));
          return { ...etapa, tarefas: reordenar ? this.ordenar(lista) : lista };
        })
      };
    });
  }

  private ordenar(lista: TarefaDoPlano[]): TarefaDoPlano[] {
    return [...lista].sort(
      (a, b) =>
        a.dataVencimento.localeCompare(b.dataVencimento) || PESO[b.prioridade] - PESO[a.prioridade] || a.id - b.id
    );
  }

  // ---------- Rascunho: ativar e descartar ----------

  protected ativar(): void {
    const p = this.plano();
    if (!p) return;

    this.processando.set(true);

    this.planos.ativar(p.id).subscribe({
      next: ativo => {
        this.plano.set(ativo);
        this.antecipadas.set(0);
        this.processando.set(false);
        this.toast.mostrar('Plano ativado. Bom trabalho!');
      },
      error: erro => {
        this.processando.set(false);
        this.toast.erro(extrairMensagem(erro));
      }
    });
  }

  protected pedirDescarte(): void {
    this.dialogoDescartar().nativeElement.showModal();
  }

  protected cancelarDescarte(): void {
    this.dialogoDescartar().nativeElement.close();
  }

  protected confirmarDescarte(): void {
    const p = this.plano();
    if (!p) return;

    this.processando.set(true);

    this.planos.descartar(p.id).subscribe({
      next: () => {
        this.dialogoDescartar().nativeElement.close();
        this.toast.mostrar('Prévia descartada.');
        void this.router.navigateByUrl('/situacoes');
      },
      error: erro => {
        this.dialogoDescartar().nativeElement.close();
        this.processando.set(false);
        this.toast.erro(extrairMensagem(erro));
      }
    });
  }

  // ---------- Próximo mês ----------

  protected proximoMes(): void {
    const p = this.plano();
    if (!p) return;

    this.processando.set(true);

    this.planos.proximoMes(p.id).subscribe({
      next: novo => {
        this.processando.set(false);
        void this.router.navigate(['/planos', novo.id], { state: { antecipadas: novo.tarefasAntecipadas } });
      },
      error: erro => {
        this.processando.set(false);
        this.toast.erro(extrairMensagem(erro));
      }
    });
  }

  // ---------- Editar tarefa ----------

  protected editar(tarefa: TarefaDoPlano): void {
    this.tarefaEmEdicao.set(tarefa);
    this.erroEdicao.set(null);
    this.tentouEdicao.set(false);

    this.formEdicao.reset({
      titulo: tarefa.titulo,
      descricao: tarefa.descricao ?? '',
      prioridade: tarefa.prioridade,
      dataVencimento: tarefa.dataVencimento
    });

    this.dialogoEdicao().nativeElement.showModal();
  }

  protected fecharEdicao(): void {
    this.dialogoEdicao().nativeElement.close();
  }

  protected salvarEdicao(): void {
    this.tentouEdicao.set(true);

    const tarefa = this.tarefaEmEdicao();
    if (!tarefa || this.formEdicao.invalid) return;

    const valores = this.formEdicao.getRawValue();
    this.salvandoEdicao.set(true);
    this.erroEdicao.set(null);

    this.tarefas
      .atualizar(tarefa.id, {
        titulo: valores.titulo.trim(),
        descricao: valores.descricao.trim() || null,
        prioridade: valores.prioridade,
        dataVencimento: valores.dataVencimento
      })
      .subscribe({
        next: salva => {
          this.mudarTarefa(
            tarefa.id,
            {
              titulo: salva.titulo,
              descricao: salva.descricao,
              prioridade: salva.prioridade,
              dataVencimento: salva.dataVencimento
            },
            true
          );
          this.salvandoEdicao.set(false);
          this.fecharEdicao();
          this.toast.mostrar('Tarefa atualizada.');
        },
        error: erro => {
          this.erroEdicao.set(extrairMensagem(erro));
          this.salvandoEdicao.set(false);
        }
      });
  }

  protected erroDoCampo(campo: 'titulo' | 'dataVencimento'): string | null {
    const controle = this.formEdicao.controls[campo];
    if (!controle.invalid || !this.tentouEdicao()) return null;

    return campo === 'titulo' ? 'Informe um título com pelo menos 2 letras.' : 'Informe a data.';
  }
}
