import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Building, CalendarDays, House, Info } from 'lucide-react';
import { Button, Checkbox, DatePicker, Feedback, Input } from '../../index';
import { AvisoFlutuante, type AvisoFlutuanteDados } from '../fluxo/AvisoFlutuante';
import { AvisoDeErros, levarAoPrimeiroErro } from '../fluxo/AvisoDeErros';
import { useEdicaoDoResumo, SALVAR_E_VOLTAR } from '../fluxo/edicaoDoResumo';
import { FluxoShell } from '../fluxo/FluxoShell';
import { GrupoOpcoes, OpcaoCard } from '../fluxo/OpcaoCard';
import { SaibaMais } from '../fluxo/SaibaMais';
import { useVersaoDoFluxo } from '../fluxo/versao';
import { lerRespostas, salvarContrato, salvarRespostas, type Imovel, type Uso } from '../fluxo/respostas';
import { construirResumo } from '../fluxo/resumo';
import estilos from './AntesDeComecar.module.css';
import { paginaDaPergunta } from './estrutura';
import { irParaSecaoV2 } from './navegarV2';
import { passosV2 } from './passos';
import { ProgressoV2 } from './TelaV2';
import { SAIBA_MAIS_ANTES } from './saibaMais';

/**
 * As regras do prazo, em um lugar só. Os textos vêm do protótipo de fluxo do cliente (Interpreza), com a linguagem ajustada ao projeto
 * e precisam de validação jurídica.
 */
export const PRAZO_MAXIMO_DA_TEMPORADA = 90;
export const PRAZO_MAXIMO_DA_MORADIA = 360;
const MESES_PARA_RETOMADA = 30;
const MESES_PARA_ANUENCIA = 120;

export type UnidadeDoPrazo = 'meses' | 'dias' | 'indeterminado';

/** O que dizer sobre o prazo escolhido: a regra que ele ativa. Vazio enquanto não há prazo. */
export function notaDoPrazo(uso: Uso | null, prazo: string, semPrazo: boolean): string {
  if (uso === 'temporada') return 'Temporada (até 90 dias): o aluguel e os encargos podem ser cobrados de forma antecipada.';
  if (semPrazo) return 'Sem prazo definido: o proprietário só pode retomar o imóvel nos casos previstos em lei.';
  const n = Number(prazo);
  if (!Number.isInteger(n) || n <= 0) return '';
  if (n >= MESES_PARA_RETOMADA) return '30 meses ou mais: no fim, o proprietário pode pedir o imóvel de volta, com aviso de 30 dias.';
  return 'Menos de 30 meses: ao fim do prazo, o contrato continua sem prazo, e o proprietário só retoma o imóvel nos casos que a lei lista.';
}

export interface AntesDeComecarProps {
  /** Respostas para mostrar (para as stories). Sem isso, usa a sessão do protótipo. */
  inicial?: { uso?: Uso; imovel?: Imovel; prazo?: string; semPrazo?: boolean; inicio?: string };
  /** Lembra as respostas ao ir e voltar entre as telas do protótipo. */
  persistir?: boolean;
  /** Já mostra o que falta (como depois de tentar seguir). */
  mostrarErros?: boolean;
  onSair?: () => void;
  onVoltar?: () => void;
  onSeguinte?: () => void;
  /** Volta ao resumo (quando a pessoa chegou pelo "Editar"). Com isso, "Continuar" vira "Salvar e voltar ao resumo". */
  onVoltarAoResumo?: () => void;
}

const emCondominio = (i?: Imovel | null): 'sim' | 'nao' | null => (i === 'em-condominio' || i === 'casa-condominio' || i === 'apartamento-condominio' ? 'sim' : i ? 'nao' : null);

/**
 * "Antes de começar: 3 perguntas rápidas", logo depois de escolher o plano. Numa página só, porque são três perguntas curtas e uma
 * leva à outra: a seguinte aparece quando a anterior é respondida (no celular, a tela rola até ela). Não se repetem depois: o uso, o
 * condomínio e o prazo valem para o resto do preenchimento e aparecem no resumo como "Que contrato é este?".
 *
 * NOTA PARA DESENVOLVIMENTO: ver "Regras do uso e do prazo" nas notas do Navegador de Protótipo.
 */
export function AntesDeComecar(props: AntesDeComecarProps) {
  return <AntesDeComecarCorpo {...props} />;
}

