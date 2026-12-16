export type Prioridade = 'Baixa' | 'Media' | 'Alta';

export interface TarefaLista {
  id: number;
  planejamentoId: number;
  planejamentoTitulo: string;
  etapaTitulo: string;
  titulo: string;
  descricao: string | null;
  prioridade: Prioridade;
  dataVencimento: string;
  status: 'Pendente' | 'Concluida';
  concluidaEm: string | null;
}

export interface ProgressoPlano {
  planejamentoId: number;
  status: 'Rascunho' | 'Ativo' | 'Concluido';
  totalTarefas: number;
  tarefasConcluidas: number;
  progressoPercentual: number;
}

// Resposta de concluir e reabrir: a tarefa e o novo andamento do plano
export interface TarefaResultado {
  tarefa: TarefaLista;
  plano: ProgressoPlano;
}

export interface AtualizarTarefa {
  titulo: string;
  descricao: string | null;
  prioridade: Prioridade;
  dataVencimento: string;
}
