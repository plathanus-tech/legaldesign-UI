import { irPara } from '../../prototype/navegar';
import { pedirEdicaoDoResumo, pedirFoco } from '../fluxo/foco';
import { lerRespostas, type Imovel } from '../fluxo/respostas';
import { EM_CONDOMINIO } from '../fluxo/perguntas';
import { ORDEM_DAS_ETAPAS, paginaDaPergunta, type EtapaV2 } from './estrutura';

/**
 * Navegação entre as telas da versão 2 (só para o Storybook; no produto real isso é o roteador). Cada tela tem uma chave:
 * `etapa/pagina` (por exemplo, `valores/garantias`) ou o nome de uma tela fora do preenchimento. As telas depois da revisão
 * (estilo, pagamento, PDF) são as mesmas da versão 1, só com o progresso da versão 2.
 */
export const TELAS_V2 = {
  inicio: 'telas-v2-0-apresentação--padrao',
  'partes/locador': 'telas-v2-1-partes--locador',
  'partes/locatario': 'telas-v2-1-partes--locatario',
  'partes/imobiliaria': 'telas-v2-1-partes--imobiliaria',
  'partes/resumo': 'telas-v2-1-partes--resumo-de-partes',
  'antes/perguntas': 'telas-v2-0-antes-de-começar--padrao',
  'imovel/sobre': 'telas-v2-2-imóvel--sobre-o-imovel',
  'imovel/usando': 'telas-v2-2-imóvel--usando-o-imovel',
  'imovel/saindo': 'telas-v2-2-imóvel--saindo-do-imovel',
  'imovel/resumo': 'telas-v2-2-imóvel--resumo-do-imovel',
  'valores/aluguel': 'telas-v2-3-valores-envolvidos--aluguel',
  'valores/condominio': 'telas-v2-3-valores-envolvidos--condominio',
  'valores/correcao': 'telas-v2-3-valores-envolvidos--atraso-e-correcao',
  'valores/garantias': 'telas-v2-3-valores-envolvidos--garantias',
  'valores/atraso': 'telas-v2-3-valores-envolvidos--atraso-e-multas',
  'valores/resumo': 'telas-v2-3-valores-envolvidos--resumo-de-valores',
  'ultimos/pontos': 'telas-v2-4-últimos-pontos--ultimos-pontos',
  'ultimos/resumo': 'telas-v2-4-últimos-pontos--resumo-dos-ultimos-pontos',
  revisar: 'telas-v2-5-revisar-pagar-e-baixar--resumo-do-contrato-v-2',
  /** O mesmo resumo, já no Profissional (só para o protótipo: no produto é a mesma tela com o plano escolhido). */
  revisarProfissional: 'telas-v2-5-revisar-pagar-e-baixar--resumo-do-contrato-v-2-profissional',
  estilo: 'telas-v2-5-revisar-pagar-e-baixar--estilo-logo-e-aceites',
  pagamento: 'telas-v2-5-revisar-pagar-e-baixar--pagamento-v-2',
  sucesso: 'telas-v2-5-revisar-pagar-e-baixar--sucesso-e-download-v-2',
  sucessoEnviado: 'telas-v2-5-revisar-pagar-e-baixar--pdf-enviado',
  enviarPdf: 'telas-v2-5-revisar-pagar-e-baixar--enviar-por-email-ou-whatsapp',
} as const;

export type ChaveDaTela = keyof typeof TELAS_V2;

const PAGINAS_DA_ETAPA: Record<EtapaV2, string[]> = {
  partes: ['locador', 'locatario', 'imobiliaria', 'resumo'],
  imovel: ['sobre', 'usando', 'saindo', 'resumo'],
  valores: ['aluguel', 'condominio', 'correcao', 'garantias', 'atraso', 'resumo'],
  ultimos: ['pontos', 'resumo'],
};

/** A ordem das telas do fluxo. O condomínio só entra para imóvel em condomínio (a regra da versão 1, sem mudança). */
function sequencia(imovel?: Imovel | null): ChaveDaTela[] {
  const condominio = EM_CONDOMINIO({}, { imovel: imovel ?? undefined });
  return [
    'inicio',
    'antes/perguntas',
    ...ORDEM_DAS_ETAPAS.flatMap(e => PAGINAS_DA_ETAPA[e].filter(p => p !== 'condominio' || condominio).map(p => `${e}/${p}` as ChaveDaTela)),
    'revisar', 'estilo', 'pagamento', 'sucesso',
  ];
}

export const irParaTela = (chave: ChaveDaTela): void => irPara(TELAS_V2[chave]);
export const proximaTela = (chave: ChaveDaTela): void => { const s = sequencia(lerRespostas().imovel); irParaTela(s[Math.min(s.length - 1, s.indexOf(chave) + 1)]); };
export const telaAnterior = (chave: ChaveDaTela): void => { const s = sequencia(lerRespostas().imovel); irParaTela(s[Math.max(0, s.indexOf(chave) - 1)]); };
/** Sair do preenchimento volta à apresentação. */
export const sairDoFluxoV2 = (): void => irParaTela('inicio');

// ───────── editar a partir de um resumo ─────────

const ORIGEM = 'legal-design.v2.origem';
const guardarOrigem = (chave: string) => { try { sessionStorage.setItem(ORIGEM, chave); } catch { /* sem sessão: volta ao resumo padrão */ } };
const lerOrigem = (): string | null => { try { return sessionStorage.getItem(ORIGEM); } catch { return null; } };

const chaveDoItem = (item?: string): ChaveDaTela => {
  const pg = paginaDaPergunta(item);
  return (pg ? `${pg.etapa}/${pg.subpagina}` : 'partes/locador') as ChaveDaTela;
};

/** O índice ao lado do formulário: leva à página do item clicado e ao campo dele. */
export function irParaSecaoV2(grupo: string, item?: string): void {
  if (!item) { irParaTela(chaveDoGrupo(grupo)); return; }
  pedirFoco(item);
  irParaTela(chaveDoItem(item));
}

/** O título de uma etapa ou página no índice leva à primeira tela dela, mesmo sem nada preenchido (assim dá para preencher fora de ordem). */
function chaveDoGrupo(grupo: string): ChaveDaTela {
  const id = grupo.replace(/^v2-/, '');
  if (id === 'contrato') return 'antes/perguntas';
  if ((ORDEM_DAS_ETAPAS as string[]).includes(id)) return `${id}/${PAGINAS_DA_ETAPA[id as EtapaV2][0]}` as ChaveDaTela;
  const etapa = ORDEM_DAS_ETAPAS.find(e => PAGINAS_DA_ETAPA[e].includes(id));
  return (etapa ? `${etapa}/${id}` : 'partes/locador') as ChaveDaTela;
}

/** O "Editar" de um resumo (da etapa ou final): leva à página do item e lembra de onde veio, para o "Salvar e voltar ao resumo". */
export function editarDoResumoV2(origem: ChaveDaTela, _grupo: string, item?: string): void {
  guardarOrigem(origem);
  pedirEdicaoDoResumo(item);
  pedirFoco(item);
  irParaTela(chaveDoItem(item));
}

/** "Salvar e voltar ao resumo": volta ao resumo de onde a pessoa veio (ou ao `padrao`). */
export function voltarAoResumoV2(padrao: ChaveDaTela): void {
  const origem = (lerOrigem() ?? padrao) as ChaveDaTela;
  try { sessionStorage.removeItem(ORIGEM); } catch { /* nada a limpar */ }
  irParaTela(origem in TELAS_V2 ? origem : padrao);
}
