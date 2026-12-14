import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';
import { Logo } from '../../shared/logo/logo';

// Temporário: marca o destino do login até a tela inicial de verdade (entrega 5.6)
@Component({
  selector: 'app-dashboard-provisorio',
  imports: [Logo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="pagina">
      <app-logo />
      <h1>Olá, {{ primeiroNome() }}.</h1>
      <p class="muted">Você entrou com sucesso. A tela inicial de verdade chega na entrega 5.6.</p>
      <button class="btn btn-secundario" type="button" (click)="sair()">Sair</button>
    </main>
  `,
  styles: `
    .pagina { max-width: 680px; margin: 0 auto; padding: var(--space-6) var(--space-4); display: grid; gap: var(--space-4); justify-items: start; }
  `
})
export class DashboardProvisorio {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected primeiroNome(): string {
    return this.auth.usuario()?.nome.split(' ')[0] ?? '';
  }

  protected sair(): void {
    this.auth.sair().subscribe(() => void this.router.navigateByUrl('/'));
  }
}
