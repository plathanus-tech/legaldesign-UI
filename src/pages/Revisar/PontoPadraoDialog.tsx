import { useState, type ReactNode } from 'react';
import { PenLine, ShieldCheck } from 'lucide-react';
import { Button, Dialog, Feedback, Textarea } from '../../index';
import { iconeDaOpcao } from '../fluxo/iconeDaOpcao';
import { GrupoOpcoes, OpcaoCard } from '../fluxo/OpcaoCard';
import { chaveDoTexto, MAX_PERSONALIZADO, opcoesDoPonto, OUTRO, pontoPersonalizado, type PontoPadrao } from '../fluxo/perguntas';
import { salvarRespostas, type Contrato } from '../fluxo/respostas';
import styles from './ResumoContrato.module.css';

/**
 * A janela "Personalizar" de um ponto de cláusulas padrão: escolher o padrão, uma das alternativas ou escrever do próprio jeito.
 * Usada na revisão final e no resumo de cada etapa da versão 2. Guarda a escolha junto das demais respostas e nunca mostra o
 * texto das cláusulas. Devolve `abrir(ponto)` e a `janela` para colocar na tela.
 */
export function usePersonalizarPonto(contrato: Contrato, aoMudar: (novo: Contrato) => void): { abrir: (ponto: PontoPadrao) => void; janela: ReactNode } {
  const [editando, setEditando] = useState<PontoPadrao | null>(null);
  const [escolha, setEscolha] = useState('padrao');
  const [texto, setTexto] = useState('');
  const abrir = (ponto: PontoPadrao) => {
    setEditando(ponto);
    setEscolha(pontoPersonalizado(ponto, contrato) ? (contrato[ponto.id] ?? 'padrao') : 'padrao');
    setTexto(contrato[chaveDoTexto(ponto.id)] ?? '');
  };
  // "Padrão" apaga a escolha; uma alternativa guarda o código dela; "Outro" guarda o texto digitado
  const guardar = () => {
    if (!editando) return;
    const novo = { ...contrato };
    delete novo[editando.id];
    delete novo[chaveDoTexto(editando.id)];
    if (escolha === OUTRO) { novo[editando.id] = OUTRO; novo[chaveDoTexto(editando.id)] = texto.trim(); }
    else if (escolha !== 'padrao') novo[editando.id] = escolha;
    aoMudar(novo);
    salvarRespostas({ contrato: novo });
    setEditando(null);
  };

  const janela = (
    <Dialog
      open={editando !== null}
      onClose={() => setEditando(null)}
      title={editando ? editando.titulo : ''}
      subtitle="Escolha como este ponto deve ficar no contrato."
      size="lg"
      actions={
        <>
          <Button variant="secondary" onClick={() => setEditando(null)}>Cancelar</Button>
          <Button disabled={escolha === OUTRO && texto.trim() === ''} onClick={guardar}>Salvar</Button>
        </>
      }
    >
      {editando && (
        <div className={styles.opcoesPonto}>
          <GrupoOpcoes legenda="Como deve ficar?" colunas={2}>
            <OpcaoCard name="ponto" value="padrao" checked={escolha === 'padrao'} onChange={setEscolha} icone={<ShieldCheck />} titulo="Cláusula padrão" descricao={editando.padrao} />
            {opcoesDoPonto(editando, contrato).map(o => (
              <OpcaoCard key={o.valor} name="ponto" value={o.valor} checked={escolha === o.valor} onChange={setEscolha} icone={iconeDaOpcao(o.titulo)} titulo={o.titulo} descricao={o.frase} />
            ))}
            <OpcaoCard name="ponto" value={OUTRO} checked={escolha === OUTRO} onChange={setEscolha} icone={<PenLine />} titulo="Outro" descricao="Escrever do meu jeito, só se nenhuma opção servir" />
          </GrupoOpcoes>
          {escolha === OUTRO && (
            <>
              <Feedback type="warning" title="Este texto entra no contrato como você escrever" message="O sistema não corrige nem reescreve o que você digitar. Confira a redação e use frases claras." />
              <Textarea
                label="Escreva como deve ficar"
                value={texto}
                maxLength={MAX_PERSONALIZADO}
                rows={5}
                helperText={`${texto.length} de ${MAX_PERSONALIZADO} caracteres. O limite evita mudar demais o modelo do contrato`}
                onChange={e => setTexto(e.target.value)}
              />
            </>
          )}
        </div>
      )}
    </Dialog>
  );
  return { abrir, janela };
}
