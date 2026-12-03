import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '../../index';
import { AvisoFlutuante, type AvisoFlutuanteDados } from '../fluxo/AvisoFlutuante';
import { ETAPAS_DO_FLUXO } from '../fluxo/etapas';
import { FluxoShell } from '../fluxo/FluxoShell';
import { lerEdicaoDoResumo, limparEdicaoDoResumo, pedirFocoNasPadrao } from '../fluxo/foco';
import { PaginaPerguntas, type PaginaPerguntasProps } from '../fluxo/PaginaPerguntas';
import { lerRespostas, limparRespostas, salvarRespostas, type Imovel, type Respostas } from '../fluxo/respostas';
import { construirResumo, type ContextoResumo } from '../fluxo/resumo';
import { VersaoDoFluxoContext } from '../fluxo/versao';
import { EstiloELogo, type EstiloELogoProps } from '../Finalizar/EstiloELogo';
import { PainelContrato } from '../Revisar/PainelContrato';
import { usePersonalizarPonto } from '../Revisar/PontoPadraoDialog';
import estilos from '../Revisar/ResumoContrato.module.css';
import { ResumoContrato, type ResumoContratoProps } from '../Revisar/ResumoContrato';
import { SaibaMais } from '../fluxo/SaibaMais';
import { ContratoEssencial } from './ContratoEssencial';
import { LinkTrocaDePlano } from './ConfirmarTrocaDePlano';
import { NavegacaoV2 } from './NavegacaoV2';
import { SAIBA_MAIS_DA_PAGINA, SAIBA_MAIS_DAS_PARTES } from './saibaMais';
import {
  cabecalhoV2, DEFINICOES, grupoDosUltimosPontos, gruposDasSubdivisoes, gruposPorEtapa, NOME_DA_ETAPA, PADRAO_DA_ETAPA, reagruparV2, type EtapaV2,
} from './estrutura';
import {
  editarDoResumoV2, irParaSecaoV2, irParaTela, proximaTela, sairDoFluxoV2, telaAnterior, voltarAoResumoV2, type ChaveDaTela,
} from './navegarV2';
import { consumirAvisoDaTroca, CONTEUDO_DO_ESSENCIAL, definirPlanoSemAvisar, guardarAvisoDaTroca, mudarParaEssencial, mudarParaProfissional, nomeDoPlano, planoEmUso, podePersonalizar, PRECOS_POR_PLANO, usePlano, type PlanoId } from './planos';

/** O nome do modelo no cabeçalho, com o plano escolhido na tela inicial (por exemplo, "Contrato de locação de imóvel · Essencial"). */
const modeloV2 = (plano: PlanoId): string => `Contrato de locação de imóvel · ${nomeDoPlano(plano)}`;

/**
 * Quando a pessoa muda do Essencial para o Profissional no meio do preenchimento, a tela confirma que os dados foram mantidos e que
 * agora dá para personalizar as cláusulas padrão. O aviso fica aqui (e não no accordion) porque o accordion some com a mudança.
 */
function useAvisoDaMudancaDePlano(plano: PlanoId): AvisoFlutuanteDados | null {
  const anterior = useRef(plano);
  const [aviso, setAviso] = useState<AvisoFlutuanteDados | null>(null);
  // a troca pode ter acontecido na tela anterior (do Estilo, a pessoa é levada ao resumo): o aviso vem guardado
  useEffect(() => {
    const guardado = consumirAvisoDaTroca();
    if (guardado) setAviso(avisoDaTroca(guardado, true));
  }, []);
  useEffect(() => {
    if (anterior.current !== plano) setAviso(avisoDaTroca(plano, false));
    anterior.current = plano;
  }, [plano]);
  return aviso;
}

