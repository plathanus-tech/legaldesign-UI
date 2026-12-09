import type { CabecalhoDaDivisaoProps } from '../fluxo/CabecalhoDaDivisao';
import {
  efeitoDaResposta, erroDaPergunta, EM_CONDOMINIO, PAGINAS, perguntaVisivel, valorNoResumo,
  type GrupoPadraoId, type PaginaDefLike, type Pergunta,
} from '../fluxo/perguntas';
import { lerRespostas, type Contrato, type Imovel } from '../fluxo/respostas';
import { construirResumo, type ContextoResumo } from '../fluxo/resumo';
import type { ItemFalta, ResumoGrupo, ResumoItem } from '../fluxo/ResumoArvore';
import { SAIBA_MAIS_DA_PERGUNTA } from './saibaMais';
import { PAGINA_ULTIMOS_PONTOS, PAGINAS_ULTIMOS_PONTOS } from './ultimosPontos';

/**
 * Versão 2 do preenchimento: as MESMAS perguntas (mesmos ids, textos, opções e condições) em outro agrupamento, baseado no
 * formulário "Dados e informações fundamentais": Partes, Imóvel, Valores envolvidos e Últimos pontos. Cada etapa tem
 * subdivisões (páginas) e termina com o resumo da etapa, onde também se personalizam as cláusulas padrão do assunto.
 * Nada aqui muda uma pergunta: só decide em que página ela aparece. "Últimos pontos" é a única etapa com perguntas novas.
 */
export type EtapaV2 = 'partes' | 'imovel' | 'valores' | 'ultimos';

export const NOME_DA_ETAPA: Record<EtapaV2, string> = { partes: 'Partes', imovel: 'Imóvel', valores: 'Valores envolvidos', ultimos: 'Últimos pontos' };
export const ORDEM_DAS_ETAPAS: EtapaV2[] = ['partes', 'imovel', 'valores', 'ultimos'];

/** Páginas de cada etapa, na ordem. As que só existem para imóvel em condomínio saem do progresso quando o imóvel não é. */
export interface SubpaginaV2 { id: string; nome: string; soEmCondominio?: boolean }
export const SUBPAGINAS: Record<EtapaV2, SubpaginaV2[]> = {
  partes: [{ id: 'locador', nome: 'Locador' }, { id: 'locatario', nome: 'Locatário' }, { id: 'imobiliaria', nome: 'Imobiliária' }, { id: 'resumo', nome: 'Resumo' }],
  imovel: [{ id: 'sobre', nome: 'Sobre o imóvel' }, { id: 'usando', nome: 'Usando o imóvel' }, { id: 'saindo', nome: 'Saindo do imóvel' }, { id: 'resumo', nome: 'Resumo' }],
  valores: [{ id: 'aluguel', nome: 'Aluguel' }, { id: 'condominio', nome: 'Condomínio', soEmCondominio: true }, { id: 'correcao', nome: 'Atraso e correção' }, { id: 'garantias', nome: 'Garantias' }, { id: 'atraso', nome: 'Sanções contratuais' }, { id: 'resumo', nome: 'Resumo' }],
  ultimos: [{ id: 'pontos', nome: 'Últimos pontos' }, { id: 'resumo', nome: 'Resumo' }],
};

const emCondominio = (imovel?: Imovel | null): boolean => EM_CONDOMINIO({}, { imovel: imovel ?? undefined });
export const subpaginasDaEtapa = (etapa: EtapaV2, imovel?: Imovel | null): SubpaginaV2[] => SUBPAGINAS[etapa].filter(s => !s.soEmCondominio || emCondominio(imovel));

/**
 * O progresso geral é o mesmo da versão 1 (Preencher, Revisar, Estilo e pagamento, Baixar PDF). Dentro de Preencher, cada divisão tem um
 * cabeçalho com a pergunta geral que abrange as páginas dela e o mini stepper dessas páginas.
 */
export const PERGUNTA_DA_DIVISAO: Record<EtapaV2, string> = {
  partes: 'Quem faz parte desta locação?',
  imovel: 'Qual é o imóvel e como será o uso?',
  valores: 'Quanto custa e quem paga o quê?',
  ultimos: 'Faltam só alguns detalhes',
};

