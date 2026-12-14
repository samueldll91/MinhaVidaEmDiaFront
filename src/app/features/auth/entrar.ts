import { ChangeDetectionStrategy, Component, ElementRef, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { AuthService } from '../../core/auth/auth.service';
import { extrairMensagem } from '../../core/http/extrair-mensagem';
import { destinoSeguro } from '../../core/navegacao/destino-seguro';
import { Logo } from '../../shared/logo/logo';

type Campo = 'email' | 'senha';

@Component({
  selector: 'app-entrar',
  imports: [ReactiveFormsModule, RouterLink, LucideDynamicIcon, Logo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './entrar.html',
  styleUrl: './auth-layout.css'
})
export class Entrar {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly rota = inject(ActivatedRoute);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required]]
  });

  protected readonly tentou = signal(false);
  protected readonly enviando = signal(false);
  protected readonly verSenha = signal(false);
  protected readonly erroApi = signal<string | null>(null);

  // Só mostramos o erro de um campo depois que a pessoa saiu dele ou tentou enviar
  protected invalido(campo: Campo): boolean {
    const controle = this.form.controls[campo];
    return controle.invalid && (controle.touched || this.tentou());
  }

  protected mensagem(campo: Campo): string {
    const erros = this.form.controls[campo].errors ?? {};

    if (campo === 'email') {
      return erros['required'] ? 'Informe seu e-mail.' : 'Informe um e-mail válido.';
    }

    return 'Informe sua senha.';
  }

  protected enviar(): void {
    this.tentou.set(true);
    this.erroApi.set(null);

    if (this.form.invalid) {
      this.focarPrimeiroErro();
      return;
    }

    this.enviando.set(true);
    const { email, senha } = this.form.getRawValue();

    this.auth.entrar({ email: email.trim(), senha }).subscribe({
      next: () => {
        const destino = destinoSeguro(this.rota.snapshot.queryParamMap.get('retorno'));
        void this.router.navigateByUrl(destino);
      },
      error: erro => {
        this.erroApi.set(extrairMensagem(erro));
        this.enviando.set(false);
      }
    });
  }

  private focarPrimeiroErro(): void {
    setTimeout(() => this.host.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
  }
}
