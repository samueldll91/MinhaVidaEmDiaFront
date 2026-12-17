import { Routes } from '@angular/router';

import { autenticadoGuard, visitanteGuard } from './core/auth/auth.guards';

export const routes: Routes = [
  // Telas públicas: quem já está logado é levado para /inicio
  {
    path: '',
    pathMatch: 'full',
    title: 'Minha Vida em Dia',
    canActivate: [visitanteGuard],
    loadComponent: () => import('./features/landing/landing').then(m => m.Landing)
  },
  {
    path: 'entrar',
    title: 'Entrar | Minha Vida em Dia',
    canActivate: [visitanteGuard],
    loadComponent: () => import('./features/auth/entrar').then(m => m.Entrar)
  },
  {
    path: 'cadastrar',
    title: 'Criar conta | Minha Vida em Dia',
    canActivate: [visitanteGuard],
    loadComponent: () => import('./features/auth/cadastrar').then(m => m.Cadastrar)
  },
  {
    path: 'privacidade',
    title: 'Política de Privacidade | Minha Vida em Dia',
    loadComponent: () => import('./features/legal/privacidade').then(m => m.Privacidade)
  },

  // Área logada: todas as telas abaixo usam a casca (barra lateral e barra inferior)
  {
    path: '',
    canActivate: [autenticadoGuard],
    loadComponent: () => import('./layout/shell').then(m => m.Shell),
    children: [
      {
        path: 'inicio',
        title: 'Início | Minha Vida em Dia',
        loadComponent: () => import('./features/dashboard/inicio').then(m => m.Inicio)
      },
      {
        path: 'situacoes',
        title: 'Situações | Minha Vida em Dia',
        loadComponent: () => import('./features/catalog/catalogo').then(m => m.Catalogo)
      },
      {
        path: 'situacoes/:slug',
        title: 'Situação | Minha Vida em Dia',
        loadComponent: () => import('./features/catalog/situacao-detalhe').then(m => m.SituacaoDetalhePagina)
      },
      {
        path: 'situacoes/:slug/comecar',
        title: 'Questionário | Minha Vida em Dia',
        loadComponent: () => import('./features/catalog/questionario').then(m => m.Questionario)
      },
      {
        path: 'planos/:id',
        title: 'Seu plano | Minha Vida em Dia',
        loadComponent: () => import('./features/plans/plano').then(m => m.PlanoPagina)
      },
      {
        path: 'planos/:id/ajustar',
        title: 'Ajustar respostas | Minha Vida em Dia',
        loadComponent: () => import('./features/catalog/questionario').then(m => m.Questionario)
      },
      {
        path: 'tarefas',
        title: 'Tarefas | Minha Vida em Dia',
        loadComponent: () => import('./features/tasks/tarefas').then(m => m.Tarefas)
      },
      {
        path: 'historico',
        title: 'Histórico | Minha Vida em Dia',
        loadComponent: () => import('./features/history/historico').then(m => m.Historico)
      },
      {
        path: 'conta',
        title: 'Minha conta | Minha Vida em Dia',
        loadComponent: () => import('./features/account/conta').then(m => m.Conta)
      }
    ]
  },

  // Temporárias de desenvolvimento (saem antes do lançamento)
  {
    path: 'guia-visual',
    loadComponent: () => import('./features/dev/guia-visual').then(m => m.GuiaVisual)
  },
  {
    path: 'protegida',
    canActivate: [autenticadoGuard],
    loadComponent: () => import('./features/dev/area-protegida').then(m => m.AreaProtegida)
  },

  { path: '**', redirectTo: '' }
];
