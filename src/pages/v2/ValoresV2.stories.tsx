import type { Meta, StoryObj } from '@storybook/react';
import { CONDOMINIO_EXEMPLO, SAIDA_EXEMPLO, VALORES_EXEMPLO } from '../PaginasContrato/exemplos';
import { RESPOSTAS_SEM_CONDOMINIO } from '../Revisar/exemplos';
import { RESPOSTAS_V2 } from './exemplos';
import { PaginaV2, ResumoDaEtapa } from './TelaV2';

const meta: Meta = {
  title: 'Telas V2/3 - Valores envolvidos',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Versão 2, etapa 3: os valores. Aluguel, condomínio (só para imóvel em condomínio, como na versão 1), atraso e correção (juros de mora, multa compensatória e correção monetária, uma definição só para todo o contrato), garantias e sanções contratuais, com o resumo da etapa no fim, onde se personalizam as cláusulas padrão de condomínio e de impostos e taxas. Mesmas perguntas e condições da versão 1, só reagrupadas. O prazo do aluguel e a anuência do cônjuge ficam em "Usando o imóvel".',
      },
    },
  },
};
export default meta;
type Story = StoryObj;

const EM_CONDOMINIO = 'apartamento-condominio' as const;
const ALUGUEL = { 'va-aluguel': VALORES_EXEMPLO['va-aluguel'], 'va-vencimento': '5', 'va-forma': 'pix', 'va-reajuste': 'igpm' };
const CORRECAO = { 'va-juros': 'sim', 'va-juros-valor': '1', 'va-multa': 'sim', 'va-multa-valor': '2', 'va-correcao': 'igpm' };
const ATRASO = { ...SAIDA_EXEMPLO };

export const Aluguel: Story = { name: '3.1 Aluguel', render: () => <PaginaV2 etapa="valores" subpagina="aluguel" imovel={EM_CONDOMINIO} /> };
export const AluguelPreenchida: Story = { name: '3.1 Aluguel (preenchida)', render: () => <PaginaV2 etapa="valores" subpagina="aluguel" imovel={EM_CONDOMINIO} persistir={false} inicial={ALUGUEL} /> };
export const Condominio: Story = { name: '3.2 Condomínio (só em condomínio)', render: () => <PaginaV2 etapa="valores" subpagina="condominio" imovel={EM_CONDOMINIO} persistir={false} inicial={CONDOMINIO_EXEMPLO} /> };
export const AtrasoECorrecao: Story = { name: '3.3 Atraso e correção', render: () => <PaginaV2 etapa="valores" subpagina="correcao" imovel={EM_CONDOMINIO} persistir={false} inicial={CORRECAO} /> };
export const AtrasoECorrecaoComErros: Story = { name: '3.3 Atraso e correção (com informações faltando)', render: () => <PaginaV2 etapa="valores" subpagina="correcao" imovel={EM_CONDOMINIO} persistir={false} mostrarErros /> };
export const Garantias: Story = { name: '3.4 Garantias', render: () => <PaginaV2 etapa="valores" subpagina="garantias" imovel={EM_CONDOMINIO} persistir={false} inicial={{ 'sa-garantia': 'caucao', 'sa-caucao': '3' }} /> };
export const AtrasoEMultas: Story = { name: '3.5 Sanções contratuais', render: () => <PaginaV2 etapa="valores" subpagina="atraso" imovel={EM_CONDOMINIO} persistir={false} inicial={ATRASO} /> };
export const AtrasoEMultasComErros: Story = { name: '3.5 Sanções contratuais (com informações faltando)', render: () => <PaginaV2 etapa="valores" subpagina="atraso" imovel={EM_CONDOMINIO} persistir={false} mostrarErros /> };
export const ResumoDeValores: Story = { name: '3.6 Resumo de Valores', render: () => <ResumoDaEtapa etapa="valores" respostas={RESPOSTAS_V2} /> };
export const ResumoDeValoresSemCondominio: Story = { name: '3.6 Resumo de Valores (sem condomínio)', render: () => <ResumoDaEtapa etapa="valores" respostas={RESPOSTAS_SEM_CONDOMINIO} /> };
export const ResumoDeValoresVazio: Story = { name: '3.6 Resumo de Valores (nada preenchido)', render: () => <ResumoDaEtapa etapa="valores" respostas={{}} /> };
