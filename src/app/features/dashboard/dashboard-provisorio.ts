import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';

// Temporário: a tela inicial de verdade (com planos, tarefas e progresso) chega na entrega 5.6
@Component({
  selector: 'app-dashboard-provisorio',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="bloco">
      <h1>Olá, {{ primeiroNome() }}.</h1>
      <p class="muted">O que você quer resolver hoje?</p>
      <a class="btn btn-primario" routerLink="/situacoes">Escolher uma situação</a>
    </section>
  `,
  styles: `.bloco { display: grid; gap: var(--space-3); justify-items: start; }`
})
export class DashboardProvisorio {
  private readonly auth = inject(AuthService);

  protected readonly primeiroNome = computed(() => this.auth.usuario()?.nome.split(' ')[0] ?? '');
}
