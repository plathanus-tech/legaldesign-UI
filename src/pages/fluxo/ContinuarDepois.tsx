import { useState } from 'react';
import { Copy } from 'lucide-react';
import { Button } from '../../index';
import { AvisoFlutuante, type AvisoFlutuanteDados } from './AvisoFlutuante';
import { CelularParaLinkModal } from './CelularParaLinkModal';
import { LINK_EXEMPLO } from './contato';
import { dataFinal, diasTexto, PRAZO_DO_LINK_DE_CONTINUAR } from './dias';
import styles from './ContinuarDepois.module.css';

/**
 * No resumo ao lado do formulário (e no painel do celular): copia o link para voltar ao preenchimento de onde parou.
 * O link vale por poucos dias (`PRAZO_DO_LINK_DE_CONTINUAR`), com a data final calculada na hora.
 *
 * NOTA PARA DESENVOLVIMENTO: o link de edição é impossível de adivinhar e permite editar tudo; expira no prazo indicado e,
 * se o resumo final for compartilhado depois, o prazo passa a ser o dele.
 */
export function ContinuarDepois({ dias = PRAZO_DO_LINK_DE_CONTINUAR }: { dias?: number }) {
  const [aviso, setAviso] = useState<AvisoFlutuanteDados | null>(null);
  const [pedindoCelular, setPedindoCelular] = useState(false);
  // o link permite editar: antes de copiar, a pessoa informa o celular em que vai confirmar o código ao abrir o link
  const copiar = async () => {
    try { await navigator.clipboard.writeText(LINK_EXEMPLO); } catch { /* sem permissão: a pessoa pode copiar o link à mão */ }
    setPedindoCelular(false);
    setAviso({ id: Date.now(), title: 'Link copiado', message: `Ele vale até ${dataFinal(dias)}. Para editar, você vai confirmar o seu celular.` });
  };
  return (
    <div className={styles.bloco}>
      <h3 className={styles.titulo}>Continuar depois</h3>
      <p className={styles.texto}>Salve este link para continuar editando seu contrato. Ele fica disponível por {diasTexto(dias)}, até {dataFinal(dias)}. Não compartilhe.</p>
      <Button variant="secondary" size="sm" iconLeft={<Copy size={16} />} onClick={() => setPedindoCelular(true)}>Copiar link para editar</Button>
      <CelularParaLinkModal open={pedindoCelular} onClose={() => setPedindoCelular(false)} onConfirmar={copiar} />
      <AvisoFlutuante aviso={aviso} />
    </div>
  );
}
