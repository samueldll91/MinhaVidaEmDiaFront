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

function diaSerial(iso: string): number {
  const [ano, mes, dia] = iso.split('-').map(Number);
  return Date.UTC(ano, mes - 1, dia) / 86_400_000;
}

// Quantos dias faltam até a data (negativo = já passou)
export function diasAte(iso: string): number {
  return Math.round(diaSerial(iso) - diaSerial(hojeIso()));
}

// "Hoje", "Amanhã", "Em 5 dias", "Atrasada há 2 dias" ou a data completa
export function descreverPrazo(iso: string): string {
  const dias = diasAte(iso);

  if (dias === 0) return 'Hoje';
  if (dias === 1) return 'Amanhã';
  if (dias > 1 && dias <= 14) return `Em ${dias} dias`;
  if (dias < 0) return `Atrasada há ${-dias} ${dias === -1 ? 'dia' : 'dias'}`;

  return formatarData(iso);
}

// "2026-12-15T21:33:00Z" (instante em UTC vindo da API) -> "15/12/2026" no calendário de quem está olhando
export function dataLocalDe(instanteUtc: string): string {
  return formatarData(paraIso(new Date(instanteUtc)));
}
