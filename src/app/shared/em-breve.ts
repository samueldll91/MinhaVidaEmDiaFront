import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

// Temporário: ocupa o lugar das telas que ainda serão feitas (o título vem da rota)
@Component({
  selector: 'app-em-breve',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="bloco">
      <h1>{{ titulo }}</h1>
      <p class="muted">Esta tela chega nas próximas entregas.</p>
      <a class="btn btn-secundario" routerLink="/inicio">Voltar ao início</a>
    </section>
  `,
  styles: `.bloco { display: grid; gap: var(--space-3); justify-items: start; }`
})
export class EmBreve {
  protected readonly titulo = inject(ActivatedRoute).snapshot.data['titulo'] as string;
}
