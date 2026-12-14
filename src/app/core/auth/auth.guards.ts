import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from './auth.service';

// Protege as telas que exigem login. Quem não está logado vai para /entrar e, depois do login,
// volta para onde queria ir (parâmetro "retorno").
export const autenticadoGuard: CanActivateFn = (_rota, estado) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return auth.autenticado()
    ? true
    : router.createUrlTree(['/entrar'], { queryParams: { retorno: estado.url } });
};

// Para landing, login e cadastro: quem já está logado vai direto para a tela inicial
export const visitanteGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return auth.autenticado() ? router.createUrlTree(['/inicio']) : true;
};
