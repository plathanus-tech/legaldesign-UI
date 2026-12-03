import type { Meta, StoryObj } from '@storybook/react';
import { irPara, TELAS } from '../../prototype/navegar';
import { VerificarCelular } from './VerificarCelular';

const meta: Meta<typeof VerificarCelular> = {
  title: 'Telas/B - Verificar o celular',
  component: VerificarCelular,
  args: {
    onVerificado: () => irPara(TELAS.retomar),
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Vem antes de "Retomar resumo": quem abre o link para voltar e editar digita o código de 6 dígitos que chegou por WhatsApp no número informado ao copiar o link. Só depois o resumo abre para edição. No protótipo, qualquer código de 6 dígitos é aceito, menos 000000 (que mostra o erro). O botão de novo código espera uma contagem curta. Limites de tentativas, validade do código e canal (WhatsApp ou SMS) precisam ser validados.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof VerificarCelular>;

export const Padrao: Story = { name: 'Padrão' };
export const CodigoIncorreto: Story = { name: 'Código incorreto', args: { erroInicial: true } };
export const ReenvioLiberado: Story = { name: 'Já pode pedir outro código', args: { segundosParaReenviar: 0 } };