/** Uma página está preenchida quando tem respostas e nada obrigatório falta. O resumo não tem estado (null). */
export function paginasPreenchidas(etapa: EtapaV2, imovel?: Imovel | null): Record<string, boolean> {
  const r = lerRespostas();
  const ctx: ContextoResumo = {
    uso: r.uso, imovel: imovel ?? r.imovel, locador: r.locador, locatario: r.locatario, administracao: r.administracao,
    imobiliaria: r.imobiliaria, usoAoPreencherLocador: r.usoAoPreencherLocador, contrato: r.contrato ?? {},
  };
  const completo = (g?: ResumoGrupo) => !!g && g.itens.length > 0 && (g.faltam ?? []).length === 0;
  const grupos = gruposDasSubdivisoes(etapa, ctx);
  const doId = (id: string) => grupos.find(g => g.id === `v2-${id}`);
  // "Últimos pontos" é uma página só, que junta os quatro assuntos
  if (etapa === 'ultimos') return { pontos: grupos.length > 0 && grupos.every(completo) };
  return Object.fromEntries(SUBPAGINAS[etapa].filter(s => s.id !== 'resumo').map(s => [s.id, completo(doId(s.id))]));
}

/** Quais divisões ("antes" = as três perguntas rápidas do começo) estão completas: têm respostas e nada obrigatório falta. */
export function divisoesCompletas(imovel?: Imovel | null): Record<string, boolean> {
  const r = lerRespostas();
  const ctx: ContextoResumo = {
    uso: r.uso, imovel: imovel ?? r.imovel, locador: r.locador, locatario: r.locatario, administracao: r.administracao,
    imobiliaria: r.imobiliaria, usoAoPreencherLocador: r.usoAoPreencherLocador, contrato: r.contrato ?? {},
  };
  return Object.fromEntries(gruposPorEtapa(ctx).map(g => [g.id === 'v2-contrato' ? 'antes' : g.id.replace(/^v2-/, ''), g.itens.length > 0 && (g.faltam ?? []).length === 0]));
}

/** O cabeçalho da divisão para a página `subpagina` (por exemplo, `sobre` em `imovel`). */
export function cabecalhoV2(etapa: EtapaV2, subpagina: string, imovel?: Imovel | null): CabecalhoDaDivisaoProps {
  const lista = subpaginasDaEtapa(etapa, imovel);
  return {
    nome: NOME_DA_ETAPA[etapa],
    pergunta: PERGUNTA_DA_DIVISAO[etapa],
    divisoes: ORDEM_DAS_ETAPAS.length,
    indice: ORDEM_DAS_ETAPAS.indexOf(etapa),
    // "Últimos pontos" é uma página só (e o resumo): não precisa do mini stepper
    subetapas: etapa === 'ultimos' ? [] : lista.map(s => s.nome),
    atual: Math.max(0, lista.findIndex(s => s.id === subpagina)),
    // o resumo da divisão não tem estado: só as páginas de perguntas contam como preenchidas ou não
    preenchidas: etapa === 'ultimos' ? [] : lista.map(s => paginasPreenchidas(etapa, imovel)[s.id] === true),
  };
}

// ───────── as perguntas de cada página (as mesmas da versão 1) ─────────

const TODAS: Record<string, Pergunta> = {};
PAGINAS.forEach(d => d.perguntas.forEach(p => { TODAS[p.id] = p; }));
const pega = (ids: string[], ajustes: Record<string, Partial<Pick<Pergunta, 'secao' | 'subsecao'>>> = {}): Pergunta[] => ids.map(id => {
  const p = TODAS[id];
  if (!p) throw new Error(`Pergunta não encontrada: ${id}`);
  return { ...p, ...ajustes[id], ...(SAIBA_MAIS_DA_PERGUNTA[id] ? { saibaMais: SAIBA_MAIS_DA_PERGUNTA[id] } : {}) } as Pergunta;
});

const base = { grupo: 'valores' as const, numero: 1 };

