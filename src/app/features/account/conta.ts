import { ChangeDetectionStrategy, Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';
import { extrairMensagem } from '../../core/http/extrair-mensagem';
import { ContaService } from './conta.service';

@Component({
  selector: 'app-conta',
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './conta.html',
  styleUrl: './conta.css'
})
export class Conta {
  private readonly auth = inject(AuthService);
  private readonly conta = inject(ContaService);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  protected readonly usuario = this.auth.usuario;
  protected readonly excluindo = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly tentou = signal(false);

  protected readonly form = this.fb.group({
    senha: ['', [Validators.required]]
  });

  protected sair(): void {
    this.auth.sair().subscribe(() => void this.router.navigateByUrl('/'));
  }

  protected abrirExclusao(): void {
    this.form.reset();
    this.erro.set(null);
    this.tentou.set(false);
    this.dialogo().nativeElement.showModal();
  }

  protected fecharExclusao(): void {
    this.dialogo().nativeElement.close();
  }

  protected confirmarExclusao(): void {
    this.tentou.set(true);
    this.erro.set(null);

    if (this.form.invalid) return;

    this.excluindo.set(true);

    this.conta.excluir(this.form.getRawValue().senha).subscribe({
      next: () => {
        this.dialogo().nativeElement.close();
        this.auth.encerrarLocal();
        void this.router.navigateByUrl('/');
      },
      error: erro => {
        this.erro.set(extrairMensagem(erro));
        this.excluindo.set(false);
      }
    });
  }
}
