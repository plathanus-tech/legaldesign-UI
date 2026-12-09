import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Banknote, Check, CircleDashed, FileText, Flag, House, Users, type LucideIcon } from 'lucide-react';
import { cx } from '../../utils/cx';
import { divisoesCompletas, ORDEM_DAS_ETAPAS, paginasPreenchidas, subpaginasDaEtapa, SUBPAGINAS, type EtapaV2 } from './estrutura';
import { irParaTela, type ChaveDaTela } from './navegarV2';
import type { Imovel } from '../fluxo/respostas';
import estilos from './NavegacaoV2.module.css';

type Divisao = EtapaV2 | 'antes';

/** As divisões da barra de baixo, numa palavra só. "Contrato" (as três perguntas rápidas do começo) vem primeiro. A revisão fica no progresso de cima. */
const DIVISOES: Array<{ id: Divisao; rotulo: string; nomeCompleto: string; Icone: LucideIcon; chave: ChaveDaTela }> = [
  { id: 'antes', rotulo: 'Contrato', nomeCompleto: 'Que contrato é este?', Icone: FileText, chave: 'antes/perguntas' },
  ...ORDEM_DAS_ETAPAS.map((e): { id: Divisao; rotulo: string; nomeCompleto: string; Icone: LucideIcon; chave: ChaveDaTela } => ({
    id: e,
    rotulo: { partes: 'Partes', imovel: 'Imóvel', valores: 'Valores', ultimos: 'Últimos' }[e],
    nomeCompleto: { partes: 'Partes', imovel: 'Imóvel', valores: 'Valores envolvidos', ultimos: 'Últimos pontos' }[e],
    Icone: { partes: Users, imovel: House, valores: Banknote, ultimos: Flag }[e],
    chave: `${e}/${SUBPAGINAS[e][0].id}` as ChaveDaTela,
  })),
];

/** Divisões cujo check já apareceu para a pessoa: o check só faz a micro animação na primeira vez em que a divisão fica completa. */
const CHAVE_CHECKS = 'legal-design.checks.v2';
const lerChecks = (): string[] => { try { return JSON.parse(sessionStorage.getItem(CHAVE_CHECKS) ?? '[]'); } catch { return []; } };

export interface NavegacaoV2Props {
  /** A divisão em que a pessoa está ("antes" = as três perguntas rápidas do começo). */
  etapa: Divisao;
  /** A página (subdivisão) atual, por exemplo `locador`. */
  subpagina: string;
  imovel?: Imovel | null;
}

/**
 * Só no celular: uma barra fixa embaixo para ir de uma divisão à outra (Contrato, Partes, Imóvel, Valores, Últimos) e, logo acima dela,
 * as páginas da divisão atual. A revisão não entra aqui: continua no progresso de cima. Em telas maiores, o resumo e o mini stepper
 * já fazem esse papel e a barra não aparece.
 */
