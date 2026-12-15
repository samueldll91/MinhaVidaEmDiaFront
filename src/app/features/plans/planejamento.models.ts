export interface RespostaEnvio {
  chave: string;
  valor: string;
}

export interface TarefaDoPlano {
  id: number;
  titulo: string;
  descricao: string | null;
  prioridade: 'Baixa' | 'Media' | 'Alta';
  dataVencimento: string;
  status: 'Pendente' | 'Concluida';
}

export interface EtapaDoPlano {
  id: number;
  titulo: string;
  ordem: number;
  tarefas: TarefaDoPlano[];
}

export interface Plano {
  id: number;
  situacaoSlug: string;
  titulo: string;
  descricao: string | null;
  status: 'Rascunho' | 'Ativo' | 'Concluido';
  dataInicio: string;
  dataAlvo: string;
  recorrente: boolean;
  competencia: string | null;
  totalTarefas: number;
  tarefasConcluidas: number;
  progressoPercentual: number;
  tarefasAntecipadas: number | null;
  respostas: RespostaEnvio[];
  etapas: EtapaDoPlano[];
}
