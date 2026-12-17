import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';

import { dataLocalDe } from '../../core/datas/datas';
import { extrairMensagem } from '../../core/http/extrair-mensagem';
import { ToastService } from '../../core/ui/toast.service';
import { AnelProgresso } from '../../shared/anel-progresso';
import { PlanoResumo } from '../dashboard/painel.models';
import { PainelService } from '../dashboard/painel.service';
import { PlanejamentoService } from '../plans/planejamento.service';

@Component({
  selector: 'app-historico',
  imports: [RouterLink, AnelProgresso],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './historico.html',
  styleUrl: './historico.css'
})
export class Historico {
  private readonly painel = inject(PainelService);
  private readonly planos = inject(PlanejamentoService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  protected readonly carregando = signal(true);
  protected readonly erro = signal<string | null>(null);
  protected readonly lista = signal<PlanoResumo[]>([]);
  protected readonly processando = signal(false);

  constructor() {
    this.carregar();
  }

  protected carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);

    this.painel.historico().subscribe({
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

  protected dataConclusao(plano: PlanoResumo): string {
    return plano.concluidoEm ? dataLocalDe(plano.concluidoEm) : '';
  }

  protected proximoMes(plano: PlanoResumo): void {
    this.processando.set(true);

    this.planos.proximoMes(plano.id).subscribe({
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
}
