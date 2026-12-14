import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { Logo } from '../../shared/logo/logo';

@Component({
  selector: 'app-landing',
  imports: [RouterLink, LucideDynamicIcon, Logo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './landing.html',
  styleUrl: './landing.css'
})
export class Landing {
  protected readonly ano = new Date().getFullYear();

  protected readonly passos = [
    { titulo: 'Escolha uma situação', texto: 'Mudança, viagem, contas do mês. Você diz o que precisa resolver.' },
    { titulo: 'Responda perguntas rápidas', texto: 'Usamos as respostas para montar um plano só seu, com prazos reais.' },
    { titulo: 'Acompanhe seu progresso', texto: 'Marque o que já fez e veja o que ainda falta, sem se perder.' }
  ];

  protected readonly situacoes = [
    { nome: 'Mudança de casa', texto: 'Da busca do imóvel à chegada, etapa por etapa.', icone: 'package', disponivel: true },
    { nome: 'Viagem', texto: 'Reservas, documentos e malas na ordem certa.', icone: 'plane', disponivel: false },
    { nome: 'Contas do mês', texto: 'Tudo o que vence, organizado todo mês.', icone: 'receipt', disponivel: false }
  ];
}