export const DEFINICOES: Record<string, PaginaDefLike> = {
  sobre: {
    ...base, grupo: 'imovel', id: 'v2-sobre', titulo: 'Sobre o imóvel', lead: 'Informe onde fica o imóvel, o que ele tem e como ele será entregue.',
    perguntas: pega(['im-endereco', 'im-matricula', 'im-iptu', 'im-agua', 'im-energia', 'im-mobiliado', 'im-inventario', 'im-garagem', 'im-garagem-desc', 'im-animais', 'co-vistoria', 'co-vistoria-prazo', 'co-util-locatario', 'co-util-restituir']),
  },
  usando: {
    ...base, grupo: 'convivencia', id: 'v2-usando', titulo: 'Usando o imóvel', lead: 'Defina por quanto tempo o imóvel será alugado, as regras para usá-lo e o que fazer se quem está alugando quiser mudanças nele.',
    perguntas: pega(['co-sublocar', 're-obras', 're-saida', 're-benf-necessarias', 're-benf-uteis', 're-benf-voluptuarias']),
  },
  saindo: {
    ...base, grupo: 'saida', id: 'v2-saindo', titulo: 'Saindo do imóvel', lead: 'Defina como o imóvel será conferido quando for devolvido.',
    rodape: { texto: 'Alguns assuntos da saída, como a retomada do imóvel antes do prazo, a devolução antecipada e os danos ao imóvel, já vêm com cláusulas padrão. Você confere no resumo desta etapa.', discreto: true },
    perguntas: pega(['sa-vistoria']),
  },
  aluguel: {
    ...base, id: 'v2-aluguel', titulo: 'Aluguel', lead: 'Informe o valor do aluguel, quando pagar, como pagar e como ele será reajustado.',
    rodape: { texto: 'Os impostos e as taxas do imóvel já vêm com cláusulas padrão. Você confere no resumo desta etapa.', discreto: true },
    perguntas: pega(['va-aluguel', 'va-vencimento', 'va-forma', 'va-pix-favorecido', 'va-pix-chave', 'va-banco', 'va-agencia', 'va-conta', 'va-titular', 'va-reajuste'], { 'va-aluguel': { secao: undefined } }),
  },
  condominio: {
    ...base, id: 'v2-condominio', titulo: 'Condomínio', lead: 'Informe o valor do condomínio.',
    rodape: { texto: 'As despesas ordinárias e extraordinárias, as multas e os serviços do condomínio já vêm com cláusulas padrão. Você confere no resumo desta etapa.', discreto: true },
    perguntas: pega(['va-cond-valor'], { 'va-cond-valor': { secao: undefined } }),
  },
  correcao: {
    ...base, id: 'v2-correcao', titulo: 'Atraso e correção', lead: 'Defina, uma vez só, o que acontece se qualquer valor do contrato atrasar: aluguel, condomínio e outras despesas.',
    perguntas: pega(['va-juros', 'va-juros-valor', 'va-multa', 'va-multa-valor', 'va-correcao']),
  },
  garantias: {
    ...base, grupo: 'saida', id: 'v2-garantias', titulo: 'Garantias', lead: 'Defina como o aluguel será garantido.',
    perguntas: pega(['sa-garantia', 'sa-caucao', 'sa-fiador']),
  },
  atraso: {
    ...base, grupo: 'saida', id: 'v2-atraso', titulo: 'Sanções contratuais', lead: 'Defina o que acontece se quem está alugando sair antes do prazo.',
    perguntas: pega(['sa-multa', 'sa-multa-valor', 'sa-aviso', 'sa-desoneracao', 'sa-desoneracao-mes', 'sa-desoneracao-aviso'], { 'sa-multa': { secao: 'Saída antes do prazo' } }),
  },
  pontos: { ...PAGINA_ULTIMOS_PONTOS, perguntas: PAGINA_ULTIMOS_PONTOS.perguntas.map(p => (SAIBA_MAIS_DA_PERGUNTA[p.id] ? { ...p, saibaMais: SAIBA_MAIS_DA_PERGUNTA[p.id] } : p)) },
};

/** Os assuntos de "Últimos pontos", cada um com as suas perguntas, para o resumo da etapa mostrá-los separados. */
const ASSUNTOS_DOS_ULTIMOS = PAGINAS_ULTIMOS_PONTOS;

/** A etapa e a página onde cada pergunta aparece (para o "Editar" do resumo levar até ela). */
export function paginaDaPergunta(item?: string): { etapa: EtapaV2 | 'antes'; subpagina: string } | undefined {
  if (!item) return undefined;
  if (item.startsWith('dono')) return { etapa: 'partes', subpagina: 'locador' };
  if (item.startsWith('inq')) return { etapa: 'partes', subpagina: 'locatario' };
  if (item.startsWith('adm') || item.startsWith('imobiliaria')) return { etapa: 'partes', subpagina: 'imobiliaria' };
  // as três perguntas rápidas do começo (uso, condomínio e prazo) não se repetem em nenhuma outra página
  if (item === 'uso' || item === 'tipo-imovel' || item === 'va-prazo' || item === 'va-inicio') return { etapa: 'antes', subpagina: 'perguntas' };
  for (const etapa of ORDEM_DAS_ETAPAS) {
    for (const s of SUBPAGINAS[etapa]) if (DEFINICOES[s.id]?.perguntas.some(p => p.id === item)) return { etapa, subpagina: s.id };
  }
  return undefined;
}