function avisoDaTroca(para: PlanoId, noResumo: boolean): AvisoFlutuanteDados {
  if (para === 'profissional') {
    return {
      id: Date.now(), title: 'Você mudou para o Profissional',
      message: `Seus dados foram mantidos. ${noResumo ? 'Confira as cláusulas padrão abaixo: aqui no resumo você já pode alterá-las.' : 'Agora você pode personalizar as cláusulas padrão.'} O valor do contrato passa a ser o do Profissional.`,
    };
  }
  return { id: Date.now(), title: 'Você voltou para o Essencial', message: 'As alterações nas cláusulas foram desfeitas e elas voltaram ao texto padrão. Confira as cláusulas padrão abaixo. O valor do contrato passa a ser o do Essencial.' };
}

/**
 * Mostra, num trecho de tela, o progresso da versão 2 (Partes, Imóvel, Valores envolvidos, Últimos pontos, Revisar, Estilo e
 * pagamento, Baixar PDF). As telas continuam as mesmas: só o contexto do progresso muda. No plano Essencial, o fim de cada página
 * ganha o accordion "Contrato essencial", com o botão para mudar para o Profissional.
 */
export function ProgressoV2({ etapa, subpagina, imovel, children }: { etapa: EtapaV2 | 'antes'; subpagina: string; imovel?: Imovel | null; children: ReactNode }) {
  const tipo = imovel ?? lerRespostas().imovel;
  const plano = planoEmUso(usePlano());
  const aviso = useAvisoDaMudancaDePlano(plano);
  const chave = `${etapa}/${subpagina}`;
  const valor = useMemo(() => ({
    etapas: ETAPAS_DO_FLUXO,
    posicao: { etapa: 0 },
    agruparResumo: reagruparV2,
    cabecalho: etapa === 'antes' ? undefined : cabecalhoV2(etapa, subpagina, tipo),
    etapaDoResumo: etapa === 'antes' ? -1 : undefined,
    modelo: modeloV2(plano),
    // o "Saiba mais" da tela toda (só quando o assunto é dela toda) e, no Essencial, o accordion "Contrato essencial"
    antesDasAcoes: SAIBA_MAIS_DA_PAGINA[chave] || plano === 'essencial' ? (
      <>
        {SAIBA_MAIS_DA_PAGINA[chave] && <SaibaMais {...SAIBA_MAIS_DA_PAGINA[chave]} />}
        {plano === 'essencial' && <ContratoEssencial paragrafos={CONTEUDO_DO_ESSENCIAL[chave] ?? []} pagina={chave} onMudar={mudarParaProfissional} />}
      </>
    ) : undefined,
    navegacao: <NavegacaoV2 etapa={etapa} subpagina={subpagina} imovel={tipo} />,
    perguntarIdade: etapa === 'partes' && subpagina === 'locador',
    pedirContato: etapa === 'partes' && (subpagina === 'locador' || subpagina === 'locatario'),
    percentuaisDosProprietarios: plano === 'profissional' && etapa === 'partes' && subpagina === 'locador',
    saibaMaisDaParte: etapa === 'partes' ? SAIBA_MAIS_DAS_PARTES[subpagina] : undefined,
  }), [etapa, subpagina, tipo, plano, chave]);
  return (
    <VersaoDoFluxoContext.Provider value={valor}>
      {children}
      <AvisoFlutuante aviso={aviso} />
    </VersaoDoFluxoContext.Provider>
  );
}

/** Revisar, estilo, pagamento e PDF: o progresso é o mesmo da versão 1; só o nome do modelo leva o plano escolhido. */
export function FimDoFluxoV2({ children }: { imovel?: Imovel | null; children: ReactNode }) {
  const plano = planoEmUso(usePlano());
  const aviso = useAvisoDaMudancaDePlano(plano);
  const valor = useMemo(() => ({
    etapas: ETAPAS_DO_FLUXO,
    modelo: modeloV2(plano),
    antesDasAcoes: plano === 'essencial' ? <ContratoEssencial paragrafos={['As cláusulas padrão entram no contrato como estão.']} onMudar={mudarParaProfissional} /> : undefined,
  }), [plano]);
  return (
    <VersaoDoFluxoContext.Provider value={valor}>
      {children}
      <AvisoFlutuante aviso={aviso} />
    </VersaoDoFluxoContext.Provider>
  );
}

