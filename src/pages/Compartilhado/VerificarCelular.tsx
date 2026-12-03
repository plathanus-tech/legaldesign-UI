import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from 'react';
import { Button, Card, FormField, fieldControlClass } from '../../index';
import { CELULAR_DE_EXEMPLO, celularMascarado, lerCelularDoLink } from '../fluxo/celularDoLink';
import { AvisoFlutuante, type AvisoFlutuanteDados } from '../fluxo/AvisoFlutuante';
import { PaginaSimples } from './PaginaSimples';
import styles from './VerificarCelular.module.css';

export interface VerificarCelularProps {
  /** O número que recebeu o código (o informado ao copiar o link). Aparece mascarado. Sem isso, usa o da sessão do protótipo. */
  celular?: string;
  /** O código confere: leva ao resumo para editar. */
  onVerificado?: () => void;
  /** Quantos segundos faltam para poder pedir outro código. Com 0, o botão já está liberado. */
  segundosParaReenviar?: number;
  /** Só para as stories: abre já com o erro de código incorreto. */
  erroInicial?: boolean;
}

/** Para a demonstração: este código é recusado; qualquer outro de 6 dígitos é aceito. */
export const CODIGO_RECUSADO = '000000';
const TAMANHO = 6;
const VALIDADE_EM_SEGUNDOS = 300;
const REENVIO_EM_SEGUNDOS = 30;

const mmss = (total: number) => {
  const s = Math.max(total, 0);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};
const vazio = () => Array<string>(TAMANHO).fill('');

/**
 * Tela B.1: quem abre o link para voltar e editar precisa provar que é a mesma pessoa. O código de 6 dígitos chega por WhatsApp no
 * número que ela informou ao copiar o link; só depois a tela de retomar o resumo (B) é liberada. Quem só recebe o link de conferência (A)
 * não passa por aqui. Estrutura e textos seguem a tela "Código de verificação" da Maglev: card no meio, título, aviso com o número
 * mascarado, um quadro por dígito, validade do código, reenvio e o botão Continuar (não há "voltar": a pessoa chegou por um link).
 *
 * NOTA PARA DESENVOLVIMENTO: o código vale 5 minutos, só pode ser usado uma vez, o reenvio espera 30 segundos e as tentativas devem ter
 * limite. O aviso é o mesmo exista ou não cadastro, e o número aparece mascarado. WhatsApp pode ser trocado por SMS. Prazos e limites
 * precisam ser validados.
 */
export function VerificarCelular({ celular, onVerificado, segundosParaReenviar = REENVIO_EM_SEGUNDOS, erroInicial = false }: VerificarCelularProps) {
  const numero = celularMascarado(celular ?? lerCelularDoLink() ?? CELULAR_DE_EXEMPLO);
  const [digitos, setDigitos] = useState<string[]>(erroInicial ? Array<string>(TAMANHO).fill('9') : vazio());
  const [erro, setErro] = useState(erroInicial ? 'Código incorreto. Verifique e tente novamente.' : '');
  const [validade, setValidade] = useState(VALIDADE_EM_SEGUNDOS);
  const [espera, setEspera] = useState(segundosParaReenviar);
  const [aviso, setAviso] = useState<AvisoFlutuanteDados | null>(null);
  const campos = useRef<Array<HTMLInputElement | null>>([]);
  const codigo = digitos.join('');
  const completo = codigo.length === TAMANHO;
  const expirou = validade === 0;

  useEffect(() => {
    const id = window.setInterval(() => {
      setValidade(s => Math.max(s - 1, 0));
      setEspera(s => Math.max(s - 1, 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => { if (!erroInicial) campos.current[0]?.focus(); }, [erroInicial]);

  const focar = (i: number) => campos.current[Math.min(Math.max(i, 0), TAMANHO - 1)]?.focus();
  const editar = (novos: string[] | ((d: string[]) => string[])) => { setDigitos(novos); setErro(''); };

  const digitar = (i: number, bruto: string) => {
    const v = bruto.replace(/\D/g, '').slice(-1);
    editar(d => d.map((x, idx) => (idx === i ? v : x)));
    if (v) focar(i + 1);
  };
  const teclar = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (/^\d$/.test(e.key) && digitos[i] === e.key) { e.preventDefault(); focar(i + 1); return; }
    if (e.key === 'Backspace' && !digitos[i] && i > 0) { editar(d => d.map((x, idx) => (idx === i - 1 ? '' : x))); focar(i - 1); }
    if (e.key === 'ArrowLeft') focar(i - 1);
    if (e.key === 'ArrowRight') focar(i + 1);
  };
  const colar = (e: ClipboardEvent<HTMLInputElement>) => {
    const colado = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, TAMANHO);
    if (!colado) return;
    e.preventDefault();
    editar(Array.from({ length: TAMANHO }, (_, i) => colado[i] ?? ''));
    focar(colado.length);
  };

  const reenviar = () => {
    setDigitos(vazio());
    setErro('');
    setValidade(VALIDADE_EM_SEGUNDOS);
    setEspera(REENVIO_EM_SEGUNDOS);
    setAviso({ id: Date.now(), title: 'Código reenviado', message: `Enviamos um novo código por WhatsApp para ${numero}.` });
    window.setTimeout(() => focar(0), 0);
  };
  const verificar = (e?: FormEvent) => {
    e?.preventDefault();
    if (expirou) { reenviar(); return; }
    if (!completo) return;
    if (codigo === CODIGO_RECUSADO) { setErro('Código incorreto. Verifique e tente novamente.'); focar(0); return; }
    setErro('');
    onVerificado?.();
  };

  return (
    <PaginaSimples>
      <div className={styles.pagina}>
        <Card title="Código de verificação" subtitle={`Se o celular estiver cadastrado, o código será enviado por WhatsApp para ${numero}`} padding="lg" headingLevel={2}>
          <form className={styles.form} onSubmit={verificar} noValidate>
            <div className={styles.codigo}>
              <FormField id="codigo-otp" error={erro || undefined}>
                {({ id, ...aria }) => (
                  <div className={styles.quadros} role="group" aria-label={`Código de verificação de ${TAMANHO} dígitos`}>
                    {digitos.map((d, i) => (
                      <input
                        key={i}
                        ref={el => { campos.current[i] = el; }}
                        id={i === 0 ? id : undefined}
                        className={`${fieldControlClass} ${styles.digito}`}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={1}
                        autoComplete={i === 0 ? 'one-time-code' : 'off'}
                        aria-label={`Dígito ${i + 1} de ${TAMANHO}`}
                        value={d}
                        disabled={expirou}
                        onChange={e => digitar(i, e.target.value)}
                        onKeyDown={e => teclar(i, e)}
                        onPaste={colar}
                        onFocus={e => e.target.select()}
                        {...aria}
                      />
                    ))}
                  </div>
                )}
              </FormField>

              <div className={styles.apoio}>
                <p className={styles.texto} role="timer">
                  {expirou ? 'O código expirou' : <>O código expira em <strong>{mmss(validade)}</strong></>}
                </p>
                {espera > 0 && <p className={styles.texto}>Reenvio disponível após {REENVIO_EM_SEGUNDOS} segundos</p>}
                {espera === 0 && <Button variant="ghost" size="sm" onClick={reenviar}>Não recebeu o código? Reenviar código</Button>}
              </div>
            </div>

            <div className={styles.acoes}>
              <Button type="submit" disabled={!expirou && !completo}>{expirou ? 'Enviar novo código' : 'Continuar'}</Button>
            </div>
          </form>
        </Card>
      </div>
      <AvisoFlutuante aviso={aviso} />
    </PaginaSimples>
  );
}
