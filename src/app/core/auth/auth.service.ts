import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import {
  Observable, catchError, finalize, firstValueFrom, map, of, shareReplay, tap, timeout
} from 'rxjs';

import { AuthResponse, CadastroRequest, LoginRequest, Usuario } from './auth.models';

// Guarda a sessão da pessoa.
// - O token de acesso fica SÓ na memória (nunca em localStorage): some ao recarregar a página.
// - O refresh token fica num cookie HttpOnly que o JavaScript não enxerga: o navegador o envia sozinho.
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  private readonly usuarioAtual = signal<Usuario | null>(null);

  /** Quem está logado (ou null). Pode ser lido nos templates: usuario() */
  readonly usuario = this.usuarioAtual.asReadonly();
  readonly autenticado = computed(() => this.usuarioAtual() !== null);

  private token: string | null = null;
  private renovacao$?: Observable<string>;

  obterToken(): string | null {
    return this.token;
  }

  cadastrar(dados: CadastroRequest): Observable<Usuario> {
    return this.http.post<AuthResponse>('/api/auth/cadastro', dados).pipe(
      tap(resposta => this.aplicarSessao(resposta)),
      map(resposta => resposta.usuario)
    );
  }

  entrar(dados: LoginRequest): Observable<Usuario> {
    return this.http.post<AuthResponse>('/api/auth/login', dados).pipe(
      tap(resposta => this.aplicarSessao(resposta)),
      map(resposta => resposta.usuario)
    );
  }

  // Mesmo que a chamada falhe (sem rede, por exemplo), a sessão local é encerrada
  sair(): Observable<void> {
    return this.http.post<void>('/api/auth/logout', {}).pipe(
      catchError(() => of(undefined)),
      tap(() => this.encerrarLocal()),
      map(() => undefined)
    );
  }

  // Pede um token novo usando o cookie de refresh.
  // Se várias chamadas pedirem ao mesmo tempo, só UMA ida à API acontece e todas recebem o mesmo resultado.
  // (Isso é importante: o refresh token só vale uma vez.)
  renovar(): Observable<string> {
    if (!this.renovacao$) {
      this.renovacao$ = this.http.post<AuthResponse>('/api/auth/refresh', {}).pipe(
        tap(resposta => this.aplicarSessao(resposta)),
        map(resposta => resposta.accessToken),
        finalize(() => { this.renovacao$ = undefined; }),
        shareReplay({ bufferSize: 1, refCount: false })
      );
    }

    return this.renovacao$;
  }

  // Roda uma vez, ao abrir o aplicativo: se existir um cookie de sessão válido, a pessoa continua logada
  restaurarSessao(): Promise<void> {
    return firstValueFrom(
      this.renovar().pipe(
        timeout(8000),
        map(() => undefined),
        catchError(() => of(undefined))
      )
    ).then(() => undefined);
  }

  encerrarLocal(): void {
    this.token = null;
    this.usuarioAtual.set(null);
  }

  // SÓ PARA TESTE (entrega 5.1): estraga o token para simular a expiração. Será removido.
  invalidarTokenParaTeste(): void {
    if (this.token) this.token = 'token-invalido';
  }

  private aplicarSessao(resposta: AuthResponse): void {
    this.token = resposta.accessToken;
    this.usuarioAtual.set(resposta.usuario);
  }
}