// ───────── o resumo de cada etapa ─────────

/** Quais assuntos de cláusulas padrão aparecem (e se personalizam) no resumo de cada etapa. Depois, todos aparecem de novo no resumo final. */
export const PADRAO_DA_ETAPA: Record<EtapaV2, GrupoPadraoId[]> = {
  partes: [],
  imovel: ['uso', 'reparos', 'fim'],
  valores: ['condominio', 'impostos'],
  ultimos: [],
};

/** Itens do resumo das perguntas de uma página: só as que aparecem e já foram respondidas. */
function itensDaDefinicao(def: PaginaDefLike, c: Contrato, imovel?: Imovel | null): ResumoItem[] {
  const ctx = { imovel: imovel ?? undefined };
  // dos dados de quem testemunha, o resumo mostra só o nome (o CPF e o e-mail ficam no contrato, não na tela)
  if (def.id === 'v2-testemunhas') {
    return ([1, 2] as const).filter(n => (c[`ul-t${n}-nome`] ?? '').trim() !== '').map(n => ({ id: `ul-t${n}-nome`, rotulo: `Testemunha ${n}`, valor: c[`ul-t${n}-nome`].trim() }));
  }
  return def.perguntas
    .filter(p => perguntaVisivel(p, c, ctx))
    .map(p => ({ id: p.id, rotulo: p.rotulo, valor: valorNoResumo(p, c), efeito: efeitoDaResposta(p, c) }))
    .filter(i => i.valor !== '');
}

function faltamDaDefinicao(def: PaginaDefLike, c: Contrato, imovel?: Imovel | null): ItemFalta[] {
  const ctx = { imovel: imovel ?? undefined };
  return def.perguntas.filter(p => perguntaVisivel(p, c, ctx) && erroDaPergunta(p, c)).map(p => ({ id: p.id, rotulo: p.rotulo }));
}

const grupo = (id: string, titulo: string, itens: ResumoItem[], faltam: ItemFalta[]): ResumoGrupo => ({
  id, titulo, itens, faltam, maisPerguntas: false, estado: itens.length ? 'preenchida' : 'pendente',
});

/** Um grupo do resumo por página (subdivisão) da etapa, para o resumo da etapa mostrar cada assunto separado. */
export function gruposDasSubdivisoes(etapa: EtapaV2, ctx: ContextoResumo): ResumoGrupo[] {
  const c = ctx.contrato ?? {};
  const imovel = ctx.imovel;
  const base = construirResumo(ctx);
  if (etapa === 'partes') {
    const pessoas = base.find(g => g.id === 'pessoas');
    const parte = (prefixo: string[]) => ({
      itens: (pessoas?.itens ?? []).filter(i => prefixo.some(p => (i.id ?? '').startsWith(p))),
      faltam: (pessoas?.faltam ?? []).filter(i => prefixo.some(p => (i.id ?? '').startsWith(p))),
    });
    const loc = parte(['dono']); const imob = parte(['adm', 'imobiliaria']); const inq = parte(['inq']);
    return [grupo('v2-locador', 'Locador', loc.itens, loc.faltam), grupo('v2-locatario', 'Locatário', inq.itens, inq.faltam), grupo('v2-imobiliaria', 'Imobiliária', imob.itens, imob.faltam)];
  }
  const doDef = (id: string, titulo: string, antes: ResumoItem[] = [], faltamAntes: ItemFalta[] = []) => {
    const def = DEFINICOES[id];
    return grupo(`v2-${id}`, titulo, [...antes, ...itensDaDefinicao(def, c, imovel)], [...faltamAntes, ...faltamDaDefinicao(def, c, imovel)]);
  };
  if (etapa === 'imovel') {
    return [doDef('sobre', 'Sobre o imóvel'), doDef('usando', 'Usando o imóvel'), doDef('saindo', 'Saindo do imóvel')];
  }
  if (etapa === 'valores') {
    return [doDef('aluguel', 'Aluguel'), ...(emCondominio(imovel) ? [doDef('condominio', 'Condomínio')] : []), doDef('correcao', 'Atraso e correção'), doDef('garantias', 'Garantias'), doDef('atraso', 'Sanções contratuais')];
  }
  const doAssunto = (id: keyof typeof ASSUNTOS_DOS_ULTIMOS, titulo: string) => {
    const def = ASSUNTOS_DOS_ULTIMOS[id];
    return grupo(`v2-${id}`, titulo, itensDaDefinicao(def, c, imovel), faltamDaDefinicao(def, c, imovel));
  };
  return [doAssunto('comunicacao', 'Comunicação'), doAssunto('foro', 'Foro'), doAssunto('arbitragem', 'Arbitragem'), doAssunto('testemunhas', 'Testemunhas')];
}

