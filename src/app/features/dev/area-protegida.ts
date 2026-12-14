import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';

// Página temporária: só abre para quem está logado (serve para testar o guard)
@Component({
  selector: 'app-area-protegida',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="pagina">
      <h1>Área protegida</h1>
      <p>Você está logado como <strong>{{ auth.usuario()?.nome }}</strong>.</p>
      <a routerLink="/guia-visual">Voltar ao guia visual</a>
    </main>
  `,
  styles: `
    .pagina { max-width: 880px; margin: 0 auto; padding: var(--space-6) var(--space-4); display: grid; gap: var(--space-3); }
    a { color: var(--primary); }
  `
})
export class AreaProtegida {
  protected readonly auth = inject(AuthService);
}