/** A revisão final da versão 2: agrupada pelas quatro etapas e, no Essencial, com as cláusulas padrão só para conferir. */
export function ResumoFinalV2(props: Omit<ResumoContratoProps, 'agrupar' | 'personalizar'>) {
  const pode = podePersonalizar(usePlano());
  return (
    <FimDoFluxoV2>
      <ResumoContrato {...props} agrupar={gruposPorEtapa} personalizar={pode} />
    </FimDoFluxoV2>
  );
}

/**
 * Estilo, logo e aceites da versão 2: os valores são os do plano em uso e, abaixo dos cards, há o link para mudar de plano (com confirmação).
 * Do Essencial para o Profissional, a pessoa é levada ao resumo, que abre nas cláusulas padrão (no Profissional, para alterá-las; no Essencial, as alterações feitas nelas se perdem). A tela avisa da troca.
 */
export function EstiloFinalV2(props: Omit<EstiloELogoProps, 'precos' | 'abaixoDosEstilos'>) {
  const plano = planoEmUso(usePlano());
  // nas duas trocas a pessoa vai ao resumo, que abre nas cláusulas padrão (no Profissional é lá que elas são alteradas; no Essencial, conferidas)
  const trocar = (para: PlanoId) => {
    if (para === 'profissional') { mudarParaProfissional(); guardarAvisoDaTroca('profissional'); pedirFocoNasPadrao(); irParaTela('revisarProfissional'); return; }
    mudarParaEssencial(); guardarAvisoDaTroca('essencial'); pedirFocoNasPadrao(); irParaTela('revisar');
  };
  return (
    <FimDoFluxoV2>
      <EstiloELogo
        {...props}
        precos={PRECOS_POR_PLANO[plano]}
        abaixoDosEstilos={<LinkTrocaDePlano plano={plano} onTrocar={trocar} />}
      />
    </FimDoFluxoV2>
  );
}

/** Só para as stories: abre a tela já com o plano escolhido. */
export function ComPlano({ plano, children }: { plano: PlanoId; children: ReactNode }) {
  useState(() => { definirPlanoSemAvisar(plano); return 0; });
  return <>{children}</>;
}

/** Uma página de perguntas da versão 2 (a mesma tela da versão 1, com as perguntas reagrupadas). */
export function PaginaV2({ etapa, subpagina, ...resto }: { etapa: EtapaV2; subpagina: string } & Omit<PaginaPerguntasProps, 'definicao' | 'pagina'>) {
  const chave = `${etapa}/${subpagina}` as ChaveDaTela;
  return (
    <ProgressoV2 etapa={etapa} subpagina={subpagina} imovel={resto.imovel}>
      <PaginaPerguntas
        definicao={DEFINICOES[subpagina]}
        resumoExtra={etapa === 'ultimos' ? (c => [grupoDosUltimosPontos(c)]) : undefined}
        onSair={sairDoFluxoV2}
        onVoltar={() => telaAnterior(chave)}
        onSeguinte={() => proximaTela(chave)}
        onVoltarAoResumo={() => voltarAoResumoV2(`${etapa}/resumo` as ChaveDaTela)}
        onIrParaSecao={irParaSecaoV2}
        {...resto}
      />
    </ProgressoV2>
  );
}

const PROXIMO: Record<EtapaV2, string> = { partes: 'Imóvel', imovel: 'Valores envolvidos', valores: 'Últimos pontos', ultimos: 'Revisar o contrato' };
const SUBTITULO: Record<EtapaV2, string> = {
  partes: 'Confira quem faz parte desta locação. Para mudar algo, toque na frase.',
  imovel: 'Confira o que você respondeu sobre o imóvel. Os assuntos que já vêm com cláusulas padrão aparecem aqui para você personalizar.',
  valores: 'Confira os valores, as garantias e as multas. Os assuntos que já vêm com cláusulas padrão aparecem aqui para você personalizar.',
  ultimos: 'Confira como as partes vão se comunicar, onde resolver um conflito e quem testemunha a assinatura.',
};
/** No Essencial, as cláusulas padrão só aparecem para conferir. */
const SUBTITULO_ESSENCIAL: Record<EtapaV2, string> = {
  ...SUBTITULO,
  imovel: 'Confira o que você respondeu sobre o imóvel. Os assuntos que já vêm com cláusulas padrão aparecem aqui só para você conferir.',
  valores: 'Confira os valores, as garantias e as multas. Os assuntos que já vêm com cláusulas padrão aparecem aqui só para você conferir.',
};

