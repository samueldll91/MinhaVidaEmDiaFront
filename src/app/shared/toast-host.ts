import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

import { Aviso, ToastService } from '../core/ui/toast.service';

@Component({
  selector: 'app-toast-host',
  imports: [LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="regiao" aria-live="polite">
      @if (toast.aviso(); as aviso) {
        <div class="toast" [class.erro]="aviso.tipo === 'erro'" [attr.role]="aviso.tipo === 'erro' ? 'alert' : 'status'">
          <span class="texto">{{ aviso.texto }}</span>
          @if (aviso.acao; as acao) {
            <button class="acao" type="button" (click)="executar(aviso)">{{ acao.rotulo }}</button>
          }
          <button class="fechar" type="button" aria-label="Fechar aviso" (click)="toast.fechar()">
            <svg class="ic" lucideIcon="x"></svg>
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    .regiao { position: fixed; left: 0; right: 0; bottom: var(--space-5); z-index: 30; display: flex; justify-content: center; padding: 0 var(--space-4); pointer-events: none; }
    .toast { pointer-events: auto; display: flex; align-items: center; gap: var(--space-3); max-width: 480px; padding: var(--space-3) var(--space-4); border-radius: var(--radius-sm); background: var(--text); color: var(--bg); font-size: 14px; box-shadow: 0 4px 16px rgba(0, 0, 0, .18); }
    .toast.erro { background: var(--danger); color: #fff; }
    .texto { flex: 1; }
    .acao { border: 0; background: transparent; color: inherit; font-weight: 600; text-decoration: underline; padding: var(--space-1); }
    .fechar { display: grid; place-items: center; border: 0; background: transparent; color: inherit; opacity: .7; padding: var(--space-1); }
    @media (max-width: 760px) { .regiao { bottom: calc(80px + env(safe-area-inset-bottom, 0px)); } }
  `
})
export class ToastHost {
  protected readonly toast = inject(ToastService);

  protected executar(aviso: Aviso): void {
    this.toast.fechar();
    aviso.acao?.executar();
  }
}