function AntesDeComecarCorpo({ inicial, persistir = true, mostrarErros = false, onSair, onVoltar, onSeguinte, onVoltarAoResumo }: AntesDeComecarProps) {
  const sessao = useMemo(() => (persistir ? lerRespostas() : {}), [persistir]);
  const [uso, setUso] = useState<Uso | null>(inicial?.uso ?? sessao.uso ?? null);
  const [condominio, setCondominio] = useState<'sim' | 'nao' | null>(emCondominio(inicial?.imovel ?? sessao.imovel));
  const [prazo, setPrazo] = useState(inicial?.prazo ?? (sessao.contrato?.['va-prazo-unidade'] === 'indeterminado' ? '' : (sessao.contrato?.['va-prazo'] ?? '')));
  const [semPrazo, setSemPrazo] = useState(inicial?.semPrazo ?? sessao.contrato?.['va-prazo-unidade'] === 'indeterminado');
  const [inicio, setInicio] = useState(inicial?.inicio ?? sessao.contrato?.['va-inicio'] ?? '');
  const [aviso, setAviso] = useState<AvisoFlutuanteDados | null>(null);
  const [tentou, setTentou] = useState(mostrarErros);
  const [tentativa, setTentativa] = useState(0);
  const raiz = useRef<HTMLDivElement>(null);
  const versao = useVersaoDoFluxo();
  const doResumo = useEdicaoDoResumo('tipo-locacao', ['uso', 'tipo-imovel', 'va-prazo', 'va-inicio']) && !!onVoltarAoResumo;

  const temporada = uso === 'temporada';
  const unidade: UnidadeDoPrazo = temporada ? 'dias' : semPrazo ? 'indeterminado' : 'meses';
  const imovel: Imovel | null = condominio === 'sim' ? 'em-condominio' : condominio === 'nao' ? 'sem-condominio' : null;

  // a pergunta seguinte aparece quando a anterior é respondida
  const mostra2 = uso !== null;
  const mostra3 = mostra2 && condominio !== null;

  // guarda a cada mudança: voltar ou seguir nunca perde o que já foi respondido
  useEffect(() => {
    if (!persistir) return;
    if (uso) salvarRespostas({ uso });
    if (imovel) salvarRespostas({ imovel });
    salvarContrato({ 'va-prazo': semPrazo ? '' : prazo, 'va-prazo-unidade': unidade, 'va-inicio': inicio });
  }, [persistir, uso, imovel, prazo, semPrazo, unidade, inicio]);

  // no celular, quando uma pergunta abre a seguinte, a tela rola até ela (no desktop, tudo já está à vista)
  const refs = [useRef<HTMLElement>(null), useRef<HTMLElement>(null), useRef<HTMLElement>(null)];
  const visiveis = 1 + (mostra2 ? 1 : 0) + (mostra3 ? 1 : 0);
  const anterior = useRef(visiveis);
  const interagiu = useRef(false);
  useEffect(() => {
    if (visiveis > anterior.current && interagiu.current && !window.matchMedia('(min-width: 768px)').matches) {
      const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.setTimeout(() => refs[visiveis - 1].current?.scrollIntoView({ block: 'start', behavior: reduzir ? 'auto' : 'smooth' }), 80);
    }
    anterior.current = visiveis;
  }, [visiveis]); // eslint-disable-line react-hooks/exhaustive-deps

  const escolherUso = (v: string) => {
    interagiu.current = true;
    const novo = v as Uso;
    if (novo === uso) return;
    // a unidade do prazo muda (meses ou dias): o prazo digitado não vale mais
    if (uso) {
      const tinhaPrazo = !semPrazo && prazo.trim() !== '';
      setPrazo(''); setSemPrazo(false);
      // só avisa (e leva até o campo) quando já havia um prazo digitado e ele foi apagado
      if (tinhaPrazo) {
        const paraDias = novo === 'temporada';
        setAviso({
          id: Date.now(), type: 'info',
          title: paraDias ? 'Prazo alterado para dias' : 'Prazo alterado para meses',
          message: `O valor anterior foi removido porque a unidade mudou de ${paraDias ? 'meses para dias' : 'dias para meses'}. Preencha o prazo novamente.`,
        });
        const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.setTimeout(() => refs[2].current?.scrollIntoView({ block: 'center', behavior: reduzir ? 'auto' : 'smooth' }), 120);
      }
    }
    setUso(novo);
  };
  const escolherCondominio = (v: string) => { interagiu.current = true; setCondominio(v as 'sim' | 'nao'); };

  const maximo = temporada ? PRAZO_MAXIMO_DA_TEMPORADA : PRAZO_MAXIMO_DA_MORADIA;
  const erroPrazo = (() => {
    if (!mostra3 || semPrazo) return undefined;
    const n = Number(prazo);
    if (!prazo.trim()) return temporada ? 'Informe por quantos dias.' : 'Informe por quantos meses, ou marque "Sem prazo definido".';
    if (!Number.isInteger(n) || n < 1 || n > maximo) return `Informe um número de 1 a ${maximo}.`;
    return undefined;
  })();
  const erroInicio = mostra3 && !inicio ? 'Informe a data de início do contrato.' : undefined;
  const erroUso = tentou && !uso ? 'Escolha para que o imóvel será usado.' : undefined;
  const erroCondominio = tentou && mostra2 && !condominio ? 'Escolha se o imóvel fica em condomínio.' : undefined;
  const qtdErros = (uso ? 0 : 1) + (mostra2 && !condominio ? 1 : 0) + (mostra3 && erroPrazo ? 1 : 0) + (erroInicio ? 1 : 0);

  const seguir = () => {
    setTentou(true);
    if (qtdErros > 0) { setTentativa(n => n + 1); levarAoPrimeiroErro(raiz.current); return; }
    (doResumo ? onVoltarAoResumo : onSeguinte)?.();
  };

  const longo = !temporada && !semPrazo && Number(prazo) >= MESES_PARA_ANUENCIA;
  // com 10 anos ou mais, o aviso do cônjuge é a regra que importa: ele substitui a nota do prazo
  const nota = mostra3 && !longo ? notaDoPrazo(uso, prazo, semPrazo) : '';
  const contrato = { 'va-prazo': semPrazo ? '' : prazo, 'va-prazo-unidade': unidade, 'va-inicio': inicio };
  const resumo = construirResumo({ uso, imovel, contrato });

  return (
    <FluxoShell
      modelo="Contrato de locação de imóvel"
      etapa={0}
      resumo={[
        ...resumo,
        // "Sem prazo definido" não tem valor numérico: entra no resumo como uma frase própria
        ...(mostra3 && semPrazo ? [{ id: 'v2-extra-prazo', titulo: 'Prazo', itens: [{ id: 'va-prazo', rotulo: 'Prazo', valor: 'Sem prazo definido' }] }] : []),
      ]}
      onSair={onSair}
      // o resumo leva às outras etapas, mesmo sem nada preenchido; o que é desta página já está na tela
      onIrParaSecao={(grupo, item) => { if (grupo !== 'v2-contrato' && paginaDaPergunta(item)?.etapa !== 'antes') irParaSecaoV2(grupo, item); }}
    >
      <div className={estilos.pagina} ref={raiz}>
        <header className={estilos.intro}>
          <p className={estilos.eyebrow}>Antes de começar · 3 perguntas rápidas</p>
          <h1 className={estilos.h1}>Que contrato é este?</h1>
          <p className={estilos.lead}>Estas respostas definem as regras do seu contrato e valem para o resto do preenchimento. Você não precisa responder de novo.</p>
        </header>

        {/* 1. o uso */}
        <section ref={refs[0]} className={estilos.pergunta} data-foco="uso" data-invalido={erroUso ? 'true' : undefined} aria-label="Pergunta 1 de 3">
          <GrupoOpcoes legenda="1. Para que a casa ou o apartamento será usado?" colunas={2} curtas erro={erroUso}>
            <OpcaoCard name="uso" value="residencial" checked={uso === 'residencial'} onChange={escolherUso} icone={<House />} titulo="Moradia" descricao="Residencial" />
            <OpcaoCard name="uso" value="temporada" checked={uso === 'temporada'} onChange={escolherUso} icone={<CalendarDays />} titulo="Temporada" descricao="Até 90 dias" />
          </GrupoOpcoes>
          <SaibaMais {...SAIBA_MAIS_ANTES.uso} />
        </section>

        {/* 2. o condomínio */}
        {mostra2 && (
          <section ref={refs[1]} className={estilos.pergunta} data-foco="tipo-imovel" data-invalido={erroCondominio ? 'true' : undefined} aria-label="Pergunta 2 de 3">
            <GrupoOpcoes legenda="2. A casa ou o apartamento fica em prédio ou vila (em condomínio)?" colunas={2} curtas erro={erroCondominio}>
              <OpcaoCard name="condominio" value="nao" checked={condominio === 'nao'} onChange={escolherCondominio} icone={<House />} titulo="Não" descricao="Casa sem condomínio" />
              <OpcaoCard name="condominio" value="sim" checked={condominio === 'sim'} onChange={escolherCondominio} icone={<Building />} titulo="Sim" descricao="Apartamento em prédio ou casa em vila ou condomínio" />
            </GrupoOpcoes>
            <SaibaMais {...SAIBA_MAIS_ANTES.condominio} />
          </section>
        )}

        {/* 3. o prazo: meses na moradia, dias (até 90) na temporada */}
        {mostra3 && (
          <section ref={refs[2]} className={estilos.pergunta} data-foco="va-prazo" data-invalido={(erroPrazo || erroInicio) && tentou ? 'true' : undefined} aria-label="Pergunta 3 de 3">
            <h2 id="pergunta-prazo" className={estilos.legenda}>3. Por quanto tempo?</h2>
            <div className={estilos.prazo}>
              <div className={estilos.coluna}>
              <div className={estilos.campo}>
                <Input
                  label={temporada ? `Duração em dias (máximo de ${PRAZO_MAXIMO_DA_TEMPORADA})` : 'Duração em meses'}
                  value={semPrazo ? '' : prazo}
                  disabled={semPrazo}
                  inputMode="numeric"
                  autoComplete="off"
                  error={tentou ? erroPrazo : undefined}
                  onChange={e => { interagiu.current = true; setPrazo(e.target.value.replace(/\D/g, '').slice(0, 3)); }}
                />
                {nota && <p className={estilos.ajuda} role="status"><Info size={16} aria-hidden="true" />{nota}</p>}
              </div>
              {!temporada && <Checkbox label="Sem prazo definido" checked={semPrazo} onChange={() => { interagiu.current = true; setSemPrazo(x => !x); setPrazo(''); }} />}
              </div>
              {/* a data de início fica junto do prazo: as duas respostas definem a vigência do contrato */}
              <div data-foco="va-inicio">
                <DatePicker label="Data de início do contrato" value={inicio} onChange={v => { interagiu.current = true; setInicio(v); }} error={tentou ? erroInicio : undefined} />
              </div>
            </div>
            {longo && (
              <Feedback
                type="info"
                title="O cônjuge precisa concordar"
                message="Com 10 anos ou mais, o cônjuge de quem é casado(a) precisa concordar e assinar junto. Por isso, se alguém for casado(a), nas Partes os dados do cônjuge serão obrigatórios."
              />
            )}
            <SaibaMais {...(temporada ? SAIBA_MAIS_ANTES.prazoTemporada : SAIBA_MAIS_ANTES.prazoMoradia)} />
          </section>
        )}

        <AvisoFlutuante aviso={aviso} />

        <AvisoDeErros tentativa={tentativa} quantidade={qtdErros} />

        {versao?.antesDasAcoes}

        <div className={estilos.acoes}>
          <Button variant="ghost" onClick={onVoltar}>Voltar</Button>
          <Button iconRight={doResumo ? undefined : <ArrowRight size={20} />} onClick={seguir}>{doResumo ? SALVAR_E_VOLTAR : 'Continuar'}</Button>
        </div>
      </div>
    </FluxoShell>
  );
}

/** A tela dentro do progresso da versão 2, com os botões ligados ao fluxo. */
export function AntesDeComecarV2(props: Omit<AntesDeComecarProps, 'onSair' | 'onVoltar' | 'onSeguinte' | 'onVoltarAoResumo'>) {
  const p = passosV2('antes/perguntas', 'revisar');
  return (
    <ProgressoV2 etapa="antes" subpagina="perguntas">
      <AntesDeComecar {...props} onSair={p.onSair} onVoltar={p.onVoltar} onSeguinte={p.onSeguinte} onVoltarAoResumo={p.onVoltarAoResumo} />
    </ProgressoV2>
  );
}