export interface ResumoDaEtapaProps {
  etapa: EtapaV2;
  /** Respostas para mostrar (para as stories). Sem isso, usa o que está na sessão do protótipo. */
  respostas?: Respostas;
}

/**
 * Resumo de uma etapa do preenchimento (versão 2): vem depois das páginas da etapa. Mostra, em frases e por assunto, só o que
 * foi respondido nesta etapa e, quando há, os assuntos de cláusulas padrão dela. No Profissional, elas se personalizam aqui (sem o
 * texto das cláusulas); no Essencial, só se conferem, e o accordion "Contrato essencial" leva ao Profissional. Depois, aparecem de
 * novo na revisão final. Cada frase leva de volta à página dela.
 */
export function ResumoDaEtapa({ etapa, respostas }: ResumoDaEtapaProps) {
  const veioDeEdicao = useMemo(() => lerEdicaoDoResumo(), []);
  useEffect(() => { limparEdicaoDoResumo(); }, []);
  const r = useMemo<Respostas>(() => {
    if (respostas) { limparRespostas(); salvarRespostas(respostas); return respostas; }
    return lerRespostas();
  }, [respostas]);
  const [contrato, setContrato] = useState(r.contrato ?? {});
  const { abrir, janela } = usePersonalizarPonto(contrato, setContrato);
  const pode = podePersonalizar(usePlano());
  const ctx: ContextoResumo = {
    uso: r.uso, imovel: r.imovel, locador: r.locador, locatario: r.locatario, administracao: r.administracao,
    imobiliaria: r.imobiliaria, usoAoPreencherLocador: r.usoAoPreencherLocador, contrato,
  };
  const chave = `${etapa}/resumo` as ChaveDaTela;
  const nome = NOME_DA_ETAPA[etapa];

  return (
    <ProgressoV2 etapa={etapa} subpagina="resumo" imovel={r.imovel}>
      <FluxoShell modelo="Contrato de locação de imóvel" etapa={0} resumo={construirResumo(ctx)} resumoLateral={false} onSair={sairDoFluxoV2}>
        <div className={estilos.pagina}>
          <header className={estilos.intro}>
            <h1 className={estilos.h1}>Resumo de {nome}</h1>
            <p className={estilos.lead}>{(pode ? SUBTITULO : SUBTITULO_ESSENCIAL)[etapa]}</p>
          </header>

          <PainelContrato
            grupos={gruposDasSubdivisoes(etapa, ctx)}
            contrato={contrato}
            imovel={r.imovel}
            titulo={`O que você respondeu em ${nome}`}
            subtitulo="O texto completo das cláusulas só aparece no documento final."
            gruposPadrao={PADRAO_DA_ETAPA[etapa]}
            focoEm={veioDeEdicao ?? undefined}
            onEditar={(g, item) => editarDoResumoV2(chave, g, item)}
            onPersonalizar={pode ? abrir : undefined}
            padraoSomenteLeitura={!pode}
          />

          {!pode && <ContratoEssencial paragrafos={['As cláusulas padrão deste assunto entram no contrato como estão.']} onMudar={mudarParaProfissional} />}

          <div className={estilos.acoes}>
            <Button variant="ghost" onClick={() => telaAnterior(chave)}>Voltar</Button>
            <Button iconRight={<ArrowRight size={20} />} onClick={() => proximaTela(chave)}>Continuar para {PROXIMO[etapa]}</Button>
          </div>
        </div>
        {janela}
      </FluxoShell>
    </ProgressoV2>
  );
}
