import { Button } from '../../index';
import { Divulgacao } from '../fluxo/Divulgacao';
import { DIFERENCA_DO_PROFISSIONAL, NOTA_DO_ESSENCIAL } from './planos';
import estilos from './ContratoEssencial.module.css';

export interface ContratoEssencialProps {
  /** Como o que a pessoa respondeu nesta página entra no contrato (frases curtas). */
  paragrafos: string[];
  /** Chave da página (por exemplo, `valores/atraso`), para o que o Profissional faz de diferente nela. */
  pagina?: string;
  /** A pessoa quer mudar para o Profissional ali mesmo. */
  onMudar: () => void;
}

/**
 * Só no plano Essencial, no fim de cada página: o título discreto "Contrato essencial", com a modalidade atual, e um texto clicável
 * ("Entenda como funciona o contrato") que revela logo abaixo como o que foi respondido entra no contrato, que o texto das cláusulas
 * não pode ser editado e o botão para mudar para o Profissional sem sair da página nem perder o que já foi preenchido. Fechado, não tem
 * caixa, borda nem fundo. Nunca mostra o texto das cláusulas.
 */
export function ContratoEssencial({ paragrafos, pagina, onMudar }: ContratoEssencialProps) {
  const diferenca = pagina ? DIFERENCA_DO_PROFISSIONAL[pagina] : undefined;
  return (
    <section className={estilos.essencial} aria-label="Contrato essencial">
      <h3 className={estilos.titulo}>Contrato essencial</h3>
      <Divulgacao rotulo="Entenda como funciona o contrato" comSuperficie>
        <div className={estilos.conteudo}>
          <p className={estilos.subtitulo}>Como isso entra no seu contrato</p>
          {paragrafos.length > 0 && (
            <ul className={estilos.lista}>
              {paragrafos.map(t => <li key={t}>{t}</li>)}
            </ul>
          )}
          <p className={estilos.nota}>{NOTA_DO_ESSENCIAL}{diferenca ? ` ${diferenca}` : ''}</p>

          <div className={estilos.mudar}>
            <div className={estilos.mudarTexto}>
              <p className={estilos.mudarTitulo}>Quer personalizar as cláusulas padrão?</p>
              <p className={estilos.mudarAjuda}>Mude para o Profissional. Você continua daqui e tudo o que já preencheu fica guardado</p>
            </div>
            <Button variant="secondary" onClick={onMudar}>Mudar para o Profissional</Button>
          </div>
        </div>
      </Divulgacao>
    </section>
  );
}
