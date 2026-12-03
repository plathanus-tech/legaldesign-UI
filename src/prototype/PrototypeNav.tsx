import { CSSProperties, ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft, ChevronRight, ExternalLink, GitBranch, Info, MessageSquareCode, Monitor, Route, Search, Smartphone, Tablet, X,
} from 'lucide-react';
import { cx } from '../utils/cx';
import { journeys, type FlowNode, type Journey, type ScreenNode } from './config';
import { journeysV2 } from './configV2';
import { notasDev } from './notas';
import { marcadoresDaTela, mostrarNotasNoQuadro, notasDaTela } from './notasNoQuadro';
import styles from './PrototypeNav.module.css';

type Device = 'desktop' | 'tablet' | 'mobile';
/** Zoom da prévia do celular: "ajustar" mostra o celular inteiro na tela (menor que o real); "real" mostra no tamanho que a pessoa vê (100%). */
type Zoom = 'ajustar' | 'real';
type Versao = 'v1' | 'v2';
/** As versões do fluxo de preenchimento que o navegador mostra. A versão 1 é a original; a 2 agrupa as perguntas por Partes, Imóvel, Valores envolvidos e Últimos pontos. */
const VERSOES: Array<{ id: Versao; label: string; journeys: Journey[] }> = [
  { id: 'v1', label: 'Versão 1', journeys },
  { id: 'v2', label: 'Versão 2', journeys: journeysV2 },
];

interface Entry { id: string; label: string; storyId?: string; trail: string; groups: string[] }

const STORAGE_KEY = 'legal-design.protoNav.state.v1';
const isFlow = (n: ScreenNode | FlowNode): n is FlowNode => 'type' in n && n.type === 'flow';

const DEVICES: Array<{ id: Device; label: string; icon: ReactNode }> = [
  { id: 'desktop', label: 'Desktop', icon: <Monitor size={14} aria-hidden="true" /> },
  { id: 'tablet', label: 'Tablet', icon: <Tablet size={14} aria-hidden="true" /> },
  { id: 'mobile', label: 'Mobile', icon: <Smartphone size={14} aria-hidden="true" /> },
];

/** Achata a config em uma lista de telas/variantes navegáveis. */
function flatten(lista: Journey[]): Entry[] {
  const out: Entry[] = [];
  const addScreen = (s: ScreenNode, trail: string, groups: string[]) => {
    out.push({ id: s.id, label: s.label, storyId: s.storyId, trail, groups });
    s.variants?.forEach(v => out.push({ id: v.id, label: v.label, storyId: v.storyId, trail: `${trail} / ${s.label}`, groups: [...groups, `v:${s.id}`] }));
  };
  lista.forEach(j => j.items.forEach(n => {
    if (isFlow(n)) n.screens.forEach(s => addScreen(s, `${j.label} / ${n.label}`, [j.id, n.id]));
    else addScreen(n, j.label, [j.id]);
  }));
  return out;
}

