export const NOMES_DOS_MESES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
];

// Tudo aqui usa o calendário do navegador (data local), nunca UTC.
// Assim a pessoa não vê "amanhã" à noite por causa do fuso.

export function paraIso(data: Date): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

export function hojeIso(): string {
  return paraIso(new Date());
}

export function maisAnosIso(anos: number): string {
  const data = new Date();
  data.setFullYear(data.getFullYear() + anos);
  return paraIso(data);
}

export interface OpcaoDeMes {
  valor: string;
  rotulo: string;
}

// Do mês atual até 12 meses à frente (mesma regra da API)
export function opcoesDeMes(): OpcaoDeMes[] {
  const hoje = new Date();

  return Array.from({ length: 13 }, (_, i) => {
    const data = new Date(hoje.getFullYear(), hoje.getMonth() + i, 1);
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const nome = NOMES_DOS_MESES[data.getMonth()];

    return {
      valor: `${data.getFullYear()}-${mes}`,
      rotulo: `${nome.charAt(0).toUpperCase()}${nome.slice(1)} de ${data.getFullYear()}`
    };
  });
}

// "2027-01-05" -> "05/01/2027"
export function formatarData(iso: string): string {
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
}
