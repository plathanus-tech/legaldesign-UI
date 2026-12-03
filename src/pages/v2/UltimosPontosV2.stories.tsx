import type { Meta, StoryObj } from '@storybook/react';
import { useState, type ReactNode } from 'react';
import { salvarRespostas } from '../fluxo/respostas';
import { RESPOSTAS_V2, ULTIMOS_EXEMPLO } from './exemplos';
import { PaginaV2, ResumoDaEtapa } from './TelaV2';

const meta: Meta = {
  title: 'Telas V2/4 - Últimos pontos',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Versão 2, etapa 4: uma página só, com comunicação (canais de aviso oficial, com os contatos já informados), foro (onde resolver um conflito), arbitragem e testemunhas. É a única etapa com perguntas que não existiam na versão 1: vêm do protótipo de fluxo do cliente, com o texto adaptado à linguagem do projeto. As perguntas, as opções e as bases legais dos textos "Saiba mais" precisam ser validadas com o jurídico. Os textos dessas cláusulas não podem ser editados, então o resumo da etapa não tem cláusulas padrão.',
      },
    },
  },
};
export default meta;
type Story = StoryObj;


/** Só para as stories: guarda as pessoas já preenchidas (com e-mail e celular) para a comunicação mostrar os contatos informados. */
function ComPartes({ children }: { children: ReactNode }) {
  useState(() => { salvarRespostas({ locador: RESPOSTAS_V2.locador, locatario: RESPOSTAS_V2.locatario }); return 0; });
  return <>{children}</>;
}

export const UltimosPontos: Story = { name: '4.1 Últimos pontos', render: () => <ComPartes><PaginaV2 etapa="ultimos" subpagina="pontos" persistir={false} inicial={{ 'ul-canais': 'email,whatsapp' }} /></ComPartes> };
export const UltimosPontosVazia: Story = { name: '4.1 Últimos pontos (nada marcado)', render: () => <ComPartes><PaginaV2 etapa="ultimos" subpagina="pontos" persistir={false} /></ComPartes> };
export const UltimosPontosComErros: Story = { name: '4.1 Últimos pontos (com informações faltando)', render: () => <ComPartes><PaginaV2 etapa="ultimos" subpagina="pontos" persistir={false} mostrarErros /></ComPartes> };
export const UltimosPontosPreenchida: Story = { name: '4.1 Últimos pontos (preenchida)', render: () => <ComPartes><PaginaV2 etapa="ultimos" subpagina="pontos" persistir={false} inicial={ULTIMOS_EXEMPLO} /></ComPartes> };
export const UltimosPontosOutraCidadeEArbitragem: Story = { name: '4.1 Últimos pontos (outra cidade e arbitragem)', render: () => <ComPartes><PaginaV2 etapa="ultimos" subpagina="pontos" persistir={false} inicial={{ ...ULTIMOS_EXEMPLO, 'ul-canais': 'whatsapp', 'ul-foro': 'outra', 'ul-foro-cidade': 'Curitiba', 'ul-foro-uf': 'PR', 'ul-arb': 'sim', 'ul-arb-camara': 'Câmara de Arbitragem Exemplo', 'ul-arb-cidade': 'São Paulo' }} /></ComPartes> };
export const ResumoDosUltimosPontos: Story = { name: '4.2 Resumo de Últimos pontos', render: () => <ResumoDaEtapa etapa="ultimos" respostas={RESPOSTAS_V2} /> };
export const ResumoDosUltimosPontosVazio: Story = { name: '4.2 Resumo de Últimos pontos (nada preenchido)', render: () => <ResumoDaEtapa etapa="ultimos" respostas={{}} /> };
