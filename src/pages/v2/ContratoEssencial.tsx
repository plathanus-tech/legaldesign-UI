import { useId, useState } from 'react';
import { ArrowRight, ChevronDown, FileText } from 'lucide-react';
import { cx } from '../../utils/cx';
import { ConfirmarTrocaDePlano } from './ConfirmarTrocaDePlano';
import { DIFERENCA_DO_PROFISSIONAL, NOTA_DO_ESSENCIAL } from './planos';
import estilos from './ContratoEssencial.module.css';

export interface ContratoEssencialProps {
  /** Como o que a pessoa respondeu nesta página entra no contrato (frases curtas). */
  paragrafos: string[];
  /** Chave da página (por exemplo, `valores/atraso`), para o que o Profissional faz de diferente nela. */
  pagina?: string;
  /** A pessoa confirmou que quer mudar para o Profissional ali mesmo (depois do modal de confirmação). */
  onMudar: () => void;
}

/**
 * Só no plano Essencial, no fim de cada página: um accordion fechado, "Contrato essencial", com fundo bem claro da cor de informação,
 * que explica como o que foi respondido entra no contrato, que o texto das cláusulas não pode ser editado e traz a ação para mudar
 * para o Profissional sem sair da página nem perder o que já foi preenchido. Nunca mostra o texto das cláusulas.
 */
export function ContratoEssencial({ paragrafos, pagina, onMudar }: ContratoEssencialProps) {
  const diferenca = pagina ? DIFERENCA_DO_PROFISSIONAL[pagina] : undefined;
  const [aberto, setAberto] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const id = useId();
  return (
    <section className={estilos.essencial} aria-label="Contrato essencial">
      <h3 className={estilos.titulo}>
        <button type="button" className={estilos.gatilho} aria-expanded={aberto} aria-controls={id} onClick={() => setAberto(a => !a)}>
          <span className={estilos.cabecalho}>
            <span className={estilos.nome}>
              <FileText size={16} aria-hidden="true" />
              Contrato essencial
            </span>
            <span className={estilos.subtitulo}>Como isso entra no seu contrato</span>
          </span>
          <ChevronDown size={16} className={cx(estilos.seta, aberto && estilos.setaAberta)} aria-hidden="true" />
        </button>
      </h3>
      <div id={id} role="region" aria-label="Contrato essencial" className={cx(estilos.painel, aberto && estilos.painelAberto)}>
        <div className={estilos.painelInterno}>
        <div className={estilos.conteudo}>
          {paragrafos.length > 0 && (
            <ul className={estilos.lista}>
              {paragrafos.map(t => <li key={t}>{t}</li>)}
            </ul>
          )}
          <p className={estilos.nota}>{NOTA_DO_ESSENCIAL}{diferenca ? ` ${diferenca}` : ''}</p>

          <div className={estilos.mudar}>
            <div className={estilos.mudarTexto}>
              <p className={estilos.mudarTitulo}>Precisa personalizar as cláusulas padrão?</p>
              <p className={estilos.mudarAjuda}>Mude para o Profissional. Tudo o que você já preencheu fica guardado.</p>
            </div>
            <button type="button" className={estilos.link} onClick={() => setConfirmando(true)}>
              Mudar para o Profissional <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
        </div>
      </div>
      <ConfirmarTrocaDePlano para="profissional" open={confirmando} onClose={() => setConfirmando(false)} onConfirmar={() => { setConfirmando(false); onMudar(); }} />
    </section>
  );
}
