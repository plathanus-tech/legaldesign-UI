import { CONTRATO_COMPLETO } from '../PaginasContrato/exemplos';
import type { Contrato, Respostas } from '../fluxo/respostas';
import { RESPOSTAS_COMPLETAS } from '../Revisar/exemplos';

/** Respostas de exemplo da etapa "Últimos pontos" (só na versão 2). */
export const ULTIMOS_EXEMPLO: Contrato = {
  'ul-canais': 'email,whatsapp', 'ul-foro': 'imovel', 'ul-arb': 'nao',
  'ul-t1-nome': 'Ana Paula Ribeiro', 'ul-t1-cpf': '529.982.247-25', 'ul-t1-email': 'ana@exemplo.com',
  'ul-t2-nome': 'Carlos Eduardo Lima', 'ul-t2-cpf': '168.995.350-09', 'ul-t2-email': 'carlos@exemplo.com',
};

/** Um preenchimento completo da versão 2: as respostas da versão 1 mais "Últimos pontos". */
const CONTATO = (n: number) => ({ email: `contato${n}@exemplo.com.br`, celular: `(11) 9876${n}-4321` });
const comContato = <P extends { principal: object; segundo: object }>(p: P, n: number): P => ({ ...p, principal: { ...p.principal, ...CONTATO(n) }, segundo: { ...p.segundo, ...CONTATO(n + 1) } });

export const RESPOSTAS_V2: Respostas = {
  ...RESPOSTAS_COMPLETAS,
  locador: RESPOSTAS_COMPLETAS.locador && comContato(RESPOSTAS_COMPLETAS.locador, 1),
  locatario: RESPOSTAS_COMPLETAS.locatario && comContato(RESPOSTAS_COMPLETAS.locatario, 3),
  contrato: { ...CONTRATO_COMPLETO, ...ULTIMOS_EXEMPLO },
};
