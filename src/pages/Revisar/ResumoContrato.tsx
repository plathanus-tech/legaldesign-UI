import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Share2 } from 'lucide-react';
import { Button, Feedback } from '../../index';
import { limparEdicaoDoResumo, lerEdicaoDoResumo } from '../fluxo/foco';
import { AvisoFlutuante, type AvisoFlutuanteDados } from '../fluxo/AvisoFlutuante';
import { FluxoShell } from '../fluxo/FluxoShell';
import { useVersaoDoFluxo } from '../fluxo/versao';
import { dataFinal, diasTexto } from '../fluxo/dias';
import { construirResumo, pendenciasDoContrato, type ContextoResumo } from '../fluxo/resumo';
import { lerRespostas, limparRespostas, salvarRespostas, type Contrato, type Respostas } from '../fluxo/respostas';
import type { ResumoGrupo } from '../fluxo/ResumoArvore';
import { CompartilharModal } from './CompartilharModal';
import { usePersonalizarPonto } from './PontoPadraoDialog';
import { PainelContrato } from './PainelContrato';
import styles from './ResumoContrato.module.css';

export interface ResumoContratoProps {
  /** Respostas para mostrar (para as stories). Sem isso, usa o que a pessoa preencheu na sessão do protótipo. */
  respostas?: Respostas;
  onSair?: () => void;
  /** Volta à última página do preenchimento. */
  onVoltar?: () => void;
  /** Leva à pergunta para corrigir (ou preencher). */
  onIrParaSecao?: (grupoId: string, itemId?: string) => void;
  /** Só para as stories: abre já com o modal de compartilhar o resumo aberto. */
  compartilharAberto?: boolean;
  /** Só para as stories: simula a volta de uma edição ("Salvar e voltar ao resumo"), com o item que foi editado. */
  editadoAgora?: string;
  /** Segue para escolher o estilo do contrato. Com algo faltando, não avança: leva ao primeiro item para completar. */
  onSeguinte?: () => void;
  /** Só quando a pessoa chega pelo link para voltar e editar: quantos dias o resumo ainda fica guardado. Com 2 dias ou menos, vira um aviso (warning); 0 é o último dia. */
  diasRestantes?: number;
  /** Outro jeito de agrupar o que vai no contrato (a versão 2 do fluxo agrupa por Partes, Imóvel, Valores e Últimos pontos). Sem isso, usa o agrupamento da versão 1. */
  agrupar?: (ctx: ContextoResumo) => ResumoGrupo[];
  /** Permite personalizar os pontos de cláusulas padrão. Padrão: sim. Sem isso (plano Essencial da versão 2), elas só aparecem para conferir. */
  personalizar?: boolean;
}

/**
 * Tela 2.1: revisão do contrato. Mostra, em frases simples, o que vai no contrato: o que a pessoa respondeu e também o
 * que vem como cláusulas padrão nos assuntos que não foram perguntados, para ela decidir se serve. Nunca mostra o texto
 * das cláusulas. Cada frase de resposta tem o ícone de editar (leva direto à pergunta, com dica "Editar" no desktop); cada ponto de cláusulas padrão tem
 * o ícone de personalizar (dica "Personalizar"). O resumo pode ser compartilhado para outra pessoa conferir. Esta tela só é alcançada com os obrigatórios preenchidos; se algo faltar mesmo assim (por exemplo, por um link
 * antigo), aparece em destaque, com atalho para preencher, e impede de seguir.
 */
