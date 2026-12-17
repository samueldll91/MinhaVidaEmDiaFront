import { SituacaoResumo } from '../catalog/catalogo.models';
import { TarefaLista } from '../tasks/tarefa.models';

export interface PlanoResumo {
  id: number;
  situacaoSlug: string;
  titulo: string;
  status: 'Rascunho' | 'Ativo' | 'Concluido';
  dataInicio: string;
  dataAlvo: string;
  concluidoEm: string | null;
  totalTarefas: number;
  tarefasConcluidas: number;
  progressoPercentual: number;
  diasParaDataAlvo: number | null;
  recorrente: boolean;
  competencia: string | null;
}

export interface Dashboard {
  nome: string;
  hoje: string;
  emAndamento: PlanoResumo[];
  emPreparacao: PlanoResumo[];
  totalAtrasadas: number;
  atrasadas: TarefaLista[];
  totalParaHoje: number;
  proximas: TarefaLista[];
  recomendadas: SituacaoResumo[];
}
