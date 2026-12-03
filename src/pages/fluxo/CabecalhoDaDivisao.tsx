import { cx } from '../../utils/cx';
import { useVersaoDoFluxo } from './versao';
import styles from './CabecalhoDaDivisao.module.css';

export interface CabecalhoDaDivisaoProps {
  /** Nome da divisão (aparece em letras maiúsculas, ao lado dos pontos). */
  nome: string;
  /** A pergunta geral que abrange todas as páginas da divisão. É o título da tela. */
  pergunta: string;
  /** Quantas divisões o preenchimento tem e em qual a pessoa está (a partir de 0). */
  divisoes: number;
  indice: number;
  /** As páginas da divisão, na ordem, e a atual (a partir de 0). */
  subetapas: string[];
  atual: number;
  /** Quais páginas já estão preenchidas, na mesma ordem. Dá para pular de uma página para outra, então a ordem não diz o que foi feito. Sem isso, vale a posição: as anteriores à atual contam como feitas. */
  preenchidas?: boolean[];
}

type Estado = 'feita' | 'atual' | 'futura';
const estadoDe = (i: number, atual: number, preenchidas?: boolean[]): Estado => (i === atual ? 'atual' : (preenchidas ? preenchidas[i] : i < atual) ? 'feita' : 'futura');
const TEXTO_DO_ESTADO: Record<Estado, string> = { feita: 'preenchida', atual: 'atual', futura: 'ainda não preenchida' };

/**
 * Cabeçalho de uma divisão do preenchimento (versão 2): uma fileira de pontos (uma por divisão), o nome da divisão, a pergunta
 * geral que abrange tudo o que vem nela e o mini stepper das páginas da divisão ("Etapa 1", "Etapa 2"…), com a atual em destaque.
 * Só texto e cor, como o resto do fluxo. É só um indicador: não leva a lugar nenhum.
 */
export function CabecalhoDaDivisao({ nome, pergunta, divisoes, indice, subetapas, atual, preenchidas }: CabecalhoDaDivisaoProps) {
  // com a barra de navegação do celular (que já mostra as páginas da divisão), a contagem e a lista de etapas só aparecem em telas maiores
  const comBarra = !!useVersaoDoFluxo()?.navegacao;
  return (
    <section className={cx(styles.cabecalho, comBarra && styles.comBarra)} aria-label={`Divisão ${indice + 1} de ${divisoes}: ${nome}`}>
      <p className={styles.divisao}>
        {/* divisão de uma página só: sem os pontos, só o nome */}
        {subetapas.length > 0 && (
          <span className={styles.pontos} aria-hidden="true">
            {Array.from({ length: divisoes }, (_, i) => <span key={i} className={cx(styles.ponto, i <= indice && styles.pontoCheio)} />)}
          </span>
        )}
        <span className={styles.nome}>{nome}</span>
      </p>

      {/* a pergunta geral é o título da tela; o título de cada página fica abaixo dela, menor */}
      <p className={styles.pergunta} role="heading" aria-level={1}>{pergunta}</p>

      {/* divisão de uma página só: sem a contagem e sem as etapas */}
      {subetapas.length > 0 && <p className={styles.contagem}>Etapa {atual + 1} de {subetapas.length}</p>}
      {subetapas.length > 0 && <ol className={styles.subetapas} aria-label={`Etapas de ${nome}`}>
        {subetapas.map((s, i) => {
          const estado = estadoDe(i, atual, preenchidas);
          // a linha até a próxima etapa é cheia quando esta já está preenchida (a atual também, se estiver) e tracejada quando ainda falta
          const linhaCheia = estado === 'feita' || (i === atual && !!preenchidas?.[i]);
          return (
            <li key={s} className={cx(styles.subetapa, styles[estado], linhaCheia && styles.linhaCheia)} aria-current={estado === 'atual' ? 'step' : undefined}>
              <span className={styles.marca} aria-hidden="true" />
              <span className={styles.subetapaTexto}>
                <span className={styles.subetapaNumero}>Etapa {i + 1}</span>
                <span className={styles.subetapaNome}>{s}<span className={styles.somenteLeitura}> ({TEXTO_DO_ESTADO[estado]})</span></span>
              </span>
            </li>
          );
        })}
      </ol>}
    </section>
  );
}
