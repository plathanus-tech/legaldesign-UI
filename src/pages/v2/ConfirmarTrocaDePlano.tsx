import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button, Dialog } from '../../index';
import { nomeDoPlano, type PlanoId } from './planos';
import estilos from './ConfirmarTrocaDePlano.module.css';

/** Os textos de cada troca: do Essencial para o Profissional (ganha a edição das cláusulas) e o contrário (perde as alterações feitas nelas). */
const TEXTOS: Record<PlanoId, { titulo: string; subtitulo: string; itens: string[]; manter: string; confirmar: string }> = {
  profissional: {
    titulo: 'Mudar para o Profissional?',
    subtitulo: 'Com o Profissional, você pode alterar o texto das cláusulas padrão do seu contrato.',
    itens: ['Tudo o que você já preencheu fica guardado.', 'O valor do contrato passa a ser o do plano Profissional.'],
    manter: 'Continuar no Essencial',
    confirmar: 'Mudar e alterar cláusulas',
  },
  essencial: {
    titulo: 'Voltar para o Essencial?',
    subtitulo: 'Ao voltar para o Essencial, você perde as alterações que fez nas cláusulas. Elas voltam ao texto padrão.',
    itens: ['O que você preencheu nas perguntas continua guardado.', 'O valor do contrato passa a ser o do plano Essencial.'],
    manter: 'Continuar no Profissional',
    confirmar: 'Voltar para o Essencial',
  },
};

export interface ConfirmarTrocaDePlanoProps {
  /** O plano para o qual a pessoa quer ir. */
  para: PlanoId;
  open: boolean;
  onClose: () => void;
  onConfirmar: () => void;
}

/**
 * Pede a confirmação antes de trocar de plano no meio do fluxo. A troca para o Profissional explica o que ganha; a volta para o Essencial
 * avisa o que perde (as alterações nas cláusulas padrão). As duas opções têm o mesmo peso visual, para a decisão não ser empurrada.
 */
export function ConfirmarTrocaDePlano({ para, open, onClose, onConfirmar }: ConfirmarTrocaDePlanoProps) {
  const t = TEXTOS[para];
  return (
    <Dialog
      open={open} onClose={onClose} size="sm"
      title={t.titulo}
      subtitle={t.subtitulo}
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>{t.manter}</Button>
          <Button variant={para === 'essencial' ? 'destructive' : 'primary'} onClick={onConfirmar}>{t.confirmar}</Button>
        </>
      }
    >
      <ul className={estilos.itens}>
        {t.itens.map(i => <li key={i}>{i}</li>)}
      </ul>
    </Dialog>
  );
}

export interface LinkTrocaDePlanoProps {
  /** O plano em uso: o link oferece o outro. */
  plano: PlanoId;
  /** A troca foi confirmada. */
  onTrocar: (para: PlanoId) => void;
}

/**
 * Um link discreto ("Mudar para o Profissional" ou "Mudar para o Essencial") que abre a confirmação. Fica abaixo dos cards de estilo.
 */
export function LinkTrocaDePlano({ plano, onTrocar }: LinkTrocaDePlanoProps) {
  const [aberto, setAberto] = useState(false);
  const para: PlanoId = plano === 'essencial' ? 'profissional' : 'essencial';
  return (
    <div className={estilos.linha}>
      <p className={estilos.texto}>
        {plano === 'essencial' ? 'Precisa alterar o texto das cláusulas padrão?' : 'Prefere o contrato com as cláusulas padrão, sem alterações?'}
      </p>
      <button type="button" className={estilos.link} onClick={() => setAberto(true)}>
        Mudar para o {nomeDoPlano(para)} <ArrowRight size={16} aria-hidden="true" />
      </button>
      <ConfirmarTrocaDePlano para={para} open={aberto} onClose={() => setAberto(false)} onConfirmar={() => { setAberto(false); onTrocar(para); }} />
    </div>
  );
}
