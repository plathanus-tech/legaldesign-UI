import { useId, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { cx } from '../../utils/cx';
import styles from './Divulgacao.module.css';

export interface DivulgacaoProps {
  /** O texto clicável (na cor da marca). */
  rotulo: string;
  /** Um pequeno ícone antes do texto (opcional). */
  icone?: ReactNode;
  /** O que aparece logo abaixo do texto, ao clicar. */
  children: ReactNode;
  /** Deixa a superfície do conteúdo levemente contrastante. */
  comSuperficie?: boolean;
}

/**
 * Texto clicável que revela informação logo abaixo, sem modal e sem sair da tela. Fechado, é só o texto na cor da marca (sem caixa,
 * borda, fundo ou sombra); aberto, mostra o conteúdo e pode ser recolhido com o mesmo clique. Começa fechado.
 */
export function Divulgacao({ rotulo, icone, children, comSuperficie }: DivulgacaoProps) {
  const [aberto, setAberto] = useState(false);
  const id = useId();
  return (
    <div className={styles.raiz}>
      <button type="button" className={styles.gatilho} aria-expanded={aberto} aria-controls={id} onClick={() => setAberto(a => !a)}>
        {icone}
        <span className={styles.rotulo}>{rotulo}</span>
        <ChevronDown size={16} className={cx(styles.seta, aberto && styles.setaAberta)} aria-hidden="true" />
      </button>
      <div id={id} role="region" aria-label={rotulo} className={cx(styles.painel, aberto && styles.painelAberto)}>
        <div className={styles.painelInterno}>
          <div className={cx(styles.conteudo, comSuperficie && styles.superficie)}>{children}</div>
        </div>
      </div>
    </div>
  );
}