function load(): { open: string[]; collapsed: boolean; device: Device; versao: Versao; zoom: Zoom } {
  const base = { open: [] as string[], collapsed: false, device: 'desktop' as Device, versao: 'v1' as Versao, zoom: 'ajustar' as Zoom };
  try { return { ...base, ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') }; }
  catch { return base; }
}

/**
 * No celular do protótipo, a tela não mostra a barra de rolagem clássica do computador (que come 24px da largura e deixa uma faixa branca
 * ao lado do conteúdo): a rolagem continua, só sem a barra. Só funciona quando o quadro é do mesmo endereço (o caso do Storybook e do /sistema).
 */
function esconderBarrasDeRolagem(quadro: HTMLIFrameElement | null) {
  try {
    const doc = quadro?.contentDocument;
    if (!doc?.head || doc.getElementById('pn-sem-barras')) return;
    const estilo = doc.createElement('style');
    estilo.id = 'pn-sem-barras';
    estilo.textContent = 'html, body { scrollbar-width: none; } *::-webkit-scrollbar { display: none; }';
    doc.head.appendChild(estilo);
  } catch { /* quadro de outro endereço: deixa como está */ }
}

/** URL da story renderizada sozinha (sem o chrome do Storybook). Dentro do Storybook é relativa ao iframe.html atual; no app "sistema" aponta para o Storybook publicado (VITE_STORYBOOK_URL). */
const frameUrl = (storyId?: string) => (storyId ? `${import.meta.env.VITE_STORYBOOK_URL ?? ''}iframe.html?id=${encodeURIComponent(storyId)}&viewMode=story` : '');

/**
 * Navegador de Protótipo: ferramenta de apoio FORA da interface final (mesmo padrão da Maglev).
 * Sidebar com a árvore de telas e variantes, seletor de dispositivo e a tela aberta em um quadro.
 * Telas ainda não desenhadas aparecem como "Em breve".
 */
export function PrototypeNav() {
  const saved = useMemo(load, []);
  const [versao, setVersao] = useState<Versao>(VERSOES.some(x => x.id === saved.versao) ? saved.versao : 'v1');
  const lista = (VERSOES.find(x => x.id === versao) ?? VERSOES[0]).journeys;
  const entries = useMemo(() => flatten(lista), [lista]);
  const firstReady = entries.find(e => e.storyId);
  const [device, setDevice] = useState<Device>(saved.device);
  const [zoom, setZoom] = useState<Zoom>(saved.zoom === 'real' ? 'real' : 'ajustar');
  // escala do celular quando ele é ajustado à tela: cabe inteiro na altura que sobra, nunca passa de 100%
  const area = useRef<HTMLDivElement>(null);
  const [escala, setEscala] = useState(1);
  const [collapsed, setCollapsed] = useState(saved.collapsed);
  const [open, setOpen] = useState<string[]>(
    saved.open.length ? saved.open : lista.flatMap(j => [j.id, ...j.items.filter(isFlow).map(f => f.id)]),
  );
  const [query, setQuery] = useState('');
  const [currentId, setCurrentId] = useState(firstReady?.id ?? '');

  const current = entries.find(e => e.id === currentId);
  const src = frameUrl(current?.storyId);

  // Notas para desenvolvimento: começam escondidas (a visualização padrão é a do produto, sem comentários) e valem para qualquer tela aberta
  const [verNotas, setVerNotas] = useState(false);
  const [notaAberta, setNotaAberta] = useState<string | null>(null);
  const [quadroCarregado, setQuadroCarregado] = useState(0);
  const quadro = useRef<HTMLIFrameElement>(null);
  const marcadores = useMemo(() => marcadoresDaTela(current?.storyId, notasDev), [current?.storyId]);
  const notasDestaTela = useMemo(() => notasDaTela(marcadores), [marcadores]);
  const notaAtual = notasDestaTela.find(n => n.id === notaAberta);

  useEffect(() => {
    if (!verNotas || !quadro.current) return;
    return mostrarNotasNoQuadro(quadro.current, marcadores, setNotaAberta);
  }, [verNotas, marcadores, quadroCarregado, device]);
  // ao desligar as notas, ou ao trocar de tela sem a nota aberta, o comentário some
  useEffect(() => { if (!verNotas || !notasDestaTela.some(n => n.id === notaAberta)) setNotaAberta(null); }, [verNotas, notasDestaTela, notaAberta]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ open, collapsed, device, versao, zoom })); } catch { /* sem storage */ }
  }, [open, collapsed, device, versao, zoom]);

  useLayoutEffect(() => {
    const el = area.current;
    if (!el || device !== 'mobile' || zoom !== 'ajustar') { setEscala(1); return; }
    const calcular = () => {
      const quadroEl = el.querySelector<HTMLElement>('iframe');
      if (!quadroEl) return;
      const cs = getComputedStyle(el);
      const livre = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      setEscala(Math.max(0.3, Math.min(1, livre / quadroEl.offsetHeight)));
    };
    calcular();
    const ob = new ResizeObserver(calcular);
    ob.observe(el);
    return () => ob.disconnect();
  }, [device, zoom, src]);

  // trocar de versão abre o mapa dela e a primeira tela pronta; a versão 1 e a 2 não compartilham telas de preenchimento
  const trocarVersao = (nova: Versao) => {
    if (nova === versao) return;
    const js = (VERSOES.find(x => x.id === nova) ?? VERSOES[0]).journeys;
    const primeira = flatten(js).find(e => e.storyId);
    setVersao(nova);
    setOpen(js.flatMap(j => [j.id, ...j.items.filter(isFlow).map(f => f.id)]));
    setCurrentId(primeira?.id ?? '');
    setQuery('');
  };

  // Uma tela do protótipo pode pedir para abrir outra (ex.: o botão da página inicial leva ao formulário).
  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin || ev.data?.source !== 'prototype-nav') return;
      const hit = entries.find(e => e.storyId === ev.data.storyId);
      if (hit) setCurrentId(hit.id);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [entries]);

  // Expande a árvore até o item ativo.
  useEffect(() => {
    const groups = entries.find(e => e.id === currentId)?.groups ?? [];
    setOpen(o => (groups.every(g => o.includes(g)) ? o : [...new Set([...o, ...groups])]));
  }, [currentId, entries]);

  const toggle = (id: string) => setOpen(o => (o.includes(id) ? o.filter(x => x !== id) : [...o, id]));
  const matches = (label: string) => !query.trim() || label.toLowerCase().includes(query.trim().toLowerCase());

  const item = (id: string, label: string, variant = false, extra?: ReactNode) => {
    const e = entries.find(x => x.id === id)!;
    if (!matches(label)) return null;
    const ready = !!e.storyId;
    return (
      <div key={id} className={cx(styles.item, variant && styles.itemVariant, currentId === id && styles.itemActive, !ready && styles.itemSoon)}>
        <button
          type="button"
          className={styles.itemLabel}
          disabled={!ready}
          aria-current={currentId === id ? 'page' : undefined}
          onClick={() => setCurrentId(id)}
        >
          {label}
        </button>
        {!ready && <span className={styles.soon}>Em breve</span>}
        {extra}
      </div>
    );
  };

  const screen = (s: ScreenNode) => {
    const hasVariants = !!s.variants?.length;
    const key = `v:${s.id}`;
    const expanded = open.includes(key);
    return (
      <div key={s.id}>
        {item(s.id, s.label, false, hasVariants && (
          <button
            type="button"
            className={styles.variantToggle}
            aria-expanded={expanded}
            aria-label={`Variantes de ${s.label}`}
            onClick={() => toggle(key)}
          >
            <ChevronRight size={14} aria-hidden="true" className={cx(styles.chevron, expanded && styles.chevronOpen)} />
          </button>
        ))}
        {hasVariants && expanded && <div className={styles.variants}>{s.variants!.map(v => item(v.id, v.label, true))}</div>}
      </div>
    );
  };

  const group = (id: string, label: string, icon: ReactNode, children: ReactNode, flow: boolean) => (
    <div key={id} className={flow ? styles.flow : styles.journey}>
      <button type="button" className={styles.groupHeader} aria-expanded={open.includes(id)} onClick={() => toggle(id)}>
        <ChevronRight size={12} aria-hidden="true" className={cx(styles.chevron, open.includes(id) && styles.chevronOpen)} />
        {icon}
        <span>{label}</span>
      </button>
      {open.includes(id) && <div className={flow ? styles.flowBody : styles.groupBody}>{children}</div>}
    </div>
  );

  return (
    <div className={cx(styles.root, collapsed && styles.collapsed)}>
      <aside className={styles.sidebar} id="pn-sidebar" aria-hidden={collapsed || undefined}>
        <div className={styles.sidebarHeader}>
          <div className={styles.brand}>
            <Route size={16} aria-hidden="true" />
            <span>Navegador de Protótipo</span>
          </div>

          <label className={styles.versao}>
            <span>Versão do fluxo</span>
            <select value={versao} onChange={e => trocarVersao(e.target.value as Versao)}>
              {VERSOES.map(x => <option key={x.id} value={x.id}>{x.label}</option>)}
            </select>
          </label>

          <div className={styles.deviceSwitch} role="group" aria-label="Alternar dispositivo">
            {DEVICES.map(d => (
              <button
                key={d.id}
                type="button"
                className={cx(styles.deviceBtn, device === d.id && styles.deviceBtnActive)}
                aria-pressed={device === d.id}
                onClick={() => setDevice(d.id)}
              >
                {d.icon} {d.label}
              </button>
            ))}
          </div>

          <label className={styles.search}>
            <Search size={14} aria-hidden="true" />
            <input
              type="text"
              placeholder="Buscar tela..."
              autoComplete="off"
              aria-label="Buscar tela"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </label>
        </div>

        <nav className={styles.tree} aria-label="Telas do protótipo">
          {lista.map(j => group(j.id, j.label, <Route size={14} aria-hidden="true" />, j.items.map(n =>
            isFlow(n)
              ? group(n.id, n.label, <GitBranch size={14} aria-hidden="true" />, n.screens.map(screen), true)
              : screen(n)), false))}
        </nav>
      </aside>

      <button
        type="button"
        className={styles.sidebarToggle}
        aria-controls="pn-sidebar"
        aria-expanded={!collapsed}
        aria-label={collapsed ? 'Expandir navegador' : 'Recolher navegador'}
        onClick={() => setCollapsed(c => !c)}
      >
        {collapsed ? <ChevronRight size={14} aria-hidden="true" /> : <ChevronLeft size={14} aria-hidden="true" />}
      </button>

      <main className={styles.viewport}>
        <div className={styles.topbar}>
          <span className={styles.current}>{current ? `${current.trail} / ${current.label}` : '-'}</span>
          {device === 'mobile' && (
            <div className={styles.zoom}>
              <div className={styles.zoomSwitch} role="group" aria-label="Zoom da prévia do celular">
                <button type="button" className={cx(styles.notasBtn, zoom === 'ajustar' && styles.notasBtnActive)} aria-pressed={zoom === 'ajustar'} onClick={() => setZoom('ajustar')}>Ajustar à tela</button>
                <button type="button" className={cx(styles.notasBtn, zoom === 'real' && styles.notasBtnActive)} aria-pressed={zoom === 'real'} onClick={() => setZoom('real')}>100%</button>
              </div>
              {zoom === 'ajustar' && (
                <span className={styles.zoomAviso} role="status"><Info size={12} aria-hidden="true" /> {Math.round(escala * 100)}% · não é o tamanho real</span>
              )}
            </div>
          )}
          <div className={styles.notasSwitch} role="group" aria-label="Notas para desenvolvimento">
            <button type="button" className={cx(styles.notasBtn, !verNotas && styles.notasBtnActive)} aria-pressed={!verNotas} onClick={() => setVerNotas(false)}>Ocultar notas</button>
            <button type="button" className={cx(styles.notasBtn, verNotas && styles.notasBtnActive)} aria-pressed={verNotas} onClick={() => setVerNotas(true)}>
              <MessageSquareCode size={14} aria-hidden="true" /> Ver notas{verNotas && notasDestaTela.length > 0 ? ` (${notasDestaTela.length})` : ''}
            </button>
          </div>
          {src && (
            <a className={styles.openRaw} href={src} target="_blank" rel="noopener noreferrer">
              Abrir em nova aba <ExternalLink size={12} aria-hidden="true" />
            </a>
          )}
        </div>
        <div ref={area} className={styles.frameWrap} data-device={device}>
          {src
            ? (
              <div className={styles.escala} style={{ '--escala': escala } as CSSProperties}>
                <iframe key={`${src}-${device}`} ref={quadro} className={styles.frame} title="Prévia da tela" src={src} onLoad={() => { if (device === 'mobile') esconderBarrasDeRolagem(quadro.current); setQuadroCarregado(n => n + 1); }} />
              </div>
            )
            : <p className={styles.empty}>Escolha uma tela no menu.</p>}
        </div>
        {verNotas && notaAtual && (
          <aside className={styles.nota} role="region" aria-label="Nota para desenvolvimento">
            <div className={styles.notaTopo}>
              <span className={styles.notaTag}><MessageSquareCode size={12} aria-hidden="true" /> Nota para desenvolvimento</span>
              <button type="button" className={styles.notaFechar} aria-label="Fechar nota" onClick={() => setNotaAberta(null)}><X size={14} aria-hidden="true" /></button>
            </div>
            <h2 className={styles.notaTitulo}>{notaAtual.titulo}</h2>
            <p className={styles.notaTexto}>{notaAtual.texto}</p>
            <p className={styles.notaAviso}>Esta observação não aparece para quem usa o produto.</p>
            {notasDestaTela.length > 1 && (
              <div className={styles.notaOutras} role="group" aria-label="Outras notas desta tela">
                {notasDestaTela.filter(n => n.id !== notaAtual.id).map(n => <button key={n.id} type="button" onClick={() => setNotaAberta(n.id)}>{n.titulo}</button>)}
              </div>
            )}
          </aside>
        )}
      </main>
    </div>
  );
}
