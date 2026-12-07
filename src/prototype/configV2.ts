import { journeys, type FlowNode, type Journey, type ScreenNode } from './config';

/**
 * Mapa de telas da versão 2 do fluxo de preenchimento (Navegador de Protótipo). As mesmas perguntas da versão 1, agrupadas em
 * Partes, Imóvel, Valores envolvidos e Últimos pontos, cada etapa com o seu resumo. A apresentação e o acesso por link
 * são os mesmos da versão 1.
 */
const tela = (id: string, label: string, storyId: string, variants: Array<[string, string, string]> = []): ScreenNode => ({
  id, label, storyId, variants: variants.length ? variants.map(([vid, vlabel, vstory]) => ({ id: vid, label: vlabel, storyId: vstory })) : undefined,
});
const fluxo = (id: string, label: string, screens: ScreenNode[]): FlowNode => ({ id, label, type: 'flow', screens });

const p = 'telas-v2-1-partes--';
const i = 'telas-v2-2-imóvel--';
const v = 'telas-v2-3-valores-envolvidos--';
const u = 'telas-v2-4-últimos-pontos--';
const f = 'telas-v2-5-revisar-pagar-e-baixar--';

const acessoPorLink = journeys[0].items.find(n => n.id === 'link')!;

export const journeysV2: Journey[] = [
  {
    id: 'locacao-v2',
    label: 'Jornada · Contrato de locação (versão 2)',
    items: [
      tela('v2-tela-0', '0 - Apresentação', 'telas-v2-0-apresentação--padrao'),
      tela('v2-tela-0-antes', '0.1 Antes de começar (3 perguntas rápidas)', 'telas-v2-0-antes-de-começar--padrao', [
        ['v2-0-1-curto', 'Moradia, menos de 30 meses', 'telas-v2-0-antes-de-começar--moradia-prazo-curto'],
        ['v2-0-1-longo', 'Moradia, 30 meses ou mais', 'telas-v2-0-antes-de-começar--moradia-prazo-longo'],
        ['v2-0-1-dez', 'Moradia, 10 anos ou mais (cônjuge precisa concordar)', 'telas-v2-0-antes-de-começar--moradia-dez-anos'],
        ['v2-0-1-sem', 'Moradia, sem prazo definido', 'telas-v2-0-antes-de-começar--moradia-sem-prazo'],
        ['v2-0-1-temp', 'Temporada (prazo em dias, até 90)', 'telas-v2-0-antes-de-começar--temporada'],
        ['v2-0-1-erros', 'Com informações faltando', 'telas-v2-0-antes-de-começar--com-erros'],
      ]),
      fluxo('v2-partes', '1 - Partes', [
        tela('v2-1-1', '1.1 Locador', `${p}locador`, [['v2-1-1-ok', 'Uma pessoa, preenchido', `${p}locador-preenchido`], ['v2-1-1-menor', 'Menor de 18 anos (representante legal)', `${p}locador-menor`], ['v2-1-1-dez', 'Prazo de 10 anos ou mais (cônjuge obrigatório)', `${p}locador-prazo-de-10-anos`], ['v2-1-1-pct', 'Dois proprietários, cada um cobra a sua parte (Profissional: porcentagem)', `${p}locador-dois-proprietarios-profissional`]]),
        tela('v2-1-2', '1.2 Locatário', `${p}locatario`, [['v2-1-2-ok', 'Uma pessoa, preenchido', `${p}locatario-preenchido`]]),
        tela('v2-1-3', '1.3 Imobiliária', `${p}imobiliaria`, [['v2-1-3-ok', 'Imobiliária (CNPJ e representante legal)', `${p}imobiliaria-preenchida`]]),
        tela('v2-1-4', '1.4 Resumo de Partes', `${p}resumo-de-partes`, [['v2-1-4-vazio', 'Nada preenchido', `${p}resumo-de-partes-vazio`]]),
      ]),
      fluxo('v2-imovel', '2 - Imóvel', [
        tela('v2-2-1', '2.1 Sobre o imóvel', `${i}sobre-o-imovel`, [
          ['v2-2-1-ok', 'Preenchida', `${i}sobre-o-imovel-preenchida`],
          ['v2-2-1-erros', 'Com informações faltando', `${i}sobre-o-imovel-com-erros`],
        ]),
        tela('v2-2-2', '2.2 Usando o imóvel', `${i}usando-o-imovel`, [['v2-2-2-ok', 'Preenchida', `${i}usando-o-imovel-preenchida`]]),
        tela('v2-2-3', '2.3 Saindo do imóvel', `${i}saindo-do-imovel`),
        tela('v2-2-4', '2.4 Resumo do Imóvel', `${i}resumo-do-imovel`, [['v2-2-4-prof', 'Profissional (personaliza as cláusulas padrão)', `${i}resumo-do-imovel-profissional`], ['v2-2-4-vazio', 'Nada preenchido', `${i}resumo-do-imovel-vazio`]]),
      ]),
      fluxo('v2-valores', '3 - Valores envolvidos', [
        tela('v2-3-1', '3.1 Aluguel', `${v}aluguel`, [['v2-3-1-ok', 'Preenchida', `${v}aluguel-preenchida`]]),
        tela('v2-3-2', '3.2 Condomínio (só em condomínio)', `${v}condominio`),
        tela('v2-3-3', '3.3 Atraso e correção', `${v}atraso-e-correcao`, [['v2-3-3-erros', 'Com informações faltando', `${v}atraso-e-correcao-com-erros`]]),
        tela('v2-3-4', '3.4 Garantias', `${v}garantias`),
        tela('v2-3-5', '3.5 Sanções contratuais', `${v}atraso-e-multas`, [['v2-3-5-erros', 'Com informações faltando', `${v}atraso-e-multas-com-erros`]]),
        tela('v2-3-6', '3.6 Resumo de Valores', `${v}resumo-de-valores`, [['v2-3-6-sem', 'Sem condomínio', `${v}resumo-de-valores-sem-condominio`], ['v2-3-6-vazio', 'Nada preenchido', `${v}resumo-de-valores-vazio`]]),
      ]),
      fluxo('v2-ultimos', '4 - Últimos pontos', [
        tela('v2-4-1', '4.1 Últimos pontos', `${u}ultimos-pontos`, [['v2-4-1-vazia', 'Nada marcado', `${u}ultimos-pontos-vazia`], ['v2-4-1-erros', 'Com informações faltando', `${u}ultimos-pontos-com-erros`], ['v2-4-1-outra', 'Outra cidade e arbitragem', `${u}ultimos-pontos-outra-cidade-e-arbitragem`]]),
        tela('v2-4-2', '4.2 Resumo de Últimos pontos', `${u}resumo-dos-ultimos-pontos`, [['v2-4-2-vazio', 'Nada preenchido', `${u}resumo-dos-ultimos-pontos-vazio`]]),
      ]),
      fluxo('v2-revisar', '5 - Revisar', [tela('v2-5-1', '5.1 Resumo do contrato (Essencial)', `${f}resumo-do-contrato-v-2`, [['v2-5-1-prof', 'Profissional (edita as cláusulas)', `${f}resumo-do-contrato-v-2-profissional`]])]),
      fluxo('v2-pagar', '6 - Estilo e pagamento', [
        tela('v2-6-1', '6.1 Estilo, logo e aceites (Essencial)', `${f}estilo-logo-e-aceites`, [['v2-6-1-prof', 'Profissional', `${f}estilo-logo-e-aceites-profissional`]]),
        tela('v2-6-2', '6.2 Pagamento', `${f}pagamento-v-2`),
      ]),
      fluxo('v2-pdf', '7 - Baixar PDF', [
        tela('v2-7-1', '7.1 Sucesso e download', `${f}sucesso-e-download-v-2`, [['v2-7-1-enviado', 'PDF enviado', `${f}pdf-enviado`]]),
        tela('v2-7-2', '7.2 Enviar por e-mail ou WhatsApp', `${f}enviar-por-email-ou-whatsapp`),
      ]),
      acessoPorLink,
    ],
  },
];
