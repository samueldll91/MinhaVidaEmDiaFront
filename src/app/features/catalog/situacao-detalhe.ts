import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { extrairMensagem } from '../../core/http/extrair-mensagem';
import { SituacaoDetalhe } from './catalogo.models';
import { CatalogoService } from './catalogo.service';

@Component({
  selector: 'app-situacao-detalhe',
  imports: [RouterLink, LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './situacao-detalhe.html',
  styleUrl: './situacao-detalhe.css'
})
export class SituacaoDetalhePagina {
  private readonly catalogo = inject(CatalogoService);
  private readonly slug = inject(ActivatedRoute).snapshot.paramMap.get('slug') ?? '';

  protected readonly carregando = signal(true);
  protected readonly naoEncontrada = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly situacao = signal<SituacaoDetalhe | null>(null);

  constructor() {
    this.carregar();
  }

  protected carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);

    this.catalogo.obterSituacao(this.slug).subscribe({
      next: situacao => {
        this.situacao.set(situacao);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        if (erro.status === 404) {
          this.naoEncontrada.set(true);
        } else {
          this.erro.set(extrairMensagem(erro));
        }
        this.carregando.set(false);
      }
    });
  }

  protected duracao(dias: number): string {
    return dias < 14 ? `${dias} dias` : `cerca de ${Math.round(dias / 7)} semanas`;
  }
}
