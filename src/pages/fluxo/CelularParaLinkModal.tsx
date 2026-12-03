import { useEffect, useState, type FormEvent } from 'react';
import { Copy } from 'lucide-react';
import { Button, Dialog, Input } from '../../index';
import { lerCelularDoLink, salvarCelularDoLink } from './celularDoLink';
import { formatarTelefone, telefoneValido } from './contato';
import { lerRespostas } from './respostas';
import styles from './CelularParaLinkModal.module.css';

export interface CelularParaLinkModalProps {
  open: boolean;
  /** Fecha sem copiar o link. */
  onClose: () => void;
  /** O celular foi confirmado: o link já foi copiado. */
  onConfirmar: (celular: string) => void;
}

/**
 * Aparece ao apertar "Copiar link para editar" (no resumo ao lado do formulário, no painel do celular e na revisão final): o link permite
 * editar o contrato, então, para abri-lo de novo, a pessoa vai confirmar o número dela com um código. Por isso o número é pedido antes
 * de copiar. Começa já preenchido com o número que ela informou antes (o do proprietário, ou o último usado aqui), e pode trocar.
 *
 * NOTA PARA DESENVOLVIMENTO: o número só serve para enviar o código ao abrir o link (WhatsApp ou SMS) e deve ser apagado junto com o
 * resumo. A finalidade e o prazo de guarda precisam ser validados com o jurídico/DPO.
 */
export function CelularParaLinkModal({ open, onClose, onConfirmar }: CelularParaLinkModalProps) {
  const [celular, setCelular] = useState('');
  const [tentou, setTentou] = useState(false);

  // a cada abertura: começa com o número já informado e sem erro
  useEffect(() => {
    if (!open) return;
    setCelular(lerCelularDoLink() ?? lerRespostas().locador?.principal.celular ?? '');
    setTentou(false);
  }, [open]);

  const erro = tentou && !telefoneValido(celular) ? 'Informe o celular com DDD.' : undefined;
  const confirmar = (e?: FormEvent) => {
    e?.preventDefault();
    setTentou(true);
    if (!telefoneValido(celular)) return;
    salvarCelularDoLink(celular);
    onConfirmar(celular);
  };

  return (
    <Dialog
      open={open} onClose={onClose} size="sm"
      title="Qual é o seu celular?"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button iconLeft={<Copy size={20} />} onClick={() => confirmar()}>Copiar link</Button>
        </>
      }
    >
      <form className={styles.corpo} onSubmit={confirmar} noValidate>
        {/* o texto fica abaixo da linha do cabeçalho do modal, junto do campo */}
        <p className={styles.texto}>
          Para acessar e editar seu contrato, você precisará confirmar sua identidade sempre que abrir o link. Enviaremos um código de 6 dígitos por WhatsApp para este número.
        </p>
        <Input
          label="Celular (WhatsApp)"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="(00) 00000-0000"
          value={celular}
          onChange={e => setCelular(formatarTelefone(e.target.value))}
          error={erro}
        />
      </form>
    </Dialog>
  );
}
