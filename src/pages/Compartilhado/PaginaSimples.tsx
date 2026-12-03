import type { ReactNode } from 'react';
import { Image } from 'lucide-react';
import { AppHeader } from '../../index';
import styles from './PaginaSimples.module.css';

/**
 * Casca das telas de acesso por link (A, B, C): cabeçalho só com o lugar do logo da marca e o nome do modelo, sem as etapas do preenchimento e sem o
 * botão de sair, porque quem chega por um link ainda não está no fluxo.
 */
export function PaginaSimples({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <AppHeader align="start" logo={
          <span className={styles.marca}>
            {/* lugar do logo da marca (some o quadro quando o logo real entra) */}
            <span className={styles.logo} role="img" aria-label="Espaço para o logo da marca"><Image size={16} aria-hidden="true" />Logo</span>
            <span className={styles.modelo}>Contrato de locação de imóvel</span>
          </span>
        } />
      </div>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
