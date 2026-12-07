import { useSyncExternalStore } from 'react';
import { ESTILOS, MARCADOR_DE_VALOR, type EstiloId } from '../Finalizar/estilos';
import { chaveDoTexto, PONTOS_PADRAO, registrarLeitorDoPlano } from '../fluxo/perguntas';
import { salvarContrato, type Contrato } from '../fluxo/respostas';

/**
 * Os planos da versão 2 (a primeira tela deixa escolher). Os textos vêm da página inicial do protótipo de fluxo do cliente
 * (Interpreza). O plano Especialista, que existe lá, não entra aqui. Hoje o plano só muda o que aparece na tela inicial e o valor de
 * cada estilo: o preenchimento é o mesmo nos dois, até o cliente definir o que cada plano inclui.
 */
export type PlanoId = 'essencial' | 'profissional';

export interface Plano {
  id: PlanoId;
  /** A palavra que resume o plano ("Praticidade"), para a linha pequena no alto do card. */
  eixo: string;
  nome: string;
  descricao: string;
  /** O que o plano tem, em frases curtas. Só o que existe no produto. */
  beneficios: string[];
}

export const PLANOS: Plano[] = [
  {
    id: 'essencial', eixo: 'Praticidade', nome: 'Essencial',
    descricao: 'Para quem quer resolver tudo de forma simples.',
    beneficios: ['Contrato com cláusulas padronizadas de mercado', 'Preenchimento simples e rápido', 'Contrato pronto para usar'],
  },
  {
    id: 'profissional', eixo: 'Personalização', nome: 'Profissional',
    descricao: 'Para quem precisa adaptar o contrato a diferentes situações.',
    beneficios: ['Opções de personalização', 'Explicações e orientações práticas', 'Recomendações para diferentes situações do mercado imobiliário'],
  },
];

/**
 * Valor de cada estilo do contrato em cada plano. São marcadores: o cliente ainda não definiu quanto custa cada estilo em cada plano,
 * e os valores serão diferentes de um plano para o outro. Quando definir, basta trocar aqui.
 */
export const PRECOS_POR_PLANO: Record<PlanoId, Record<EstiloId, string>> = {
  essencial: { classico: MARCADOR_DE_VALOR, moderno: MARCADOR_DE_VALOR, minimalista: MARCADOR_DE_VALOR },
  profissional: { classico: MARCADOR_DE_VALOR, moderno: MARCADOR_DE_VALOR, minimalista: MARCADOR_DE_VALOR },
};

/** O menor valor entre os estilos de um plano, para o card dizer "A partir de". Usa o valor que já existe: nada é calculado nem inventado. */
export function aPartirDe(plano: PlanoId): string {
  const numero = (v: string) => Number(v.replace(/[^\d,]/g, '').replace(',', '.'));
  return valoresDoPlano(plano).reduce((menor, x) => (numero(x.valor) < numero(menor) ? x.valor : menor), valoresDoPlano(plano)[0].valor);
}

/** Os valores de um plano, na ordem dos estilos. */
export const valoresDoPlano = (plano: PlanoId): { rotulo: string; valor: string }[] => ESTILOS.map(e => ({ rotulo: e.titulo, valor: PRECOS_POR_PLANO[plano][e.valor] }));

// ───────── o plano escolhido, guardado na sessão só para as telas do protótipo se lembrarem dele ─────────

const CHAVE = 'legal-design.plano.v2';
const ouvintes = new Set<() => void>();
export function salvarPlano(plano: PlanoId): void {
  try { sessionStorage.setItem(CHAVE, plano); } catch { /* sem sessão: o plano não é lembrado */ }
  ouvintes.forEach(f => f());
}
export function lerPlano(): PlanoId | null {
  try {
    const p = sessionStorage.getItem(CHAVE);
    return PLANOS.some(x => x.id === p) ? (p as PlanoId) : null;
  } catch { return null; }
}
export const nomeDoPlano = (plano: PlanoId | null): string | undefined => PLANOS.find(p => p.id === plano)?.nome;
/** Valor de cada estilo no plano escolhido (ou, sem plano, no primeiro). */
export const precosDoPlanoEscolhido = (): Record<EstiloId, string> => PRECOS_POR_PLANO[lerPlano() ?? PLANOS[0].id];

/** Só para as stories: define o plano antes de a tela aparecer, sem avisar quem já está na tela. */
export function definirPlanoSemAvisar(plano: PlanoId): void {
  try { sessionStorage.setItem(CHAVE, plano); } catch { /* sem sessão */ }
}

/** O plano escolhido, sempre atualizado: quem usa muda na hora quando a pessoa troca de plano no meio do preenchimento. */
export function usePlano(): PlanoId | null {
  return useSyncExternalStore(
    aviso => { ouvintes.add(aviso); return () => { ouvintes.delete(aviso); }; },
    lerPlano,
    () => null,
  );
}

/**
 * Sem plano escolhido (por exemplo, ao abrir uma tela direto no Storybook), vale o Essencial, o primeiro plano. O Essencial só
 * visualiza as cláusulas padrão; o Profissional também personaliza.
 */
