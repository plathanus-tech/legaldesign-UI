import { soDigitosContato } from './contato';

/**
 * O celular que a pessoa informa ao copiar o link para editar. Quando ela abrir o link, vai receber um código neste número
 * (tela de verificação). Aqui fica só na sessão do protótipo; no produto, é guardado junto do resumo e apagado com ele.
 */
const CHAVE = 'legal-design.celular-do-link';

/** Número usado nas stories quando ninguém informou um. */
export const CELULAR_DE_EXEMPLO = '(11) 98765-4321';

export function salvarCelularDoLink(celular: string): void {
  try { sessionStorage.setItem(CHAVE, celular); } catch { /* sem sessão: o número não é lembrado */ }
}
export function lerCelularDoLink(): string | null {
  try { return sessionStorage.getItem(CHAVE); } catch { return null; }
}

/** "(11) 98765-4321" → "(11) •••••-4321": só o DDD e os quatro últimos dígitos aparecem. */
export function celularMascarado(celular: string): string {
  const d = soDigitosContato(celular);
  if (d.length < 10) return '';
  return `(${d.slice(0, 2)}) ${'•'.repeat(d.length - 6)}-${d.slice(-4)}`;
}
