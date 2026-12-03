import { createContext, useContext, type ReactNode } from 'react';
import { ETAPAS_DO_FLUXO, type EtapaDoFluxo } from './etapas';
import type { CabecalhoDaDivisaoProps } from './CabecalhoDaDivisao';
import type { ResumoGrupo } from './ResumoArvore';
import type { SaibaMaisDados } from './SaibaMais';

/**
 * Versão do fluxo em uso. A versão 1 é o fluxo original (as etapas de `etapas.ts`). Na versão 2, as telas continuam as mesmas,
 * mas o progresso mostra outro agrupamento (Partes, Imóvel, Valores envolvidos e Últimos pontos). Quem muda a versão é só o
 * contexto: as telas e as perguntas não sabem em qual versão estão.
 */
export interface VersaoDoFluxo {
  etapas: readonly EtapaDoFluxo[];
  /** Posição fixa no progresso. Sem ela, a etapa vem da própria tela, somada a `deslocamento`. */
  posicao?: { etapa: number; pagina?: number };
  /** Telas depois do preenchimento (revisar, pagar, baixar) mudam de posição quando o preenchimento tem mais etapas. */
  deslocamento?: number;
  /** Agrupa o resumo ao lado do formulário de outro jeito (na versão 2, por etapa). Recebe os grupos da tela e o índice da etapa atual. */
  agruparResumo?: (grupos: ResumoGrupo[], etapaAtual?: number) => ResumoGrupo[];
  /** Conteúdo que as páginas mostram logo antes dos botões de voltar e seguir (por exemplo, o accordion "Contrato essencial" da versão 2). */
  antesDasAcoes?: ReactNode;
  /** Qual etapa o resumo ao lado marca como "você está aqui" (-1 = as perguntas rápidas do começo). Sem isso, vale a etapa do cabeçalho. */
  etapaDoResumo?: number;
  /** Plano Profissional (versão 2): quando cada proprietário cobra a sua parte, pede a porcentagem de cada um. */
  percentuaisDosProprietarios?: boolean;
  /** Pergunta, no cadastro do proprietário (pessoa), se ele é maior ou menor de 18 anos (versão 2). */
  perguntarIdade?: boolean;
  /** Barra de navegação do celular (versão 2): fica fixa embaixo da tela e deixa um respiro no fim do formulário. */
  navegacao?: ReactNode;
  /** Pede o e-mail e o celular (WhatsApp) de quem é proprietário ou de quem está alugando (versão 2). */
  pedirContato?: boolean;
  /** "Saiba mais" dos blocos do formulário da parte desta página (idade, representante, endereço), na versão 2. */
  saibaMaisDaParte?: Record<string, SaibaMaisDados>;
  /** Nome do modelo no cabeçalho, quando muda (por exemplo, com o plano escolhido na versão 2). */
  modelo?: string;
  /** Mostra, abaixo do progresso geral, o cabeçalho de uma divisão do preenchimento (versão 2): pontos, pergunta geral e mini stepper. */
  cabecalho?: CabecalhoDaDivisaoProps;
}

export const VersaoDoFluxoContext = createContext<VersaoDoFluxo | null>(null);
export const useVersaoDoFluxo = (): VersaoDoFluxo | null => useContext(VersaoDoFluxoContext);

/** O que o stepper deve mostrar para a tela que pede a `etapa` e a `pagina` dadas. */
export function usePosicaoNoFluxo(etapa: number, pagina?: number): { etapas: readonly EtapaDoFluxo[]; etapa: number; pagina?: number } {
  const v = useContext(VersaoDoFluxoContext);
  if (!v) return { etapas: ETAPAS_DO_FLUXO, etapa, pagina };
  if (v.posicao) return { etapas: v.etapas, etapa: v.posicao.etapa, pagina: v.posicao.pagina };
  return { etapas: v.etapas, etapa: etapa + (etapa > 0 ? v.deslocamento ?? 0 : 0), pagina };
}
