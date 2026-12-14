import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { AuthService } from '../../core/auth/auth.service';
import { extrairMensagem } from '../../core/http/extrair-mensagem';

// Página temporária de desenvolvimento: confere cores, fonte, ícones, a conexão com a API
// e a sessão (login, renovação do token). Será removida antes do lançamento.
@Component({
  selector: 'app-guia-visual',
  imports: [LucideDynamicIcon, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="pagina">
      <header class="topo">
        <div>
          <h1>Guia visual</h1>
          <p class="muted">Conferência da fundação do front-end (entregas 5.0 e 5.1).</p>
        </div>
        <button class="botao" type="button" (click)="alternarTema()">Alternar tema</button>
      </header>

      <section>
        <h2>Sessão (teste da 5.1)</h2>
        <div class="cartao">
          @if (usuario(); as u) {
            <p>Logado como <strong>{{ u.nome }}</strong> ({{ u.email }})</p>
          } @else {
            <p>Você é um <strong>visitante</strong> (não está logado).</p>
          }

          <div class="campos">
            <input #nome aria-label="Nome (só no cadastro)" placeholder="Nome (só no cadastro)" autocomplete="name" />
            <input #email aria-label="E-mail" placeholder="E-mail" type="email" autocomplete="email" />
            <input #senha aria-label="Senha" placeholder="Senha (mínimo 8)" type="password" autocomplete="current-password" />
          </div>

          <div class="linha">
            <button class="botao" type="button" (click)="cadastrar(nome.value, email.value, senha.value)">Cadastrar</button>
            <button class="botao botao-primario" type="button" (click)="entrar(email.value, senha.value)">Entrar</button>
            <button class="botao" type="button" (click)="sair()">Sair</button>
          </div>

          <div class="linha">
            <button class="botao" type="button" (click)="buscarCategorias()">Buscar categorias (rota protegida)</button>
            <button class="botao" type="button" (click)="invalidarToken()">Invalidar o token (simular expiração)</button>
            <a class="botao botao-link" routerLink="/protegida">Ir para a área protegida</a>
          </div>

          @if (registro().length > 0) {
            <ul class="registro">
              @for (linha of registro(); track $index) {
                <li>{{ linha }}</li>
              }
            </ul>
          }
        </div>
      </section>

      <section>
        <h2>Cores</h2>
        <div class="cores">
          @for (cor of cores; track cor.variavel) {
            <div class="cor">
              <span class="amostra" [style.background]="'var(' + cor.variavel + ')'"></span>
              <span class="small">{{ cor.nome }}</span>
            </div>
          }
        </div>
      </section>

      <section>
        <h2>Tipografia (Inter)</h2>
        <div class="cartao">
          <h1>Título de página, 28</h1>
          <h2>Título de seção, 20</h2>
          <h3>Título de cartão, 16</h3>
          <p>Texto base de 15 pixels, legível no celular e no computador. 0123456789</p>
          <p class="muted small">Texto auxiliar de 13 pixels.</p>
        </div>
      </section>

      <section>
        <h2>Ícones (Lucide)</h2>
        <div class="icones">
          @for (nome of icones; track nome) {
            <div class="icone">
              <svg class="ic" [lucideIcon]="nome"></svg>
              <span class="small muted">{{ nome }}</span>
            </div>
          }
        </div>
      </section>

      <section>
        <h2>Anel de progresso</h2>
        <div class="anel" style="--p: 68"><span>68%</span></div>
      </section>

      <section>
        <h2>Conexão com a API</h2>
        <div class="cartao">
          <button class="botao botao-primario" type="button" (click)="testarApi()">Testar a API</button>
          @if (resultadoApi()) {
            <p class="resultado">{{ resultadoApi() }}</p>
          }
        </div>
      </section>
    </main>
  `,
  styles: `
    .pagina { max-width: 880px; margin: 0 auto; padding: var(--space-6) var(--space-4) var(--space-7); display: grid; gap: var(--space-6); }
    .topo { display: flex; justify-content: space-between; align-items: flex-start; gap: var(--space-4); }
    section { display: grid; gap: var(--space-3); }
    .cartao { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow); padding: var(--space-4); display: grid; gap: var(--space-3); }
    .cores { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: var(--space-3); }
    .cor { display: grid; gap: var(--space-1); }
    .amostra { height: 44px; border-radius: var(--radius-sm); border: 1px solid var(--border); }
    .icones { display: flex; flex-wrap: wrap; gap: var(--space-4); }
    .icone { display: grid; justify-items: center; gap: var(--space-1); min-width: 84px; color: var(--primary); }
    .botao { height: 44px; padding: 0 var(--space-4); border-radius: var(--radius-sm); border: 1px solid var(--border); background: var(--surface); }
    .botao-primario { background: var(--primary); color: var(--on-primary); border-color: var(--primary); font-weight: 500; }
    .botao-link { display: inline-flex; align-items: center; text-decoration: none; color: var(--text); }
    .resultado { background: var(--primary-soft); color: var(--primary); border-radius: var(--radius-sm); padding: var(--space-3); }
    .campos { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: var(--space-2); }
    input { height: 44px; border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 0 var(--space-3); background: var(--bg); }
    .linha { display: flex; flex-wrap: wrap; gap: var(--space-2); }
    .registro { margin: 0; padding: var(--space-3) var(--space-4); background: var(--primary-soft); border-radius: var(--radius-sm); font-size: 13px; display: grid; gap: var(--space-1); }
    .anel { width: 96px; height: 96px; border-radius: 50%; display: grid; place-items: center;
            background: conic-gradient(var(--primary) calc(var(--p) * 1%), var(--border) 0); }
    .anel span { width: calc(100% - 14px); height: calc(100% - 14px); border-radius: 50%; background: var(--surface);
                 display: grid; place-items: center; font-weight: 600; font-size: 20px; letter-spacing: -.02em; }
  `
})
export class GuiaVisual {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  protected readonly usuario = this.auth.usuario;
  protected readonly resultadoApi = signal('');
  protected readonly registro = signal<string[]>([]);

  protected readonly cores = [
    { nome: 'Fundo', variavel: '--bg' },
    { nome: 'Superfície', variavel: '--surface' },
    { nome: 'Borda', variavel: '--border' },
    { nome: 'Texto', variavel: '--text' },
    { nome: 'Texto secundário', variavel: '--muted' },
    { nome: 'Primária', variavel: '--primary' },
    { nome: 'Primária suave', variavel: '--primary-soft' },
    { nome: 'Atenção (fundo)', variavel: '--warn-bg' },
    { nome: 'Atraso', variavel: '--danger' },
    { nome: 'Atraso (fundo)', variavel: '--danger-soft' }
  ];

  protected readonly icones = [
    'house', 'compass', 'circle-check', 'history', 'package', 'plane', 'receipt',
    'triangle-alert', 'plus', 'arrow-left', 'circle', 'log-out', 'chevron-down', 'check'
  ];

  protected alternarTema(): void {
    const raiz = document.documentElement;
    const escuroAgora = raiz.dataset['theme'] === 'dark'
      || (raiz.dataset['theme'] !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);

    raiz.dataset['theme'] = escuroAgora ? 'light' : 'dark';
  }

  protected testarApi(): void {
    this.resultadoApi.set('Testando...');

    this.http.get('/api/categorias', { observe: 'response' }).subscribe({
      next: resposta => this.resultadoApi.set(`A API respondeu com status ${resposta.status}.`),
      error: (erro: HttpErrorResponse) => {
        if (erro.status === 0) {
          this.resultadoApi.set('Não foi possível falar com a API. Ela está no ar? O proxy está ativo?');
        } else {
          this.resultadoApi.set(`A API respondeu com status ${erro.status}.`);
        }
      }
    });
  }

  // ---------- Teste da sessão (5.1) ----------

  protected cadastrar(nome: string, email: string, senha: string): void {
    this.auth.cadastrar({ nome, email, senha, aceitouTermos: true }).subscribe({
      next: usuario => this.anotar(`Conta criada. Logado como ${usuario.nome}.`),
      error: erro => this.anotar(`Cadastro falhou: ${extrairMensagem(erro)}`)
    });
  }

  protected entrar(email: string, senha: string): void {
    this.auth.entrar({ email, senha }).subscribe({
      next: usuario => this.anotar(`Login feito. Olá, ${usuario.nome}.`),
      error: erro => this.anotar(`Login falhou: ${extrairMensagem(erro)}`)
    });
  }

  protected sair(): void {
    this.auth.sair().subscribe(() => this.anotar('Você saiu.'));
  }

  protected buscarCategorias(): void {
    this.http.get<unknown[]>('/api/categorias').subscribe({
      next: categorias => this.anotar(`Rota protegida respondeu: ${categorias.length} categoria(s).`),
      error: (erro: HttpErrorResponse) =>
        this.anotar(`Rota protegida falhou (status ${erro.status}): ${extrairMensagem(erro)}`)
    });
  }

  protected invalidarToken(): void {
    this.auth.invalidarTokenParaTeste();
    this.anotar('Token estragado. Agora clique em "Buscar categorias": ele deve ser renovado sozinho.');
  }

  private anotar(texto: string): void {
    this.registro.update(linhas => [texto, ...linhas].slice(0, 8));
  }
}
