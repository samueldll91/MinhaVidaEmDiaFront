import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { AuthService } from '../core/auth/auth.service';
import { Logo } from '../shared/logo/logo';
import { ToastHost } from '../shared/toast-host';

// A "casca" da área logada: barra lateral no computador, barra inferior no celular
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideDynamicIcon, Logo, ToastHost],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shell.html',
  styleUrl: './shell.css'
})
export class Shell {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly nome = computed(() => this.auth.usuario()?.nome ?? '');

  protected readonly itens = [
    { rota: '/inicio', rotulo: 'Início', icone: 'house' },
    { rota: '/situacoes', rotulo: 'Situações', icone: 'compass' },
    { rota: '/tarefas', rotulo: 'Tarefas', icone: 'circle-check' },
    { rota: '/historico', rotulo: 'Histórico', icone: 'history' }
  ];

  protected sair(): void {
    this.auth.sair().subscribe(() => void this.router.navigateByUrl('/'));
  }
}
