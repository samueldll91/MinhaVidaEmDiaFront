import { ChangeDetectionStrategy, Component, ElementRef, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { AuthService } from '../../core/auth/auth.service';
import { extrairMensagem } from '../../core/http/extrair-mensagem';
import { Logo } from '../../shared/logo/logo';

type Campo = 'nome' | 'email' | 'senha' | 'aceite';

@Component({
  selector: 'app-cadastrar',
  imports: [ReactiveFormsModule, RouterLink, LucideDynamicIcon, Logo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cadastrar.html',
  styleUrl: './auth-layout.css'
})
export class Cadastrar {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly form = this.fb.group({
    nome: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required, Validators.minLength(8)]],
    aceite: [false, [Validators.requiredTrue]]
  });

  protected readonly tentou = signal(false);
  protected readonly enviando = signal(false);
  protected readonly verSenha = signal(false);
  protected readonly erroApi = signal<string | null>(null);

  protected invalido(campo: Campo): boolean {
    const controle = this.form.controls[campo];
    return controle.invalid && (controle.touched || this.tentou());
  }

  protected mensagem(campo: Campo): string {
    const erros = this.form.controls[campo].errors ?? {};

    switch (campo) {
      case 'nome':
        return erros['required'] ? 'Informe seu nome.' : 'O nome precisa ter pelo menos 2 letras.';
      case 'email':
        return erros['required'] ? 'Informe seu e-mail.' : 'Informe um e-mail válido.';
      case 'senha':
        return erros['required'] ? 'Crie uma senha.' : 'A senha precisa ter pelo menos 8 caracteres.';
      case 'aceite':
        return 'Para criar a conta, aceite a Política de Privacidade.';
      default:
        return '';
    }
  }

  protected enviar(): void {
    this.tentou.set(true);
    this.erroApi.set(null);

    if (this.form.invalid) {
      this.focarPrimeiroErro();
      return;
    }

    this.enviando.set(true);
    const { nome, email, senha, aceite } = this.form.getRawValue();

    this.auth.cadastrar({ nome: nome.trim(), email: email.trim(), senha, aceitouTermos: aceite }).subscribe({
      next: () => void this.router.navigateByUrl('/inicio'),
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
