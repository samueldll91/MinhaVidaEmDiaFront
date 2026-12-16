import { Injectable, signal } from '@angular/core';

export interface Aviso {
  id: number;
  texto: string;
  tipo: 'ok' | 'erro';
  acao?: { rotulo: string; executar: () => void };
}

// Mensagem curta que aparece no rodapé da tela e some sozinha ("Tarefa concluída. Desfazer")
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly estado = signal<Aviso | null>(null);
  private temporizador?: ReturnType<typeof setTimeout>;
  private contador = 0;

  readonly aviso = this.estado.asReadonly();

  mostrar(texto: string, acao?: Aviso['acao']): void {
    this.abrir({ id: ++this.contador, texto, tipo: 'ok', acao }, 6000);
  }

  erro(texto: string): void {
    this.abrir({ id: ++this.contador, texto, tipo: 'erro' }, 8000);
  }

  fechar(): void {
    clearTimeout(this.temporizador);
    this.estado.set(null);
  }

  private abrir(aviso: Aviso, duracaoMs: number): void {
    clearTimeout(this.temporizador);
    this.estado.set(aviso);
    this.temporizador = setTimeout(() => this.fechar(), duracaoMs);
  }
}
