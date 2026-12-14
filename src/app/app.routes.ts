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

  // Área logada. Temporário: a tela inicial de verdade chega na entrega 5.6
  {
    path: 'inicio',
    title: 'Início | Minha Vida em Dia',
    canActivate: [autenticadoGuard],
    loadComponent: () => import('./features/dashboard/dashboard-provisorio').then(m => m.DashboardProvisorio)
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
