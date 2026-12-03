import type { Meta, StoryObj } from '@storybook/react';
import { CONDOMINIO_EXEMPLO, CONTRATO_COMPLETO, IMOVEL_EXEMPLO, REPAROS_EXEMPLO } from '../PaginasContrato/exemplos';
import { RESPOSTAS_V2 } from './exemplos';
import { ComPlano, PaginaV2, ResumoDaEtapa } from './TelaV2';

const meta: Meta = {
  title: 'Telas V2/2 - Imóvel',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Versão 2, etapa 2: o imóvel. "Sobre o imóvel" (endereço, o que tem, vistoria de entrada e contas), "Usando o imóvel" (início, regras do dia a dia e mudanças) e "Saindo do imóvel" (vistoria de saída), com o resumo da etapa no fim, onde se personalizam as cláusulas padrão de uso, reparos e fim do contrato. O uso (moradia ou temporada), o condomínio e o prazo já foram respondidos nas perguntas rápidas do começo e não se repetem aqui.',
      },
    },
  },
};
export default meta;
type Story = StoryObj;

const SOBRE = { ...IMOVEL_EXEMPLO, 'co-vistoria': 'sim', 'co-vistoria-prazo': '5', 'co-util-locatario': 'agua,luz,internet', 'co-util-restituir': 'gas' };
const USANDO = { 'va-inicio': '2026-12-01', 'co-sublocar': 'nao', ...REPAROS_EXEMPLO };

export const SobreOImovel: Story = { name: '2.1 Sobre o imóvel', render: () => <PaginaV2 etapa="imovel" subpagina="sobre" imovel="em-condominio" /> };
export const SobreOImovelPreenchida: Story = { name: '2.1 Sobre o imóvel (preenchida)', render: () => <PaginaV2 etapa="imovel" subpagina="sobre" imovel="em-condominio" persistir={false} inicial={SOBRE} /> };
export const SobreOImovelComErros: Story = { name: '2.1 Sobre o imóvel (com informações faltando)', render: () => <PaginaV2 etapa="imovel" subpagina="sobre" imovel="em-condominio" persistir={false} mostrarErros /> };
export const UsandoOImovel: Story = { name: '2.2 Usando o imóvel', render: () => <PaginaV2 etapa="imovel" subpagina="usando" imovel="em-condominio" /> };
export const UsandoOImovelPreenchida: Story = { name: '2.2 Usando o imóvel (preenchida)', render: () => <PaginaV2 etapa="imovel" subpagina="usando" imovel="em-condominio" persistir={false} inicial={USANDO} /> };
export const SaindoDoImovel: Story = { name: '2.3 Saindo do imóvel', render: () => <PaginaV2 etapa="imovel" subpagina="saindo" imovel="em-condominio" /> };
export const ResumoDoImovelProfissional: Story = { name: '2.4 Resumo do Imóvel (Profissional: personaliza as cláusulas padrão)', render: () => <ComPlano plano="profissional"><ResumoDaEtapa etapa="imovel" respostas={{ ...RESPOSTAS_V2, contrato: { ...CONTRATO_COMPLETO, ...CONDOMINIO_EXEMPLO } }} /></ComPlano> };
export const ResumoDoImovel: Story = { name: '2.4 Resumo do Imóvel (Essencial: só confere)', render: () => <ComPlano plano="essencial"><ResumoDaEtapa etapa="imovel" respostas={{ ...RESPOSTAS_V2, contrato: { ...CONTRATO_COMPLETO, ...CONDOMINIO_EXEMPLO } }} /></ComPlano> };
export const ResumoDoImovelVazio: Story = { name: '2.4 Resumo do Imóvel (nada preenchido)', render: () => <ComPlano plano="essencial"><ResumoDaEtapa etapa="imovel" respostas={{}} /></ComPlano> };
