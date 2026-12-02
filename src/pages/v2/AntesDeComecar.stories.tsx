import type { Meta, StoryObj } from '@storybook/react';
import { AntesDeComecarV2 } from './AntesDeComecar';

const meta: Meta = {
  title: 'Telas V2/0 - Antes de começar',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Versão 2: "Antes de começar, 3 perguntas rápidas", logo depois de escolher o plano. Uso (moradia ou temporada), condomínio e prazo, numa página só: a pergunta seguinte aparece quando a anterior é respondida e, no celular, a tela rola até ela. As respostas não se repetem depois e aparecem no resumo como "Que contrato é este?". Temporada pede o prazo em dias (até 90) e mostra a regra da temporada; moradia pede em meses e mostra a regra do prazo (menos de 30 meses, 30 meses ou mais, 10 anos ou mais). Com 10 anos ou mais, avisa que o cônjuge precisa concordar e que os dados dele são obrigatórios nas Partes.',
      },
    },
  },
};
export default meta;
type Story = StoryObj;

export const Padrao: Story = { name: 'Padrão', render: () => <AntesDeComecarV2 /> };
export const MoradiaPrazoCurto: Story = { name: 'Moradia, menos de 30 meses', render: () => <AntesDeComecarV2 persistir={false} inicial={{ uso: 'residencial', imovel: 'em-condominio', prazo: '12' }} /> };
export const MoradiaPrazoLongo: Story = { name: 'Moradia, 30 meses ou mais', render: () => <AntesDeComecarV2 persistir={false} inicial={{ uso: 'residencial', imovel: 'sem-condominio', prazo: '30' }} /> };
export const MoradiaDezAnos: Story = { name: 'Moradia, 10 anos ou mais (cônjuge precisa concordar)', render: () => <AntesDeComecarV2 persistir={false} inicial={{ uso: 'residencial', imovel: 'em-condominio', prazo: '120' }} /> };
export const MoradiaSemPrazo: Story = { name: 'Moradia, sem prazo definido', render: () => <AntesDeComecarV2 persistir={false} inicial={{ uso: 'residencial', imovel: 'sem-condominio', semPrazo: true }} /> };
export const Temporada: Story = { name: 'Temporada (prazo em dias, até 90)', render: () => <AntesDeComecarV2 persistir={false} inicial={{ uso: 'temporada', imovel: 'em-condominio', prazo: '45' }} /> };
export const ComErros: Story = { name: 'Com informações faltando', render: () => <AntesDeComecarV2 persistir={false} mostrarErros inicial={{ uso: 'residencial', imovel: 'sem-condominio' }} /> };
