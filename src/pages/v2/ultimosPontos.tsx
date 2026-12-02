import { Handshake, Landmark, MapPin, Scale } from 'lucide-react';
import type { PaginaDefLike, Pergunta } from '../fluxo/perguntas';
import { ContatosInformados } from './ContatosInformados';

/**
 * Perguntas da etapa "Últimos pontos" (só na versão 2 do fluxo): como as partes se comunicam, onde resolver um conflito, se haverá
 * arbitragem e quem testemunha. Vêm do protótipo de fluxo do cliente (Interpreza); o texto foi adaptado à linguagem do projeto.
 * Perguntas, opções e as bases legais dos textos de apoio precisam ser validadas com o jurídico. Não há cláusulas padrão
 * editáveis nesta etapa: os textos dessas cláusulas não podem ser editados.
 */

const canais: Pergunta = {
  id: 'ul-canais', secao: 'Por onde vão os avisos oficiais?', rotulo: 'Canais de comunicação oficial', tipo: 'multi', obrigatoria: true,
  legenda: 'Quais canais valem como comunicação oficial?',
  ajuda: 'Avisos e notificações do contrato enviados por eles valem como feitos por escrito. Marque um ou os dois',
  opcoes: [{ valor: 'email', titulo: 'E-mail' }, { valor: 'whatsapp', titulo: 'WhatsApp' }],
  depois: c => <ContatosInformados canais={c['ul-canais'] ?? ''} />,
};

const foro: Pergunta[] = [
  {
    id: 'ul-foro', secao: 'Onde resolver na Justiça?', rotulo: 'Onde resolver um conflito na Justiça', tipo: 'opcoes', curtas: true,
    legenda: 'Se houver um conflito na Justiça, onde ele será resolvido?',
    opcoes: [
      { valor: 'imovel', titulo: 'Na cidade do imóvel', descricao: 'É o padrão da lei.', efeito: 'Um conflito na Justiça é resolvido na cidade do imóvel.', icone: <Landmark /> },
      { valor: 'outra', titulo: 'Em outra cidade', descricao: 'Onde mora uma das partes.', efeito: 'Um conflito na Justiça é resolvido na cidade escolhida.', icone: <MapPin /> },
    ],
  },
  {
    id: 'ul-foro-cidade', rotulo: 'Cidade para resolver na Justiça', tipo: 'texto', label: 'Cidade', quando: c => c['ul-foro'] === 'outra',
    ajuda: 'A cidade precisa ser onde mora uma das partes ou onde fica o imóvel. Outra escolha pode ser recusada pelo juiz',
  },
  { id: 'ul-foro-uf', rotulo: 'Estado para resolver na Justiça', tipo: 'texto', formato: 'uf', label: 'Estado', quando: c => c['ul-foro'] === 'outra' },
];

const arbitragem: Pergunta[] = [
  {
    id: 'ul-arb', secao: 'Vai ter arbitragem?', rotulo: 'Arbitragem', tipo: 'opcoes', curtas: true,
    legenda: 'Os conflitos serão resolvidos por arbitragem?',
    opcoes: [
      { valor: 'nao', titulo: 'Não', descricao: 'Os conflitos vão para a Justiça comum. É o padrão.', efeito: 'Os conflitos vão para a Justiça comum.', icone: <Scale /> },
      { valor: 'sim', titulo: 'Sim', descricao: 'Um árbitro de uma câmara privada decide.', efeito: 'A cláusula de arbitragem vem em destaque no contrato, e as partes dão um visto específico nela.', icone: <Handshake /> },
    ],
  },
  { id: 'ul-arb-camara', rotulo: 'Câmara arbitral indicada', tipo: 'texto', label: 'Câmara arbitral indicada', quando: c => c['ul-arb'] === 'sim', ajuda: 'A arbitragem tem custos próprios, definidos pela câmara' },
  { id: 'ul-arb-cidade', rotulo: 'Cidade da arbitragem', tipo: 'texto', label: 'Cidade da arbitragem', quando: c => c['ul-arb'] === 'sim' },
];

const testemunha = (n: 1 | 2): Pergunta[] => [
  { id: `ul-t${n}-nome`, subsecao: `Testemunha ${n}`, ...(n === 1 ? { secao: 'Quem testemunha a assinatura?', secaoAjuda: 'Informe as duas pessoas que vão testemunhar a assinatura. Elas precisam ter mais de 18 anos e não podem ser partes do contrato. Assinam no fim do contrato, depois das partes.' } : {}), rotulo: `Nome da testemunha ${n}`, tipo: 'texto', label: 'Nome completo' },
  { id: `ul-t${n}-cpf`, rotulo: `CPF da testemunha ${n}`, tipo: 'texto', formato: 'cpf', label: 'CPF' },
  { id: `ul-t${n}-email`, rotulo: `E-mail da testemunha ${n}`, tipo: 'texto', formato: 'email', label: 'E-mail (para assinar)', placeholder: 'nome@exemplo.com' },
];

const base = { grupo: 'saida' as const, numero: 1 };

export const PAGINAS_ULTIMOS_PONTOS: Record<'comunicacao' | 'foro' | 'arbitragem' | 'testemunhas', PaginaDefLike> = {
  comunicacao: {
    ...base, id: 'v2-comunicacao', titulo: 'Comunicação', lead: 'Defina por onde as partes vão receber os avisos oficiais do contrato.',
    perguntas: [canais],
  },
  foro: {
    ...base, id: 'v2-foro', titulo: 'Foro', lead: 'Defina onde um conflito será resolvido na Justiça.',
    perguntas: foro,
  },
  arbitragem: {
    ...base, id: 'v2-arbitragem', titulo: 'Arbitragem', lead: 'Defina se os conflitos podem ser resolvidos por arbitragem, fora da Justiça comum.',
    perguntas: arbitragem,
  },
  testemunhas: {
    ...base, id: 'v2-testemunhas', titulo: 'Testemunhas', lead: 'Informe as duas pessoas que vão testemunhar a assinatura. Elas precisam ter mais de 18 anos e não podem ser partes do contrato. Assinam no fim do contrato, depois das partes.',
    perguntas: [...testemunha(1), ...testemunha(2)],
  },
};

/**
 * Os quatro assuntos de "Últimos pontos" ficam numa página só. As quatro definições acima continuam existindo para o resumo da etapa,
 * que mostra cada assunto separado (comunicação, foro, arbitragem e testemunhas).
 */
export const PAGINA_ULTIMOS_PONTOS: PaginaDefLike = {
  ...base, id: 'v2-pontos', titulo: 'Comunicação, foro e testemunhas', agruparSecoes: true,
  lead: 'Defina como as partes vão se comunicar, onde um conflito será resolvido e quem testemunha a assinatura.',
  perguntas: [...PAGINAS_ULTIMOS_PONTOS.comunicacao.perguntas, ...PAGINAS_ULTIMOS_PONTOS.foro.perguntas, ...PAGINAS_ULTIMOS_PONTOS.arbitragem.perguntas, ...PAGINAS_ULTIMOS_PONTOS.testemunhas.perguntas],
};
