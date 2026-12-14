import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-logo',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="logo" routerLink="/" aria-label="Minha Vida em Dia, página inicial">
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
        <circle cx="13" cy="13" r="10" fill="none" stroke="var(--border)" stroke-width="4" />
        <path d="M13 3a10 10 0 1 1-9.5 13" fill="none" stroke="var(--primary)" stroke-width="4" stroke-linecap="round" />
      </svg>
      <span>Minha Vida em Dia</span>
    </a>
  `,
  styles: `
    .logo { display: inline-flex; align-items: center; gap: 10px; color: var(--text); text-decoration: none; font-weight: 600; letter-spacing: -.01em; }
  `
})
export class Logo {}
