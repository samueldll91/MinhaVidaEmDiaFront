import { ChangeDetectionStrategy, Component, input } from '@angular/core';

// O elemento de marca: um anel que se preenche conforme o progresso
@Component({
  selector: 'app-anel-progresso',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="anel"
      role="img"
      [attr.aria-label]="percentual() + '% concluído'"
      [style.--p]="percentual()"
      [style.--t]="tamanho() + 'px'"
    >
      <span>{{ percentual() }}%</span>
    </div>
  `,
  styles: `
    :host { display: inline-block; flex: none; }
    .anel { width: var(--t); height: var(--t); border-radius: 50%; display: grid; place-items: center;
            background: conic-gradient(var(--primary) calc(var(--p) * 1%), var(--border) 0); transition: background .3s; }
    .anel span { width: calc(100% - 14px); height: calc(100% - 14px); border-radius: 50%; background: var(--surface);
                 display: grid; place-items: center; font-weight: 600; letter-spacing: -.02em; font-size: calc(var(--t) / 4.4); }
  `
})
export class AnelProgresso {
  readonly percentual = input.required<number>();
  readonly tamanho = input(96);
}
