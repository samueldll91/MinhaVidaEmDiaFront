import { HttpErrorResponse } from '@angular/common/http';

const MENSAGEM_PADRAO = 'Não conseguimos concluir sua solicitação. Tente novamente em instantes.';

// Transforma qualquer erro de chamada à API em uma frase que pode ser mostrada à pessoa.
// A API devolve o texto amigável em "title" (erros de negócio) ou em "errors" (campos inválidos).
export function extrairMensagem(erro: unknown): string {
  if (!(erro instanceof HttpErrorResponse)) {
    return MENSAGEM_PADRAO;
  }

  if (erro.status === 0) {
    return 'Não foi possível conectar. Verifique sua conexão e tente de novo.';
  }

  const corpo = erro.error as { title?: unknown; errors?: Record<string, string[]> } | null;

  const primeiroErroDeCampo = corpo?.errors ? Object.values(corpo.errors).flat()[0] : undefined;
  if (primeiroErroDeCampo) {
    return primeiroErroDeCampo;
  }

  if (typeof corpo?.title === 'string' && corpo.title.length > 0) {
    return corpo.title;
  }

  return MENSAGEM_PADRAO;
}