/** Um grupo do resumo por etapa (para a revisão final): junta o que está em cada subdivisão. */
/** O que as três perguntas rápidas do começo definiram: uso, condomínio e prazo. */
export function grupoDoContrato(ctx: ContextoResumo): ResumoGrupo {
  const todos = construirResumo(ctx).flatMap(g => g.itens);
  const itens = ['uso', 'tipo-imovel', 'va-prazo', 'va-inicio'].map(id => todos.find(i => i.id === id)).filter((i): i is ResumoItem => !!i);
  if (ctx.contrato?.['va-prazo-unidade'] === 'indeterminado') itens.push({ id: 'va-prazo', rotulo: 'Prazo', valor: 'Sem prazo definido' });
  return grupo('v2-contrato', 'Que contrato é este?', itens, []);
}

export function gruposPorEtapa(ctx: ContextoResumo): ResumoGrupo[] {
  return [grupoDoContrato(ctx), ...ORDEM_DAS_ETAPAS.map(e => {
    const subs = gruposDasSubdivisoes(e, ctx);
    return grupo(`v2-${e}`, NOME_DA_ETAPA[e], subs.flatMap(s => s.itens), subs.flatMap(s => s.faltam ?? []));
  })];
}

/** O que já foi respondido em "Últimos pontos", como um grupo só (para o resumo ao lado do formulário). */
export const grupoDosUltimosPontos = (c: Contrato): ResumoGrupo => {
  const subs = gruposDasSubdivisoes('ultimos', { contrato: c });
  return grupo('v2-ultimos', NOME_DA_ETAPA.ultimos, subs.flatMap(s => s.itens), subs.flatMap(s => s.faltam ?? []));
};

/**
 * O resumo ao lado do formulário, no agrupamento da versão 2: pega as respostas e o que falta de todos os grupos da tela (que
 * vêm no agrupamento da versão 1) e as redistribui nas quatro etapas, pelo id de cada pergunta. A etapa em que a pessoa está
 * aparece como "você está aqui".
 */
export function reagruparV2(grupos: ResumoGrupo[], etapaAtual?: number): ResumoGrupo[] {
  // as respostas de "Últimos pontos" não vêm nos grupos das outras telas: busca na sessão para o resumo mostrar o que já foi respondido
  const doUltimos = grupos.some(g => g.itens.some(i => (i.id ?? '').startsWith('ul-'))) ? [] : grupoDosUltimosPontos(lerRespostas().contrato ?? {}).itens;
  const semPrazo = lerRespostas().contrato?.['va-prazo-unidade'] === 'indeterminado' && !grupos.some(g => g.itens.some(x => x.id === 'va-prazo'));
  const itens = [...grupos.flatMap(g => g.itens), ...doUltimos, ...(semPrazo ? [{ id: 'va-prazo', rotulo: 'Prazo', valor: 'Sem prazo definido' }] : [])];
  const faltam = grupos.flatMap(g => g.faltam ?? []);
  const aviso = grupos.find(g => g.estado === 'atencao');
  // "Que contrato é este?" (as três perguntas rápidas do começo) vem antes das quatro etapas
  const ordemDoContrato = ['uso', 'tipo-imovel', 'va-prazo', 'va-inicio'];
  const doContrato = ordemDoContrato.map(id => itens.find(x => x.id === id)).filter((x): x is ResumoItem => !!x);
  const contrato: ResumoGrupo = { id: 'v2-contrato', titulo: 'Que contrato é este?', itens: doContrato, faltam: [], maisPerguntas: false, estado: etapaAtual === -1 ? 'atual' : doContrato.length ? 'preenchida' : 'pendente' };
  return [contrato, ...ORDEM_DAS_ETAPAS.map((e, i) => {
    const dela = (id?: string) => paginaDaPergunta(id)?.etapa === e;
    const meus = itens.filter(x => dela(x.id));
    const falta = faltam.filter(x => dela(x.id));
    const estado = etapaAtual === i ? 'atual' as const : aviso && e === 'partes' ? 'atencao' as const : meus.length ? 'preenchida' as const : 'pendente' as const;
    return { id: `v2-${e}`, titulo: NOME_DA_ETAPA[e], itens: meus, faltam: falta, maisPerguntas: falta.length > 0, estado, aviso: e === 'partes' ? aviso?.aviso : undefined };
  })];
}
