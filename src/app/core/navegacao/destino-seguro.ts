// Depois do login, a pessoa volta para onde queria ir ("retorno" na URL).
// Só aceitamos caminhos internos do próprio site: isso impede que um link malicioso
// leve a pessoa para outro endereço (ex.: /entrar?retorno=//site-falso.com).
export function destinoSeguro(retorno: string | null, padrao = '/inicio'): string {
  if (!retorno || !retorno.startsWith('/') || retorno.startsWith('//') || retorno.includes('\\')) {
    return padrao;
  }

  if (retorno === '/' || retorno.startsWith('/entrar') || retorno.startsWith('/cadastrar')) {
    return padrao;
  }

  return retorno;
}
