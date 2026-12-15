export interface SituacaoResumo {
  slug: string;
  nome: string;
  descricao: string;
  icone: string;
  tempoEstimadoDias: number | null;
  recorrente: boolean;
}

export interface CategoriaComSituacoes {
  id: number;
  nome: string;
  icone: string;
  situacoes: SituacaoResumo[];
}

export interface SituacaoDetalhe {
  slug: string;
  nome: string;
  descricao: string;
  icone: string;
  categoria: string;
  tempoEstimadoDias: number | null;
  recorrente: boolean;
  etapasPrevistas: string[];
}

export type TipoPergunta = 'Texto' | 'Data' | 'Numero' | 'SimNao' | 'EscolhaUnica' | 'MultiplaEscolha' | 'Mes';

export interface OpcaoDaPergunta {
  valor: string;
  rotulo: string;
}

export interface Pergunta {
  chave: string;
  texto: string;
  explicacao: string | null;
  tipo: TipoPergunta;
  obrigatoria: boolean;
  minimo: number | null;
  maximo: number | null;
  opcoes: OpcaoDaPergunta[];
}
