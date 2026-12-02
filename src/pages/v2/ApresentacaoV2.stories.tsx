import type { Meta, StoryObj } from '@storybook/react';
import { ApresentacaoV3 } from '../Apresentacao/ApresentacaoV3';
import { limparRespostas } from '../fluxo/respostas';
import { irParaTela } from './navegarV2';
import { salvarPlano } from './planos';
import { PlanosV2 } from './PlanosV2';

const meta: Meta<typeof ApresentacaoV3> = {
  title: 'Telas V2/0 - Apresentação',
  component: ApresentacaoV3,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Versão 2: a apresentação da versão 1, com dois planos em vez de um modelo só. Dois cards lado a lado (Essencial e Profissional), com os textos da página inicial do protótipo de fluxo do cliente e o valor de cada estilo do contrato (Clássico, Moderno e Minimalista), que muda de um plano para o outro. Os valores são marcadores (R$ 00,00) até o cliente definir. Sem ilustração nos cards. Escolher um plano começa pelas Partes (locador).',
      },
    },
  },
  args: { inAppBrowser: false },
};
export default meta;
type Story = StoryObj<typeof ApresentacaoV3>;

/** O botão do alto leva aos planos (a escolha é lá). */
const irAosPlanos = () => {
  const reduzir = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('planos')?.scrollIntoView({ block: 'start', behavior: reduzir ? 'auto' : 'smooth' });
};

export const Padrao: Story = {
  name: 'Padrão',
  render: args => (
    <ApresentacaoV3
      {...args}
      textoDoBotao="Escolher meu contrato"
      onStart={irAosPlanos}
      modelos={<PlanosV2 atualizadoEm={args.atualizadoEm} atualizacao={args.atualizacao} onEscolher={plano => { limparRespostas(); salvarPlano(plano); irParaTela('antes/perguntas'); }} />}
    />
  ),
};
