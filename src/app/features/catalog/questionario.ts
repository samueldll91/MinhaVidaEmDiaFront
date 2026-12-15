import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { forkJoin } from 'rxjs';

import { hojeIso, maisAnosIso, opcoesDeMes } from '../../core/datas/datas';
import { extrairMensagem } from '../../core/http/extrair-mensagem';
import { PlanejamentoService } from '../plans/planejamento.service';
import { Pergunta, SituacaoDetalhe } from './catalogo.models';
import { CatalogoService } from './catalogo.service';

// Uma pergunta por vez. A tela escolhe o campo certo pelo TIPO da pergunta,
// então qualquer situação nova do catálogo funciona sem mexer aqui.
@Component({
  selector: 'app-questionario',
  imports: [RouterLink, LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './questionario.html',
  styleUrl: './questionario.css'
})
export class Questionario {
  private readonly catalogo = inject(CatalogoService);
  private readonly planos = inject(PlanejamentoService);
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly slug = inject(ActivatedRoute).snapshot.paramMap.get('slug') ?? '';

  // Limites dos campos de data e de mês (mesmas regras da API)
  protected readonly hoje = hojeIso();
  protected readonly limiteData = maisAnosIso(2);
  protected readonly meses = opcoesDeMes();

  protected readonly carregando = signal(true);
  protected readonly erroCarga = signal<string | null>(null);
  protected readonly situacao = signal<SituacaoDetalhe | null>(null);
  protected readonly perguntas = signal<Pergunta[]>([]);

  protected readonly indice = signal(0);
  protected readonly respostas = signal<Record<string, string>>({});
  protected readonly erroCampo = signal<string | null>(null);
  protected readonly erroApi = signal<string | null>(null);
  protected readonly enviando = signal(false);

  protected readonly total = computed(() => this.perguntas().length);
  protected readonly pergunta = computed(() => this.perguntas()[this.indice()] ?? null);
  protected readonly ultima = computed(() => this.indice() === this.total() - 1);
  protected readonly progresso = computed(() => (this.total() === 0 ? 0 : ((this.indice() + 1) / this.total()) * 100));
  protected readonly valorAtual = computed(() => {
    const atual = this.pergunta();
    return atual ? (this.respostas()[atual.chave] ?? '') : '';
  });

  constructor() {
    this.carregar();
  }

  protected carregar(): void {
    this.carregando.set(true);
    this.erroCarga.set(null);

    forkJoin({
      situacao: this.catalogo.obterSituacao(this.slug),
      perguntas: this.catalogo.listarPerguntas(this.slug)
    }).subscribe({
      next: ({ situacao, perguntas }) => {
        this.situacao.set(situacao);
        this.perguntas.set(perguntas);

        if (perguntas.length === 0) {
          this.erroCarga.set('Esta situação ainda não tem perguntas.');
        }

        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.erroCarga.set(erro.status === 404 ? 'Não encontramos essa situação.' : extrairMensagem(erro));
        this.carregando.set(false);
      }
    });
  }

  protected aoDigitar(evento: Event): void {
    const campo = evento.target as HTMLInputElement | HTMLSelectElement;
    this.definir(campo.value);
  }

  protected definir(valor: string): void {
    const atual = this.pergunta();
    if (!atual) return;

    this.respostas.update(r => ({ ...r, [atual.chave]: valor }));
    this.erroCampo.set(null);
  }

  protected avancar(evento?: Event): void {
    evento?.preventDefault();

    const atual = this.pergunta();
    if (!atual || this.enviando()) return;

    const erro = this.validar(atual, this.valorAtual().trim());
    if (erro) {
      this.erroCampo.set(erro);
      return;
    }

    this.erroCampo.set(null);

    if (this.ultima()) {
      this.enviar();
      return;
    }

    this.indice.update(i => i + 1);
    this.focarPergunta();
  }

  protected pular(): void {
    const atual = this.pergunta();
    if (!atual || atual.obrigatoria) return;

    this.definir('');
    this.avancar();
  }

  protected voltar(): void {
    this.erroCampo.set(null);
    this.erroApi.set(null);

    if (this.indice() > 0) {
      this.indice.update(i => i - 1);
      this.focarPergunta();
    } else {
      void this.router.navigate(['/situacoes', this.slug]);
    }
  }

  // Devolve a mensagem de erro, ou null se a resposta está boa
  private validar(pergunta: Pergunta, valor: string): string | null {
    if (valor === '') {
      return pergunta.obrigatoria ? 'Responda para continuar.' : null;
    }

    switch (pergunta.tipo) {
      case 'Data':
        return valor < this.hoje || valor > this.limiteData
          ? 'Escolha uma data entre hoje e dois anos à frente.'
          : null;

      case 'Mes':
        return this.meses.some(m => m.valor === valor) ? null : 'Escolha um mês da lista.';

      case 'Numero': {
        const numero = Number(valor);
        const min = pergunta.minimo;
        const max = pergunta.maximo;
        const intervalo = min !== null && max !== null ? ` de ${min} a ${max}` : '';

        if (!Number.isInteger(numero) || (min !== null && numero < min) || (max !== null && numero > max)) {
          return `Informe um número inteiro${intervalo}.`;
        }
        return null;
      }

      case 'SimNao':
      case 'EscolhaUnica':
        return pergunta.opcoes.some(o => o.valor === valor) ? null : 'Escolha uma das opções.';

      case 'Texto':
        return valor.length > 500 ? 'Use no máximo 500 caracteres.' : null;

      default:
        return 'Este tipo de pergunta ainda não é suportado.';
    }
  }

  private enviar(): void {
    this.enviando.set(true);
    this.erroApi.set(null);

    const respostas = this.perguntas()
      .map(p => ({ chave: p.chave, valor: (this.respostas()[p.chave] ?? '').trim() }))
      .filter(r => r.valor !== '');

    this.planos.criarRascunho(this.slug, respostas).subscribe({
      next: plano => {
        void this.router.navigate(['/planos', plano.id], { state: { antecipadas: plano.tarefasAntecipadas } });
      },
      error: erro => {
        this.erroApi.set(extrairMensagem(erro));
        this.enviando.set(false);
      }
    });
  }

  // Leva o foco para o título da pergunta, para leitores de tela anunciarem a nova pergunta
  private focarPergunta(): void {
    setTimeout(() => this.host.nativeElement.querySelector<HTMLElement>('#pergunta-titulo')?.focus());
  }
}
