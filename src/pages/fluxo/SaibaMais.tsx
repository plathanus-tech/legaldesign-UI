import { Info } from 'lucide-react';
import { Divulgacao } from './Divulgacao';
import styles from './SaibaMais.module.css';

export interface SaibaMaisDados {
  /** O assunto (por exemplo, "Matrícula e registro"). O texto clicável fica "Saiba mais sobre matrícula e registro". */
  titulo: string;
  /** Frases curtas que explicam o assunto em linguagem simples. */
  paragrafos: string[];
  /** A lei em que o assunto se apoia. Precisa ser validada com o jurídico. */
  baseLegal?: string;
}

/** "Uso do imóvel" vira "o uso do imóvel"; os demais assuntos só passam para minúscula. */
function assunto(titulo: string) {
  const minusculo = titulo.charAt(0).toLowerCase() + titulo.slice(1);
  return /^uso /.test(minusculo) ? `o ${minusculo}` : minusculo;
}

/**
 * "Saiba mais" de um assunto: um texto clicável, na cor da marca, que revela logo abaixo o que a lei diz e em que ela se apoia.
 * Fechado, não tem caixa, borda, fundo nem sombra. Fica logo abaixo do assunto a que se refere.
 */
export function SaibaMais({ titulo, paragrafos, baseLegal }: SaibaMaisDados) {
  return (
    <div className={styles.saibaMais}>
      <Divulgacao rotulo={`Saiba mais sobre ${assunto(titulo)}`} icone={<Info size={16} aria-hidden="true" />}>
        <div className={styles.conteudo}>
          {paragrafos.map(p => <p key={p} className={styles.texto}>{p}</p>)}
          {baseLegal && <p className={styles.base}>Base legal: {baseLegal}</p>}
        </div>
      </Divulgacao>
    </div>
  );
}
