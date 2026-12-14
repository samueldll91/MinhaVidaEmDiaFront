import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';

import { AuthService } from './auth.service';

// Rotas que não precisam de token (e que não devem disparar renovação se responderem 401)
const ROTAS_PUBLICAS = [
  '/api/auth/login',
  '/api/auth/cadastro',
  '/api/auth/refresh',
  '/api/auth/logout'
];

function comToken(req: HttpRequest<unknown>, token: string | null): HttpRequest<unknown> {
  return token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;
}

// 1) Coloca o token em toda chamada para a API.
// 2) Se a API responder 401 (token expirado), renova o token UMA vez e repete a chamada.
// 3) Se não for possível renovar, encerra a sessão e leva a pessoa para o login.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api/') || ROTAS_PUBLICAS.some(rota => req.url.startsWith(rota))) {
    return next(req);
  }

  const auth = inject(AuthService);
  const router = inject(Router);

  return next(comToken(req, auth.obterToken())).pipe(
    catchError((erro: unknown) => {
      if (!(erro instanceof HttpErrorResponse) || erro.status !== 401) {
        return throwError(() => erro);
      }

      return auth.renovar().pipe(
        catchError(() => {
          auth.encerrarLocal();

          if (!router.url.startsWith('/entrar')) {
            void router.navigate(['/entrar'], { queryParams: { retorno: router.url } });
          }

          return throwError(() => erro);
        }),
        // Só chega aqui se a renovação deu certo. Erros da repetição passam direto, sem derrubar a sessão.
        switchMap(novoToken => next(comToken(req, novoToken)))
      );
    })
  );
};