export function NavegacaoV2({ etapa, subpagina, imovel }: NavegacaoV2Props) {
  const paginas = etapa === 'antes' ? [] : subpaginasDaEtapa(etapa, imovel);
  const preenchidas = etapa === 'antes' ? {} : paginasPreenchidas(etapa, imovel);
  const completas = divisoesCompletas(imovel);
  // lido uma vez por tela: os que ainda não foram vistos fazem a animação de entrada
  const [jaVistas] = useState(lerChecks);
  useEffect(() => {
    const feitas = Object.keys(completas).filter(k => completas[k]);
    if (feitas.some(k => !jaVistas.includes(k))) { try { sessionStorage.setItem(CHAVE_CHECKS, JSON.stringify([...new Set([...jaVistas, ...feitas])])); } catch { /* sem armazenamento: o check só aparece sem animação */ } }
  }, [etapa, subpagina]); // eslint-disable-line react-hooks/exhaustive-deps
  const atual = useRef<HTMLButtonElement>(null);
  const fileira = useRef<HTMLElement>(null);
  // há páginas escondidas além da borda esquerda ou direita da fileira? Um degradê avisa de que ela rola
  const [escondidas, setEscondidas] = useState({ esquerda: false, direita: false });
  const medir = () => {
    const el = fileira.current;
    if (!el) return;
    const esquerda = el.scrollLeft > 1;
    const direita = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    setEscondidas(e => (e.esquerda === esquerda && e.direita === direita ? e : { esquerda, direita }));
  };
  // com o mouse (o toque já rola sozinho): arrastar a fileira rola de lado, e um clique sem arrasto continua abrindo a página
  const arrasto = useRef({ ativo: false, moveu: false, x: 0, rolagem: 0 });
  const comecarArrasto = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !fileira.current) return;
    arrasto.current = { ativo: true, moveu: false, x: e.clientX, rolagem: fileira.current.scrollLeft };
  };
  const arrastar = (e: PointerEvent<HTMLElement>) => {
    const a = arrasto.current;
    if (!a.ativo || !fileira.current) return;
    const dx = e.clientX - a.x;
    if (!a.moveu && Math.abs(dx) < 4) return;
    a.moveu = true;
    fileira.current.scrollLeft = a.rolagem - dx;
  };
  const terminarArrasto = () => { arrasto.current.ativo = false; };
  // a roda do mouse (vertical) também rola a fileira de lado
  useEffect(() => {
    const el = fileira.current;
    if (!el) return;
    const roda = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };
    el.addEventListener('wheel', roda, { passive: false });
    return () => el.removeEventListener('wheel', roda);
  }, [etapa, imovel]);
  // a página atual sempre fica à vista na fileira, que rola de lado quando não cabe
  useEffect(() => { atual.current?.scrollIntoView({ inline: 'center', block: 'nearest' }); medir(); }, [etapa, subpagina]);
  useEffect(() => {
    const el = fileira.current;
    if (!el) return;
    medir();
    const ob = new ResizeObserver(medir);
    ob.observe(el);
    return () => ob.disconnect();
  }, [etapa, imovel]);

  return (
    <div className={estilos.barra}>
      {paginas.length > 0 && (
        <div className={estilos.paginasWrap}>
        <nav ref={fileira} className={estilos.paginas} onScroll={medir} onPointerDown={comecarArrasto} onPointerMove={arrastar} onPointerUp={terminarArrasto} onPointerLeave={terminarArrasto} onPointerCancel={terminarArrasto} aria-label={`Páginas de ${DIVISOES.find(d => d.id === etapa)?.nomeCompleto}`}>
          {paginas.map(p => {
            const ativa = p.id === subpagina;
            const estado = preenchidas[p.id];   // true = preenchida, false = falta preencher, undefined = o resumo
            return (
              <button
                key={p.id}
                ref={ativa ? atual : undefined}
                type="button"
                className={cx(estilos.pagina, ativa && estilos.paginaAtiva, !ativa && estado === true && estilos.paginaFeita)}
                aria-current={ativa ? 'page' : undefined}
                onClick={() => { if (arrasto.current.moveu) { arrasto.current.moveu = false; return; } if (!ativa) irParaTela(`${etapa}/${p.id}` as ChaveDaTela); }}
              >
                {estado === true && <Check size={16} aria-hidden="true" />}
                {estado === false && <CircleDashed size={16} aria-hidden="true" />}
                {p.nome}
                {estado !== undefined && <span className={estilos.somenteLeitura}>{estado ? ' (preenchida)' : ' (falta preencher)'}</span>}
              </button>
            );
          })}
        </nav>
        <span className={cx(estilos.degrade, estilos.degradeEsquerda, escondidas.esquerda && estilos.degradeVisivel)} aria-hidden="true" />
        <span className={cx(estilos.degrade, estilos.degradeDireita, escondidas.direita && estilos.degradeVisivel)} aria-hidden="true" />
        </div>
      )}

      <nav className={estilos.divisoes} aria-label="Divisões do preenchimento">
        {DIVISOES.map(({ id, rotulo, nomeCompleto, Icone, chave }) => {
          const ativa = id === etapa;
          const completa = !!completas[id];
          return (
            <button
              key={id}
              type="button"
              className={cx(estilos.divisao, ativa && estilos.divisaoAtiva)}
              aria-current={ativa ? 'step' : undefined}
              aria-label={completa ? `${nomeCompleto}, concluída` : nomeCompleto}
              onClick={() => { if (!ativa) irParaTela(chave); }}
            >
              <span className={estilos.icone}>
                <Icone size={20} aria-hidden="true" />
                {completa && <span className={cx(estilos.selo, !jaVistas.includes(id) && estilos.seloNovo)} aria-hidden="true"><Check size={12} strokeWidth={3} /></span>}
              </span>
              <span>{rotulo}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
