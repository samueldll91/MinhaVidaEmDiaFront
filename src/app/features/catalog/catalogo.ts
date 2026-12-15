import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { extrairMensagem } from '../../core/http/extrair-mensagem';
import { CategoriaComSituacoes } from './catalogo.models';
import { CatalogoService } from './catalogo.service';

@Component({
  selector: 'app-catalogo',
  imports: [RouterLink, LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css'
})
export class Catalogo {
  private readonly catalogo = inject(CatalogoService);

  protected readonly carregando = signal(true);
  protected readonly erro = signal<string | null>(null);
  protected readonly categorias = signal<CategoriaComSituacoes[]>([]);

  constructor() {
    this.carregar();
  }

  protected carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);

    this.catalogo.listarCategorias().subscribe({
      next: categorias => {
        this.categorias.set(categorias);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.erro.set(extrairMensagem(erro));
        this.carregando.set(false);
      }
    });
  }

  // 45 dias -> "cerca de 6 semanas"
  protected duracao(dias: number): string {
    return dias < 14 ? `${dias} dias` : `cerca de ${Math.round(dias / 7)} semanas`;
  }
}
