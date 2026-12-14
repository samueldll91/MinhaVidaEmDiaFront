import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Logo } from '../../shared/logo/logo';

// RASCUNHO escrito em linguagem simples. Precisa ser revisado por um profissional
// jurídico e ter o e-mail de contato preenchido antes do lançamento.
@Component({
  selector: 'app-privacidade',
  imports: [RouterLink, Logo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="pagina">
      <app-logo />

      <article class="texto">
        <h1>Política de Privacidade</h1>
        <p class="aviso aviso-atencao" role="note">
          Rascunho em revisão. Este texto ainda será revisado antes do lançamento.
        </p>

        <h2>Quais dados guardamos</h2>
        <p>Seu nome, seu e-mail e sua senha (guardada de forma protegida, nunca em texto aberto). Também guardamos
          as respostas que você dá aos questionários, os planos gerados e o andamento das suas tarefas.</p>

        <h2>O que não guardamos</h2>
        <p>Não pedimos documentos pessoais, dados bancários nem números de cartão. Os planos organizam o que fazer
          e quando, sem valores nem códigos de pagamento.</p>

        <h2>Para que usamos</h2>
        <p>Apenas para manter sua conta, montar os seus planos e mostrar o seu progresso. Não vendemos seus dados.</p>

        <h2>Com quem compartilhamos</h2>
        <p>Por enquanto, com ninguém. Se isso mudar, este texto será atualizado e avisaremos você.</p>

        <h2>Por quanto tempo guardamos</h2>
        <p>Enquanto a sua conta existir. Ao excluir a conta, todos os seus dados são apagados.</p>

        <h2>Seus direitos</h2>
        <p>Você pode pedir acesso, correção ou exclusão dos seus dados a qualquer momento, como prevê a Lei Geral
          de Proteção de Dados (LGPD). A exclusão da conta pode ser feita por você mesmo na área da sua conta.</p>

        <h2>Contato</h2>
        <p>[e-mail do responsável pelos dados: preencher antes do lançamento]</p>

        <p><a routerLink="/">Voltar ao início</a></p>
      </article>
    </main>
  `,
  styles: `
    .pagina { min-height: 100vh; display: grid; align-content: start; justify-items: center; gap: var(--space-5); padding: var(--space-5) var(--space-4) var(--space-7); }
    .texto { width: 100%; max-width: 680px; display: grid; gap: var(--space-3); }
    h2 { margin-top: var(--space-3); font-size: 17px; }
  `
})
export class Privacidade {}