export const planoEmUso = (plano: PlanoId | null): PlanoId => plano ?? PLANOS[0].id;
// as perguntas só do Profissional (ex.: contas do imóvel) somem no Essencial; sem plano escolhido, vale o Essencial
registrarLeitorDoPlano(() => planoEmUso(lerPlano()));
export const podePersonalizar = (plano: PlanoId | null): boolean => planoEmUso(plano) === 'profissional';

/** Troca de plano no meio do preenchimento: as respostas ficam como estão, só muda o que o plano permite (e o valor, no pagamento). */
export const mudarParaProfissional = (): void => salvarPlano('profissional');

const CHAVE_AVISO = 'legal-design.plano-aviso.v2';
/** A troca levou a pessoa para outra tela: guarda o aviso para a tela de destino mostrar (e só uma vez). */
export function guardarAvisoDaTroca(para: PlanoId): void {
  try { sessionStorage.setItem(CHAVE_AVISO, para); } catch { /* sem sessão: a tela de destino não mostra o aviso */ }
}
export function consumirAvisoDaTroca(): PlanoId | null {
  try {
    const p = sessionStorage.getItem(CHAVE_AVISO);
    sessionStorage.removeItem(CHAVE_AVISO);
    return p === 'essencial' || p === 'profissional' ? p : null;
  } catch { return null; }
}

/** Voltar para o Essencial: o que foi respondido nas perguntas fica, mas as alterações feitas nas cláusulas padrão se perdem (elas voltam ao texto padrão). */
export function mudarParaEssencial(): void {
  const apagar: Contrato = {};
  PONTOS_PADRAO.forEach(p => { apagar[p.id] = ''; apagar[chaveDoTexto(p.id)] = ''; });
  salvarContrato(apagar);
  salvarPlano('essencial');
}

/**
 * O que o contrato Essencial diz em cada página: como o que a pessoa responde entra no contrato e que o texto das cláusulas não
 * pode ser editado. Os textos vêm do protótipo de fluxo do cliente (Interpreza), com a linguagem ajustada ao projeto ("quem está
 * alugando") e "contrato personalizado" trocado por "Profissional". Precisam de validação do jurídico.
 */
export const NOTA_DO_ESSENCIAL = 'Neste tipo de contrato, o texto dessa cláusula não pode ser editado.';
export const CONTEUDO_DO_ESSENCIAL: Record<string, string[]> = {
  'antes/perguntas': ['O uso, o condomínio e o prazo definem as regras e as cláusulas que entram no contrato.'],
  'partes/locador': ['Os dados entram na qualificação das partes, identificando o proprietário como locador.', 'Se for uma pessoa, a idade é perguntada aqui mesmo: menor de 18 anos assina com o representante legal.'],
  'partes/locatario': ['Os dados entram na qualificação das partes, identificando quem está alugando como locatário.', 'Quem mora junto sem assinar não aparece no contrato, mas tem a proteção da lei.'],
  'partes/imobiliaria': ['Uma cláusula padrão define o papel dele: aproximar as partes e enviar avisos, boletos e guias, sem representar o proprietário nem o locatário.', 'A taxa de intermediação ou de administração fica a cargo do proprietário.'],
  'imovel/sobre': ['O endereço, a matrícula, o IPTU, as unidades consumidoras e a vaga de garagem entram na cláusula que descreve o imóvel.', 'Animais de estimação e vistoria de entrada entram nas cláusulas de uso e de vistoria. No Profissional, você também define quais contas de consumo ficam com quem está alugando.'],
  'imovel/usando': ['A regra de sublocação e as mudanças permitidas no imóvel entram nas cláusulas de uso e de obras.'],
  'imovel/saindo': ['Com vistoria de saída, o contrato prevê a comparação com o laudo de entrada na devolução das chaves.'],
  'valores/aluguel': ['Valor, dia do vencimento, forma de pagamento e reajuste entram na cláusula do aluguel.', 'Se houver reajuste, ele é anual, pelo índice escolhido.', 'O atraso do aluguel segue a definição da página Atraso e correção.'],
  'valores/condominio': ['O valor informado serve só de referência para quem está alugando.', 'A cláusula de despesas condominiais segue a divisão da lei. O atraso do condomínio segue a definição da página Atraso e correção.'],
  'valores/correcao': ['Juros de mora, multa compensatória e correção monetária valem para o aluguel, o condomínio e outras despesas.', 'Toda a correção monetária do contrato segue o mesmo índice.'],
  'valores/garantias': ['A garantia escolhida vira a cláusula de garantia, com os dados informados.', 'O fiador, se houver, também entra na qualificação das partes.'],
  'valores/atraso': ['A multa por sair antes do prazo, o aviso e a isenção entram na cláusula de saída antes do prazo.'],
  'ultimos/pontos': ['A cláusula de comunicação oficial vale para os canais escolhidos.', 'A cláusula de foro entra com a cidade escolhida.', 'Se houver arbitragem, a cláusula entra em destaque, com visto específico das partes.', 'As testemunhas assinam no fim do contrato, depois das partes.'],
};
/** O que o Profissional faz de diferente em cada página do Essencial. Vazio por enquanto: o cliente ainda não definiu o que cada plano inclui. */
export const DIFERENCA_DO_PROFISSIONAL: Record<string, string> = {};
