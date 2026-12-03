import type { Meta, StoryObj } from '@storybook/react';
import { LOCADOR_VAZIO } from '../fluxo/respostas';
import { AdministracaoDoAluguel } from '../PessoasEnvolvidas/AdministracaoDoAluguel';
import AdministracaoMeta from '../PessoasEnvolvidas/Administracao.stories';
import DonoMeta from '../PessoasEnvolvidas/Dono.stories';
import InquilinoMeta from '../PessoasEnvolvidas/Inquilino.stories';
import { DUAS_PESSOAS, IMOBILIARIA, PESSOA_2, UMA_PESSOA } from '../PessoasEnvolvidas/exemplos';
import { PaginaPartes } from '../PessoasEnvolvidas/PaginaPartes';
import { RESPOSTAS_V2 } from './exemplos';
import { irParaSecaoV2 } from './navegarV2';
import { passosV2 } from './passos';
import { ComPlano, ProgressoV2, ResumoDaEtapa } from './TelaV2';

const meta: Meta = {
  title: 'Telas V2/1 - Partes',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Versão 2, etapa 1: quem faz parte desta locação. Locador, locatário e imobiliária (as mesmas telas e perguntas da versão 1, nesta ordem) e, no fim, o resumo da etapa, onde cada frase leva de volta à página dela.',
      },
    },
  },
};
export default meta;
type Story = StoryObj;

const passos = (pagina: 'locador' | 'locatario' | 'imobiliaria') => passosV2(`partes/${pagina}`, 'partes/resumo');
const CONTATO = { email: 'contato@exemplo.com.br', celular: '(11) 98765-4321' };
const LOCADOR_MAIOR = { ...UMA_PESSOA, principal: { ...UMA_PESSOA.principal, idade: 'maior' as const, ...CONTATO } };
const LOCADOR_MENOR = { ...UMA_PESSOA, principal: { ...UMA_PESSOA.principal, idade: 'menor' as const, representanteQuem: 'Mãe', representante: 'Ana Souza Lima', representanteCpf: '529.982.247-25', representanteNacionalidade: 'Brasileira', representanteProfissao: 'Administradora', representanteEstadoCivil: 'Casado(a)', ...CONTATO } };
const LOCATARIO_EXEMPLO = { principal: { ...PESSOA_2, ...CONTATO }, segundo: LOCADOR_VAZIO, maisDeUm: false, compartilhado: null };
const voltarAoPrazo = () => irParaSecaoV2('valores', 'va-prazo');

export const Locador: Story = {
  name: '1.1 Locador',
  render: () => (
    <ProgressoV2 etapa="partes" subpagina="locador">
      <PaginaPartes {...DonoMeta.args} imovel={undefined} papel="locador" {...passos('locador')} onVoltarAoPrazo={voltarAoPrazo} />
    </ProgressoV2>
  ),
};
export const LocadorPreenchido: Story = {
  name: '1.1 Locador (uma pessoa, preenchido)',
  render: () => (
    <ProgressoV2 etapa="partes" subpagina="locador">
      <PaginaPartes {...DonoMeta.args} imovel={undefined} papel="locador" persistir={false} inicial={LOCADOR_MAIOR} {...passos('locador')} onVoltarAoPrazo={voltarAoPrazo} />
    </ProgressoV2>
  ),
};

export const LocadorMenor: Story = {
  name: '1.1 Locador (menor de 18 anos, com representante legal)',
  render: () => (
    <ProgressoV2 etapa="partes" subpagina="locador">
      <PaginaPartes {...DonoMeta.args} imovel={undefined} papel="locador" persistir={false} inicial={LOCADOR_MENOR} {...passos('locador')} onVoltarAoPrazo={voltarAoPrazo} />
    </ProgressoV2>
  ),
};

export const LocadorPrazoDe10Anos: Story = {
  name: '1.1 Locador (prazo de 10 anos ou mais: cônjuge obrigatório)',
  render: () => (
    <ProgressoV2 etapa="partes" subpagina="locador">
      <PaginaPartes {...DonoMeta.args} imovel={undefined} papel="locador" persistir={false} prazoMeses={120} inicial={LOCADOR_MAIOR} {...passos('locador')} onVoltarAoPrazo={voltarAoPrazo} />
    </ProgressoV2>
  ),
};

export const LocadorDoisProprietariosProfissional: Story = {
  name: '1.1 Locador (dois proprietários, cada um cobra a sua parte: Profissional pede a porcentagem)',
  render: () => (
    <ComPlano plano="profissional">
      <ProgressoV2 etapa="partes" subpagina="locador">
        <PaginaPartes {...DonoMeta.args} imovel={undefined} papel="locador" persistir={false} inicial={{ ...DUAS_PESSOAS, principal: { ...DUAS_PESSOAS.principal, idade: 'maior', percentual: '60', ...CONTATO }, segundo: { ...DUAS_PESSOAS.segundo, percentual: '40', ...CONTATO }, compartilhado: false }} {...passos('locador')} onVoltarAoPrazo={voltarAoPrazo} />
      </ProgressoV2>
    </ComPlano>
  ),
};

export const Locatario: Story = {
  name: '1.2 Locatário (quem vai alugar)',
  render: () => (
    <ProgressoV2 etapa="partes" subpagina="locatario">
      <PaginaPartes {...InquilinoMeta.args} imovel={undefined} papel="locatario" {...passos('locatario')} onVoltarAoPrazo={voltarAoPrazo} />
    </ProgressoV2>
  ),
};
export const LocatarioPreenchido: Story = {
  name: '1.2 Locatário (uma pessoa, preenchido)',
  render: () => (
    <ProgressoV2 etapa="partes" subpagina="locatario">
      <PaginaPartes {...InquilinoMeta.args} imovel={undefined} papel="locatario" persistir={false} inicial={LOCATARIO_EXEMPLO} {...passos('locatario')} onVoltarAoPrazo={voltarAoPrazo} />
    </ProgressoV2>
  ),
};

export const Imobiliaria: Story = {
  name: '1.3 Imobiliária (quem administra o aluguel)',
  render: () => (
    <ProgressoV2 etapa="partes" subpagina="imobiliaria">
      <AdministracaoDoAluguel {...AdministracaoMeta.args} imovel={undefined} {...passos('imobiliaria')} />
    </ProgressoV2>
  ),
};
export const ImobiliariaPreenchida: Story = {
  name: '1.3 Imobiliária (CNPJ e representante legal)',
  render: () => (
    <ProgressoV2 etapa="partes" subpagina="imobiliaria">
      <AdministracaoDoAluguel {...AdministracaoMeta.args} imovel={undefined} persistir={false} inicial="imobiliaria" inicialImobiliaria={IMOBILIARIA} {...passos('imobiliaria')} />
    </ProgressoV2>
  ),
};

export const ResumoDePartes: Story = { name: '1.4 Resumo de Partes', render: () => <ResumoDaEtapa etapa="partes" respostas={RESPOSTAS_V2} /> };
export const ResumoDePartesVazio: Story = { name: '1.4 Resumo de Partes (nada preenchido)', render: () => <ResumoDaEtapa etapa="partes" respostas={{}} /> };