export function ResumoContrato({ respostas, onSair, onVoltar, onIrParaSecao, compartilharAberto = false, editadoAgora, onSeguinte, diasRestantes, agrupar = construirResumo, personalizar = true }: ResumoContratoProps) {
  const versao = useVersaoDoFluxo();
  // chegou de uma página que foi editar a partir daqui ("Salvar e voltar ao resumo")? Então mantém o que foi editado e leva o foco ao item
  const veioDeEdicao = useMemo(() => lerEdicaoDoResumo(), []);
  const itemEditado = editadoAgora ?? veioDeEdicao;
  useEffect(() => { limparEdicaoDoResumo(); }, []);
  // as stories mostram um preenchimento de exemplo: guarda na sessão para o "Editar" abrir as páginas já preenchidas
  const r = useMemo<Respostas>(() => {
    if (respostas && !veioDeEdicao) { limparRespostas(); salvarRespostas(respostas); return respostas; }
    return lerRespostas();
  }, [respostas]);

  // textos personalizados dos pontos de cláusulas padrão ficam junto das demais respostas
  const [contrato, setContrato] = useState<Contrato>(r.contrato ?? {});
  const [compartilhando, setCompartilhando] = useState(compartilharAberto);
  const { abrir: abrirEdicao, janela: janelaDoPonto } = usePersonalizarPonto(contrato, setContrato);
  const ctx: ContextoResumo = {
    uso: r.uso, imovel: r.imovel, locador: r.locador, locatario: r.locatario, administracao: r.administracao,
    imobiliaria: r.imobiliaria, usoAoPreencherLocador: r.usoAoPreencherLocador, contrato,
  };
  const grupos: ResumoGrupo[] = agrupar(ctx);
  const pendencias = pendenciasDoContrato(ctx);

  // Com algo faltando, "seguir" não avança: mostra o aviso em vermelho e leva ao primeiro item para completar
  const [tentou, setTentou] = useState(false);
  const painel = useRef<HTMLDivElement>(null);
  // voltando de uma edição que deixou algo faltando (por exemplo, uma pergunta nova), vai direto à pendência
  const [levar, setLevar] = useState(itemEditado && pendencias.length > 0 ? 1 : 0);
  // voltando de uma edição: avisa que a alteração foi salva (e, se ela pede mais alguma informação, que ela está logo abaixo)
  const [aviso] = useState<AvisoFlutuanteDados | null>(() => (itemEditado
    ? { id: Date.now(), title: 'Alteração salva', message: pendencias.length > 0 ? 'Ela pede mais uma informação. Complete abaixo.' : 'Seu contrato foi atualizado com sucesso.' }
    : null));
  const seguir = () => {
    if (pendencias.length === 0) { onSeguinte?.(); return; }
    setTentou(true);
    setLevar(n => n + 1);
  };

  return (
    <FluxoShell modelo="Contrato de locação de imóvel" etapa={1} pagina={{ atual: 1 }} resumo={grupos} resumoLateral={false} onSair={onSair} onIrParaSecao={onIrParaSecao}>
      <div className={styles.pagina}>
        <header className={styles.intro}>
          <h1 className={styles.h1}>Revise o seu contrato</h1>
          <p className={styles.lead}>Veja como ficam as suas escolhas e o que já vem como cláusulas padrão. Corrija o que quiser antes de seguir.</p>
          {diasRestantes !== undefined && diasRestantes > 2 && <p className={styles.prazo}>Este resumo fica guardado por mais {diasTexto(diasRestantes)}, até {dataFinal(diasRestantes)}. Depois disso, ele é apagado.</p>}
        </header>

        {diasRestantes !== undefined && diasRestantes <= 2 && (
          <Feedback
            type="warning"
            title={diasRestantes <= 0 ? 'Hoje é o último dia do seu resumo' : `Faltam ${diasTexto(diasRestantes)} para o seu resumo ser apagado`}
            message={diasRestantes <= 0 ? 'Termine o contrato hoje. Depois, o resumo é apagado e o link deixa de funcionar.' : `Ele fica disponível até ${dataFinal(diasRestantes)}. Termine o contrato ou compartilhe antes disso. Depois, o resumo é apagado e o link deixa de funcionar.`}
          />
        )}

        <div className={styles.compartilhar}>
          <div className={styles.compartilharTexto}>
            <p className={styles.compartilharTitulo}>Quer que outra pessoa confira?</p>
            <p className={styles.compartilharAjuda}>Envie para outra pessoa conferir ou guarde um link para continuar editando depois.</p>
          </div>
          <Button variant="outline" iconLeft={<Share2 size={20} />} onClick={() => setCompartilhando(true)}>Compartilhar resumo</Button>
        </div>

        {pendencias.length > 0 && (
          <Feedback type={tentou ? 'error' : 'warning'} title={pendencias.length === 1 ? 'Falta preencher uma página' : `Faltam informações em ${pendencias.length} páginas`} message={tentou ? 'Complete o que está marcado abaixo com “Preencher” ou “Completar” para seguir.' : 'Complete o que falta, abaixo, para seguir para a próxima etapa.'} />
        )}

        {/* no Essencial (versão 2): o accordion que explica as cláusulas padrão vem antes dos dados */}
        {versao?.antesDasAcoes}

        <PainelContrato grupos={grupos} pendencias={pendencias} contrato={contrato} imovel={r.imovel} onEditar={onIrParaSecao} onPersonalizar={personalizar ? abrirEdicao : undefined} padraoSomenteLeitura={!personalizar} painelRef={painel} levarAPendencia={levar} focoEm={itemEditado ?? undefined} />

        <div className={styles.acoes}>
          <Button variant="ghost" onClick={onVoltar}>Voltar</Button>
          <Button iconRight={<ArrowRight size={20} />} onClick={seguir}>Escolher o estilo do contrato</Button>
        </div>
      </div>

      {/* "Alteração salva": flutua no alto, centralizado, e some depois de alguns segundos */}
      <AvisoFlutuante aviso={aviso} />

      {/* compartilhar o resumo: modal aberto pelo botão "Compartilhar resumo"; os links valem só pelo tempo que resta */}
      <CompartilharModal open={compartilhando} onClose={() => setCompartilhando(false)} diasRestantes={diasRestantes} />

      {janelaDoPonto}
    </FluxoShell>
  );
}
