import type { Meta, StoryObj } from '@storybook/react';
import { EnviarPdf } from '../Finalizar/EnviarPdf';
import { Pagamento } from '../Finalizar/Pagamento';
import { SucessoEDownload } from '../Finalizar/SucessoEDownload';
import { limparRespostas } from '../fluxo/respostas';
import { RESPOSTAS_V2 } from './exemplos';
import { precosDoPlanoEscolhido } from './planos';
import { editarDoResumoV2, irParaTela, proximaTela, sairDoFluxoV2, telaAnterior } from './navegarV2';
import { ComPlano, EstiloFinalV2, FimDoFluxoV2, ResumoFinalV2 } from './TelaV2';

/**
 * Da revisão em diante, as telas são as mesmas da versão 1: o que muda é o progresso no alto (que mostra as etapas da versão 2) e o
 * resumo da revisão, que agrupa por Partes, Imóvel, Valores envolvidos e Últimos pontos.
 */
const meta: Meta = {
  title: 'Telas V2/5 - Revisar, pagar e baixar',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Versão 2, etapas 5 a 7: revisão final (agrupada pelas quatro etapas do preenchimento, com todas as cláusulas padrão), estilo e pagamento, e PDF. As telas de estilo, pagamento e PDF são as da versão 1, só com o progresso da versão 2.',
      },
    },
  },
};
export default meta;
type Story = StoryObj;

const resumoFinal = (
  <ResumoFinalV2
    respostas={RESPOSTAS_V2}
    onSair={sairDoFluxoV2}
    onVoltar={() => telaAnterior('revisar')}
    onIrParaSecao={(grupo, item) => editarDoResumoV2('revisar', grupo, item)}
    onSeguinte={() => proximaTela('revisar')}
  />
);

export const ResumoDoContratoV2: Story = {
  name: '5 Resumo do contrato (Essencial: só confere)',
  render: () => <ComPlano plano="essencial">{resumoFinal}</ComPlano>,
};

export const ResumoDoContratoV2Profissional: Story = {
  name: '5 Resumo do contrato (Profissional: edita as cláusulas)',
  render: () => <ComPlano plano="profissional">{resumoFinal}</ComPlano>,
};

const estilo = <EstiloFinalV2 onSair={sairDoFluxoV2} onVoltar={() => telaAnterior('estilo')} onSeguinte={() => proximaTela('estilo')} />;

export const EstiloLogoEAceites: Story = {
  name: '6.1 Estilo, logo e aceites (Essencial)',
  render: () => <ComPlano plano="essencial">{estilo}</ComPlano>,
};

export const EstiloLogoEAceitesProfissional: Story = {
  name: '6.1 Estilo, logo e aceites (Profissional)',
  render: () => <ComPlano plano="profissional">{estilo}</ComPlano>,
};

export const PagamentoV2: Story = {
  name: '6.2 Pagamento',
  render: () => (
    <FimDoFluxoV2>
      <Pagamento precos={precosDoPlanoEscolhido()} onSair={sairDoFluxoV2} onVoltar={() => telaAnterior('pagamento')} onPago={() => proximaTela('pagamento')} />
    </FimDoFluxoV2>
  ),
};

export const SucessoEDownloadV2: Story = {
  name: '7.1 Sucesso e download',
  render: () => (
    <FimDoFluxoV2>
      <SucessoEDownload onSair={sairDoFluxoV2} onEnviar={() => irParaTela('enviarPdf')} onNovoContrato={() => { limparRespostas(); irParaTela('antes/perguntas'); }} />
    </FimDoFluxoV2>
  ),
};

export const PdfEnviado: Story = {
  name: '7.1 PDF enviado',
  render: () => (
    <FimDoFluxoV2>
      <SucessoEDownload enviadoPor={{ email: true }} onSair={sairDoFluxoV2} onEnviar={() => irParaTela('enviarPdf')} onNovoContrato={() => { limparRespostas(); irParaTela('antes/perguntas'); }} />
    </FimDoFluxoV2>
  ),
};

export const EnviarPorEmailOuWhatsapp: Story = {
  name: '7.2 Enviar por e-mail ou WhatsApp',
  render: () => (
    <FimDoFluxoV2>
      <EnviarPdf onSair={sairDoFluxoV2} onVoltar={() => irParaTela('sucesso')} onEnviado={() => irParaTela('sucessoEnviado')} />
    </FimDoFluxoV2>
  ),
};
