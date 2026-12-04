import React from 'react';
import {AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, spring, staticFile, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Montserrat';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {
  CameraCard,
  type LayoutCamera,
  type Retangulo,
  layoutCard,
  layoutCheio,
  misturarLayouts,
  painelEntrando,
  painelSaindo,
} from '../../_shared/split-vertical';
// Infra genérica (tempo em segundos do master e efeitos sonoros); o visual é do Chamada Azul, definido aqui.
import {Efeitos, type Som, Trecho, VOLUME_SOM, clamp, suave, useQuadro, useT} from '../../estilos/lima-black';
import {PALAVRAS} from './palavras';

// 008.ADvVenda004 — "Passando aqui": lembrete do fim da Black Friday (06/12) das formações
// Comunidade SQL Server Expert (DP-300) e SQL IA Expert (DP-800). Estilo Chamada Azul + efeitos sonoros baixos.
// Plano: projetos/008.ADvVenda004/plano.md. Peças próprias: carrossel em órbita (DP-300) e rede de IA (DP-800).

const {fontFamily} = loadFont('normal', {weights: ['600', '700', '800', '900'], subsets: ['latin', 'latin-ext']});

export const FPS = 60;
export const DURACAO = 3081; // quadros do master (51,339 s)
export const W = 1080;
export const H = 1920;
export const WQ = 1080;
export const HQ = 1080;

const PASTA = '008.ADvVenda004';
const MASTER = staticFile(`${PASTA}/video/ADv Venda 004 Passando aqui.mp4`);
const img = (nome: string) => staticFile(`${PASTA}/prints/${nome}`);

const COR = {fundo: '#0A0A0A', azul: '#2EA3F2', azulClaro: '#9ED8FF', amarelo: '#F5B800', branco: '#FFFFFF', cinza: '#9AA4AE'};
const VEU = 'rgba(10,10,10,.84)';
const SOMBRA_TEXTO = '0 8px 30px rgba(0,0,0,.7)';

const CARDS300 = [
  'DP-300 - 01 Certificacao',
  'DP-300 - 02 Curso SQL Server On Premise',
  'DP-300 - 03 Curso Azure Infraestrutura',
  'DP-300 - 04 Curso Azure SQL Server',
  'DP-300 - 05 Curso Linguagem SQL',
  'DP-300 - 06 Curso Query Tuning',
  'DP-300 - 07 Curso Integration Services Pro',
  'DP-300 - 08 Workshops',
].map((n) => img(`${n}.png`));
const CARDS800 = [
  'DP-800 - 01 Certificacao',
  'DP-800 - 02 Introdução ao SQL Server',
  'DP-800 - 03 Curso Linguagem SQL',
  'DP-800 - 04 Curso Desenvolvimento de Banco de Dados',
  'DP-800 - 05 Curso IA no SQL Server',
  'DP-800 - 06 Curso IA no Azure',
  'DP-800 - 07 Workshops',
].map((n) => img(`${n}.png`));
const PROPORCAO_CARD = 0.69; // largura / altura (≈ 393 × 567)

// Zona do rosto medida em projetos/008.ADvVenda004/frames/sheet_rosto.jpg (52 quadros, 1 por segundo).
// União do close (0–9,77 s) e do plano aberto (9,77 s →).
const MW = 1080;
const MH = 1920;
const ROSTO: ZonaRosto = {x0: 260, y0: 400, x1: 830, y1: 1180};

const rampa = (t: number, a: number, b: number, z0: number, z1: number) => interpolate(t, [a, b], [z0, z1], {...clamp, easing: suave});
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
type Rect = {x: number; y: number; w: number; h: number};
const mixRect = (a: Rect, b: Rect, p: number): Rect => ({x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), w: mix(a.w, b.w, p), h: mix(a.h, b.h, p)});

// ---------- Cenas da câmera ----------
// O único corte da gravação (9,77 s) vira troca de cenário. As telas cheias (Black Friday, carrossel, rede)
// cobrem a câmera; por baixo dela a câmera já se move para o layout seguinte.
type Tipo = 'cheio' | 'split';
type Cena = {ini: number; fim: number; tipo: Tipo; trans: number; zoom?: (t: number) => number};
const CENAS: Cena[] = [
  {ini: 0, fim: 2.0, tipo: 'cheio', trans: 0, zoom: (t) => rampa(t, 0, 2.0, 1, 1.03)}, // 0 · abertura MCT
  {ini: 2.0, fim: 5.12, tipo: 'split', trans: 0.9}, // 1 · domingo 06 dezembro
  {ini: 5.12, fim: 9.77, tipo: 'cheio', trans: 0.8, zoom: (t) => (t < 6.46 ? 1 : 1.06)}, // 2 · terminam as condições (+ BF em tela cheia)
  {ini: 9.77, fim: 12.3, tipo: 'cheio', trans: 0, zoom: (t) => rampa(t, 9.77, 12.3, 1, 1.05)}, // 3 · corte → ofertas especiais
  {ini: 12.3, fim: 15.28, tipo: 'split', trans: 0.9}, // 4 · duas formações completas
  {ini: 15.28, fim: 20.1, tipo: 'cheio', trans: 0.6, zoom: () => 1.1}, // 5 · "A formação" (+ carrossel em tela cheia)
  {ini: 20.1, fim: 26.84, tipo: 'split', trans: 1.0}, // 6 · carrossel no painel
  {ini: 26.84, fim: 31.8, tipo: 'cheio', trans: 0.8, zoom: (t) => rampa(t, 26.84, 28.2, 1, 1.12)}, // 7 · "nova" (+ rede em tela cheia)
  {ini: 31.8, fim: 41.0, tipo: 'split', trans: 1.0}, // 8 · rede no painel
  {ini: 41.0, fim: 44.3, tipo: 'cheio', trans: 0.8, zoom: (t) => (t < 41.94 ? 1 : 1.06)}, // 9 · condições exclusivas (+ BF)
  {ini: 44.3, fim: 46.18, tipo: 'split', trans: 0.9}, // 10 · domingo 06 dezembro de novo
  {ini: 46.18, fim: 49.9, tipo: 'cheio', trans: 0.8, zoom: () => 1}, // 11 · CTA
  {ini: 49.9, fim: 99, tipo: 'cheio', trans: 0, zoom: (t) => rampa(t, 49.9, 51.3, 1, 1.04)}, // 12 · fecho
];
const IDX = {data1: 1, duas: 4, carrossel: 6, rede: 8, data2: 10} as const;

// ---------- Geometria por formato ----------
type Geo = {
  W: number;
  H: number;
  k: number;
  cheio: (zoom: number) => LayoutCamera;
  split: LayoutCamera;
  zoom: (z: number) => number;
  painel: Retangulo;
  palcoCheio: Rect; // onde o palco das telas cheias se encaixa
  tituloCheioY: number;
  topo: number; // títulos e chips sobre a câmera cheia
  peito: number; // pílulas abaixo do queixo
  legenda: {cheio: {top: number; left: number; right: number}; split: {top: number; left: number; right: number}; tamanho: number};
  mctY: number;
  selosFecho: {h: number; y: number; x300: number; x800: number};
  seta: {de: [number, number]; para: [number, number]};
  ocultaLegenda: [number, number][];
};

const OCULTA_LEGENDA: [number, number][] = [
  [7.4, 9.77], // Black Friday (a tela repete a fala)
  [16.18, 20.6], // cards DP-300 voando pela tela inteira
  [28.32, 32.3], // cards DP-800 saindo do núcleo
  [43.26, 44.3], // Black Friday
];

const PAINEL_V: Retangulo = {x: 30, y: 230, w: 1020, h: 640, r: 32};
const CARD_V: Retangulo = {x: 30, y: 1000, w: 1020, h: 880, r: 36};
const VERTICAL: Geo = {
  W,
  H,
  k: 1,
  cheio: (zoom) => layoutCheio(MW, MH, ROSTO, zoom),
  split: layoutCard(CARD_V, ROSTO, MW, MH),
  zoom: (z) => z,
  painel: PAINEL_V,
  palcoCheio: {x: 0, y: 420, w: 1080, h: 1140},
  tituloCheioY: 220,
  topo: 250,
  peito: 1190,
  legenda: {cheio: {top: 1400, left: 50, right: 50}, split: {top: 893, left: 50, right: 50}, tamanho: 58},
  mctY: 1170,
  selosFecho: {h: 270, y: 1100, x300: 540 - 150, x800: 540 + 150},
  seta: {de: [540, 1530], para: [540, 1860]},
  ocultaLegenda: OCULTA_LEGENDA,
};

// Quadrado: janela do master a partir de y 300 (rosto em y 100–880). Split lado a lado.
const JANELA_Y = 300;
const PAINEL_Q: Retangulo = {x: 30, y: 30, w: 640, h: 860, r: 28};
const CARD_Q: Retangulo = {x: 690, y: 30, w: 360, h: 1020, r: 32};
const QUADRADO: Geo = {
  W: WQ,
  H: HQ,
  k: 0.72,
  cheio: (zoom) => {
    const cx = (ROSTO.x0 + ROSTO.x1) / 2;
    const cy = (ROSTO.y0 + ROSTO.y1) / 2;
    const x = Math.min(0, Math.max(WQ - MW * zoom, cx - cx * zoom));
    const y = Math.min(0, Math.max(HQ - MH * zoom, cy - JANELA_Y - cy * zoom));
    return {card: {x: 0, y: 0, w: WQ, h: HQ, r: 0}, video: {x, y, scale: zoom}};
  },
  split: layoutCard(CARD_Q, ROSTO, MW, MH),
  zoom: (z) => 1 + (z - 1) * 0.6, // o rosto já está grande no quadrado: punch-ins mais leves
  painel: PAINEL_Q,
  palcoCheio: {x: 40, y: 150, w: 1000, h: 910},
  tituloCheioY: 22,
  topo: 22,
  peito: 850,
  legenda: {cheio: {top: 958, left: 40, right: 40}, split: {top: 905, left: 30, right: 410}, tamanho: 42},
  mctY: 875,
  selosFecho: {h: 220, y: 300, x300: 150, x800: 930},
  seta: {de: [965, 850], para: [1010, 1050]},
  ocultaLegenda: [[0, 2.6], ...OCULTA_LEGENDA],
};

const GeoCtx = React.createContext<Geo>(VERTICAL);
const useGeo = () => React.useContext(GeoCtx);

const layoutDe = (g: Geo, c: Cena, t: number): LayoutCamera => (c.tipo === 'split' ? g.split : g.cheio(g.zoom(c.zoom ? c.zoom(t) : 1)));

const estado = (g: Geo, t: number) => {
  const i = Math.max(0, CENAS.findIndex((c) => t >= c.ini && t < c.fim));
  const c = CENAS[i];
  const p = c.trans > 0 && i > 0 ? interpolate(t, [c.ini, c.ini + c.trans], [0, 1], {...clamp, easing: suave}) : 1;
  const layout = p < 1 ? misturarLayouts(layoutDe(g, CENAS[i - 1], c.ini), layoutDe(g, c, t), p) : layoutDe(g, c, t);
  const div = (k: Tipo) => (k === 'cheio' ? 0 : 1);
  const dividido = i > 0 ? div(CENAS[i - 1].tipo) + (div(c.tipo) - div(CENAS[i - 1].tipo)) * p : 0;
  return {i, p, layout, dividido};
};

const progresso = (t: number, indice: number) => {
  const c = CENAS[indice];
  return interpolate(t, [c.ini, c.ini + c.trans], [0, 1], {...clamp, easing: suave});
};

// ---------- Peças do Chamada Azul ----------
const useMola = (t0: number, t1 = 999, saida = 0.2) => {
  const frame = useQuadro();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const s = spring({frame: frame - t0 * fps, fps, config: {damping: 15, stiffness: 170}});
  const out = interpolate(t, [t1, t1 + saida], [1, 0], clamp);
  return {s, op: Math.min(1, s * 1.4) * out, ativo: t >= t0 && t <= t1 + saida};
};

const Pilula: React.FC<{
  t0: number;
  t1?: number;
  x: number;
  y: number;
  fundo?: string;
  cor?: string;
  tamanho?: number;
  rot?: number;
  borda?: string;
  children: React.ReactNode;
}> = ({t0, t1, x, y, fundo = COR.azul, cor = COR.branco, tamanho = 44, rot = 0, borda, children}) => {
  const {s, op, ativo} = useMola(t0, t1);
  if (!ativo) return null;
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y,
        transform: `translateX(-50%) translateY(${(1 - s) * 30}px) scale(${0.85 + 0.15 * s}) rotate(${rot}deg)`,
        opacity: op, background: fundo, color: cor, fontWeight: 800, fontSize: tamanho, lineHeight: 1.15,
        padding: `${tamanho * 0.3}px ${tamanho * 0.65}px`, borderRadius: 999, whiteSpace: 'nowrap',
        boxShadow: '0 12px 40px rgba(0,0,0,.45)', border: borda ? `3px solid ${borda}` : undefined, letterSpacing: 1,
      }}
    >
      {children}
    </div>
  );
};

// Título numa caixa escura com contorno azul (o fundo da gravação é claro).
const Titulo: React.FC<{t0: number; t1?: number; top: number; tamanho?: number; cor?: string; children: React.ReactNode}> = ({
  t0, t1, top, tamanho = 76, cor = COR.azul, children,
}) => {
  const m = useMola(t0, t1);
  if (!m.ativo) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', opacity: m.op, transform: `scale(${0.8 + 0.2 * m.s})`}}>
      <div
        style={{
          background: VEU, color: COR.branco, fontWeight: 800, fontSize: tamanho, lineHeight: 1, padding: `${tamanho * 0.28}px ${tamanho * 0.45}px`,
          borderRadius: tamanho * 0.32, whiteSpace: 'nowrap', boxShadow: '0 16px 50px rgba(0,0,0,.45)', border: `3px solid ${cor}`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

const Aparece: React.FC<{t0: number; children: React.ReactNode; cor?: string}> = ({t0, children, cor}) => {
  const m = useMola(t0);
  if (!m.ativo) return null;
  return <span style={{display: 'inline-block', color: cor, opacity: m.op, transform: `translateY(${(1 - m.s) * 24}px)`}}>{children}</span>;
};

// Selos DP sem fundo (PNG transparente), recortados pela área visível medida no canal alfa:
// os dois saem com a mesma altura. Brilho azul pulsando (padrão aprovado no 001.ADv004).
const SELOS = {
  dp300: {src: 'Dp-300.png', x0: 18, y0: 9, x1: 510, y1: 516},
  dp800: {src: 'DP-800.png', x0: 8, y0: 17, x1: 508, y1: 507},
} as const;
const LADO_PNG = 525;
const larguraSelo = (qual: keyof typeof SELOS, h: number) => ((SELOS[qual].x1 - SELOS[qual].x0) * h) / (SELOS[qual].y1 - SELOS[qual].y0);
const pulso = (t: number, desde: number) => (t >= desde ? 0.5 + 0.5 * Math.sin((t - desde) * Math.PI * 1.4) : 0);

const Selo: React.FC<{t0: number; t1?: number; cx: number; y: number; h: number; qual: keyof typeof SELOS; brilho?: number; extra?: number}> = ({
  t0, t1, cx, y, h, qual, brilho = 0, extra = 1,
}) => {
  const {s, op, ativo} = useMola(t0, t1);
  if (!ativo) return null;
  const b = SELOS[qual];
  const esc = h / (b.y1 - b.y0);
  const w = larguraSelo(qual, h);
  return (
    <div
      style={{
        position: 'absolute', left: cx - w / 2, top: y, width: w, height: h, opacity: op,
        transform: `translateY(${(1 - s) * 40}px) scale(${(0.7 + 0.3 * s) * extra})`,
        filter: `drop-shadow(0 12px 22px rgba(0,0,0,.55)) drop-shadow(0 0 ${28 * brilho}px rgba(46,163,242,${0.9 * brilho}))`,
      }}
    >
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
        <Img src={img(b.src)} style={{position: 'absolute', left: -b.x0 * esc, top: -b.y0 * esc, width: LADO_PNG * esc, height: LADO_PNG * esc}} />
      </div>
    </div>
  );
};

const CardImg: React.FC<{src: string; hc: number; style: React.CSSProperties}> = ({src, hc, style}) => (
  <div style={{position: 'absolute', width: hc * PROPORCAO_CARD, height: hc, ...style}}>
    <Img
      src={src}
      style={{width: '100%', height: '100%', borderRadius: hc * 0.035, display: 'block', boxShadow: '0 18px 40px rgba(0,0,0,.6), 0 0 0 2px rgba(46,163,242,.55)'}}
    />
  </div>
);

// ---------- Quadro: tela cheia que encolhe para o painel do split ----------
// Um mesmo contêiner nasce em tela cheia (corte seco ou expandindo do centro), encolhe para o painel
// junto com a câmera (mesma curva e janela de tempo da cena split) e sai quando a câmera volta a encher a tela.
const FULL = (g: Geo): Rect => ({x: 0, y: 0, w: g.W, h: g.H});

type Fase = {q: number; quadro: Rect; palco: (w: number, h: number) => {x: number; y: number; s: number}};

const Quadro: React.FC<{
  de?: number; // início da fase em tela cheia (sem isso, o quadro já nasce painel)
  entrada?: 'corte' | 'expande';
  cenaSplit?: number; // índice da cena split em que vira painel
  fim?: number; // sem cenaSplit: sai em corte seco neste instante
  render: (f: Fase) => React.ReactNode;
}> = ({de, entrada = 'corte', cenaSplit, fim, render}) => {
  const g = useGeo();
  const t = useT();
  const P = g.painel;
  const soPainel = de === undefined;
  let vis = 1;
  let q = 1;
  if (cenaSplit !== undefined) {
    q = progresso(t, cenaSplit);
    const prox = CENAS[cenaSplit + 1];
    const pOut = interpolate(t, [prox.ini, prox.ini + prox.trans], [0, 1], {...clamp, easing: suave});
    if (t >= prox.ini) vis *= painelSaindo(pOut);
    if (soPainel) vis *= painelEntrando(q);
  }
  if (!soPainel && t < (cenaSplit !== undefined ? CENAS[cenaSplit].ini : 999)) q = 0;
  if (fim !== undefined && t >= fim) vis = 0;
  if (vis <= 0) return null;
  const f = soPainel || entrada === 'corte' ? 1 : interpolate(t, [de, de + 0.35], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const lado = 260 * g.k;
  const semente: Rect = {x: g.W / 2 - lado / 2, y: g.H / 2 - lado / 2, w: lado, h: lado};
  const cheio = mixRect(semente, FULL(g), f);
  const quadro = soPainel ? P : mixRect(cheio, P, q);
  const raio = soPainel ? P.r : mix(mix(lado / 2, 0, f), P.r, q);
  const alvoPalco = soPainel ? P : mixRect(mixRect(semente, g.palcoCheio, f), P, q);
  const palco = (w: number, h: number) => {
    const s = Math.min(alvoPalco.w / w, alvoPalco.h / h);
    return {s, x: alvoPalco.x + (alvoPalco.w - w * s) / 2, y: alvoPalco.y + (alvoPalco.h - h * s) / 2};
  };
  const desce = soPainel ? (1 - vis) * -40 : 0;
  return (
    <AbsoluteFill style={{opacity: vis, transform: `translateY(${desce}px)`}}>
      <div
        style={{
          position: 'absolute', left: quadro.x, top: quadro.y, width: quadro.w, height: quadro.h, borderRadius: raio, overflow: 'hidden',
          background: `radial-gradient(circle at 50% 35%, #0f2a40, ${COR.fundo} 70%)`,
          boxShadow: q > 0.5 || soPainel ? '0 24px 70px rgba(0,0,0,.6), 0 0 0 2px rgba(46,163,242,.35)' : 'none',
        }}
      />
      {render({q, quadro, palco})}
    </AbsoluteFill>
  );
};

// Conteúdo desenhado num palco de tamanho fixo, encaixado (contain) no alvo do quadro.
const Palco: React.FC<{f: Fase; w: number; h: number; children: React.ReactNode}> = ({f, w, h, children}) => {
  const {x, y, s} = f.palco(w, h);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transformOrigin: '0 0', transform: `scale(${s})`}}>
      {children}
    </div>
  );
};

// Pílula na base do painel (coordenadas da tela), só na fase painel.
const PilulaPainel: React.FC<{f: Fase; t0: number; t1?: number; children: React.ReactNode; tamanho?: number}> = ({f, t0, t1, children, tamanho = 40}) => {
  const g = useGeo();
  const P = g.painel;
  const k = g === QUADRADO ? 0.64 : 1;
  return (
    <div style={{opacity: interpolate(f.q, [0.8, 1], [0, 1], clamp)}}>
      <Pilula t0={t0} t1={t1} x={P.x + P.w / 2} y={P.y + P.h - (tamanho * k * 1.6 + 26)} tamanho={tamanho * k}>
        {children}
      </Pilula>
    </div>
  );
};

const TituloPainel: React.FC<{f: Fase; children: React.ReactNode}> = ({f, children}) => {
  const g = useGeo();
  const P = g.painel;
  const op = interpolate(f.q, [0.75, 1], [0, 1], clamp);
  if (op <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute', left: P.x, width: P.w, top: P.y + 20, textAlign: 'center', opacity: op, color: COR.branco, fontWeight: 800,
        fontSize: 34 * (g === QUADRADO ? 0.85 : 1), letterSpacing: 3, textShadow: SOMBRA_TEXTO, whiteSpace: 'nowrap',
      }}
    >
      {children}
    </div>
  );
};

const TituloCheio: React.FC<{f: Fase; t0: number; rotulo: string; titulo: React.ReactNode; tTitulo: number}> = ({f, t0, rotulo, titulo, tTitulo}) => {
  const g = useGeo();
  const op = interpolate(f.q, [0, 0.3], [1, 0], clamp);
  const m = useMola(t0);
  if (op <= 0) return null;
  return (
    <div style={{opacity: op}}>
      {m.ativo && (
        <div
          style={{
            position: 'absolute', left: 0, right: 0, top: g.tituloCheioY, textAlign: 'center', color: COR.cinza, fontWeight: 700, fontSize: 40 * g.k,
            letterSpacing: 6 * g.k, opacity: m.op, textTransform: 'uppercase',
          }}
        >
          {rotulo}
        </div>
      )}
      <Titulo t0={tTitulo} top={g.tituloCheioY + 60 * g.k} tamanho={76 * g.k}>
        {titulo}
      </Titulo>
    </div>
  );
};

// ---------- Conteúdos dos painéis ----------
const Data: React.FC<{f: Fase; topo: React.ReactNode; tTopo: number; t06: number; tMes: number; extra?: {t0: number; texto: string}; tamTopo?: number}> = ({
  f, topo, tTopo, t06, tMes, extra, tamTopo = 100,
}) => {
  const t = useT();
  const a = useMola(tTopo);
  const b = useMola(t06);
  const c = useMola(tMes);
  const e = useMola(extra?.t0 ?? 999);
  const brilho = pulso(t, t06);
  return (
    <Palco f={f} w={1080} h={680}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 30 + (100 - tamTopo) / 2, textAlign: 'center', color: COR.branco, fontWeight: 800, fontSize: tamTopo, letterSpacing: 6, whiteSpace: 'nowrap', opacity: a.op, transform: `translateY(${(1 - a.s) * 30}px)`}}>
        {topo}
      </div>
      <div
        style={{
          position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', color: COR.azul, fontWeight: 900, fontSize: 330, lineHeight: 1.1,
          opacity: b.op, transform: `scale(${0.6 + 0.4 * b.s})`, textShadow: `0 0 ${30 + 40 * brilho}px rgba(46,163,242,.75)`,
        }}
      >
        06
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', color: COR.branco, fontWeight: 800, fontSize: 96, letterSpacing: interpolate(c.s, [0, 1], [40, 14]), opacity: c.op}}>
        DEZEMBRO
      </div>
      {extra && e.ativo && (
        <div
          style={{
            position: 'absolute', left: 775, top: 330, background: COR.azul, color: COR.branco, fontWeight: 800, fontSize: 34, padding: '10px 26px',
            borderRadius: 999, transform: `rotate(-8deg) scale(${0.6 + 0.4 * e.s})`, opacity: e.op, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(0,0,0,.5)',
          }}
        >
          {extra.texto}
        </div>
      )}
    </Palco>
  );
};

const DuasFormacoes: React.FC<{f: Fase}> = ({f}) => {
  const t = useT();
  const n = useMola(12.96);
  const a = useMola(13.34);
  const c = useMola(14.3);
  const brilho = pulso(t, 13.34);
  return (
    <Palco f={f} w={1080} h={680}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 10, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 40}}>
        <div
          style={{
            fontWeight: 900, fontSize: 300, lineHeight: 1, color: 'transparent', WebkitTextStroke: `10px ${COR.azul}`, opacity: n.op,
            transform: `scale(${0.5 + 0.5 * n.s})`, filter: 'drop-shadow(0 0 24px rgba(46,163,242,.7))',
          }}
        >
          2
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 6}}>
          <div style={{color: COR.branco, fontWeight: 800, fontSize: 96, opacity: a.op, transform: `translateX(${(1 - a.s) * 40}px)`}}>FORMAÇÕES</div>
          <div style={{color: COR.azul, fontWeight: 800, fontSize: 96, opacity: c.op, transform: `translateX(${(1 - c.s) * 40}px)`}}>COMPLETAS</div>
        </div>
      </div>
      <Selo t0={13.34} cx={540 - 170} y={360} h={250} qual="dp300" brilho={brilho} />
      <Selo t0={13.34} cx={540 + 170} y={360} h={250} qual="dp800" brilho={brilho} />
    </Palco>
  );
};

// Black Friday em tela cheia: letras batendo uma a uma.
const LetrasBatendo: React.FC<{texto: string; t0: number; passo?: number; cor: string; tamanho: number}> = ({texto, t0, passo = 0.035, cor, tamanho}) => {
  const frame = useQuadro();
  const {fps} = useVideoConfig();
  return (
    <div style={{display: 'flex', justifyContent: 'center'}}>
      {texto.split('').map((l, i) => {
        const ti = t0 + i * passo;
        const s = spring({frame: frame - ti * fps, fps, config: {damping: 13, stiffness: 260}});
        return (
          <span key={i} style={{display: 'inline-block', color: cor, fontWeight: 900, fontSize: tamanho, lineHeight: 1, opacity: Math.min(1, s * 2), transform: `scale(${2.2 - 1.2 * s})`}}>
            {l}
          </span>
        );
      })}
    </div>
  );
};

const BlackFriday: React.FC<{f: Fase; tBlack: number; tFriday: number; embaixo: React.ReactNode; sai?: number}> = ({f, tBlack, tFriday, embaixo}) => {
  const op = interpolate(f.q, [0, 0.35], [1, 0], clamp);
  if (op <= 0) return null;
  return (
    <div style={{opacity: op}}>
      <Palco f={f} w={1080} h={1080}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 230, textShadow: '0 0 60px rgba(46,163,242,.35)'}}>
          <LetrasBatendo texto="BLACK" t0={tBlack} cor={COR.branco} tamanho={230} />
          <LetrasBatendo texto="FRIDAY" t0={tFriday} cor={COR.azul} tamanho={230} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 760, display: 'flex', justifyContent: 'center', gap: 24, fontWeight: 800, fontSize: 70, color: COR.branco, letterSpacing: 4}}>
          {embaixo}
        </div>
      </Palco>
    </div>
  );
};

// ---------- DP-300: carrossel em órbita ----------
// Os 8 cards entram em ordem, um a cada 0,42 s, voando em espiral de fora da tela até a frente do anel;
// o anel gira um lugar por chegada, então cada card novo pousa na frente. Em "certificação" os cards
// mergulham no selo DP-300.
const ORB = {t0: 16.4, passo: 0.42, voo: 0.75, cx: 540, cy: 540, R: 400, ry: 110, hc: 360, implode: 24.76, dp: 25.6};

const Carrossel: React.FC<{f: Fase}> = ({f}) => {
  const t = useT();
  const N = CARDS300.length;
  const t00 = ORB.t0 + ORB.voo;
  const ult = t00 + (N - 1) * ORB.passo;
  const lugares = t < ult ? (t - t00) / ORB.passo : (ult - t00) / ORB.passo + (t - ult) / 0.9;
  const giro = (-lugares * 2 * Math.PI) / N;
  const k = interpolate(t, [ORB.implode, ORB.implode + 0.6], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const impacto = spring({frame: Math.round((t - ORB.dp) * FPS), fps: FPS, config: {damping: 9, stiffness: 180}});
  const extra = 1 + 0.15 * k + (t >= ORB.dp ? 0.12 * impacto : 0);
  const wc = ORB.hc * PROPORCAO_CARD;
  const seloH = 300;
  return (
    <>
      <Palco f={f} w={1080} h={1080}>
        <div style={{position: 'absolute', inset: 0, isolation: 'isolate'}}>
          <div style={{position: 'absolute', inset: 0, zIndex: 200}}>
            <Selo t0={16.25} cx={ORB.cx} y={ORB.cy - seloH / 2} h={seloH} qual="dp300" brilho={pulso(t, 16.25)} extra={extra} />
          </div>
          {CARDS300.map((src, i) => {
            const ti = ORB.t0 + i * ORB.passo;
            if (t < ti || k >= 1) return null;
            const p = interpolate(t, [ti, ti + ORB.voo], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
            const q = 1 - p;
            const th = (i * 2 * Math.PI) / N + giro;
            const z = Math.cos(th); // 1 = frente
            // voando em círculos: espiral de fora para dentro, achatando até virar o anel
            const phi = th + q * 2.5 * Math.PI;
            const r = ORB.R * (1 + q * 1.7) * (1 - k);
            const achata = ORB.ry / ORB.R + q * (1 - ORB.ry / ORB.R) * 0.7;
            const x = ORB.cx + r * Math.sin(phi);
            const y = ORB.cy + r * achata * Math.cos(phi);
            const escAnel = 0.62 + 0.38 * ((z + 1) / 2);
            const esc = (escAnel + 0.45 * q) * (1 - 0.8 * k);
            const luz = p < 1 ? 1 : 0.45 + 0.55 * ((z + 1) / 2);
            return (
              <CardImg
                key={src}
                src={src}
                hc={ORB.hc}
                style={{
                  left: x - wc / 2, top: y - ORB.hc / 2,
                  zIndex: p < 1 ? 400 + i : z < 0 ? Math.round(100 + z * 90) : Math.round(300 + z * 90),
                  transform: `perspective(1400px) rotateY(${-Math.sin(th) * 40 * p}deg) rotate(${q * 40}deg) scale(${esc})`,
                  filter: `brightness(${luz})${p < 1 ? ` drop-shadow(0 0 ${30 * q}px rgba(46,163,242,.9))` : ''}`,
                  opacity: Math.min(1, p * 4) * (1 - k),
                }}
              />
            );
          })}
        </div>
      </Palco>
      <TituloCheio f={f} t0={16.18} rotulo="Formação Comunidade" tTitulo={16.88} titulo={<>SQL SERVER <span style={{color: COR.azul}}>EXPERT</span></>} />
      <TituloPainel f={f}>COMUNIDADE SQL SERVER EXPERT</TituloPainel>
      <PilulaPainel f={f} t0={20.1} t1={24.7}>
        ADMINISTRAÇÃO DE BANCO DE DADOS
      </PilulaPainel>
      <PilulaPainel f={f} t0={ORB.dp} tamanho={46}>
        CERTIFICAÇÃO DP-300
      </PilulaPainel>
    </>
  );
};

// ---------- DP-800: rede de IA ----------
// O selo DP-800 é o núcleo; os 7 cards saem de dentro dele, em ordem, e pousam numa constelação ligada
// por linhas azuis com pulsos de luz correndo (sinapses). Em "certificação" tudo volta ao núcleo.
const REDE = {t0: 29.12, passo: 0.4, voo: 0.6, cx: 540, cy: 560, rx: 400, ry: 300, hc: 230, colapso: 38.96, dp: 39.54};
const posRede = (i: number): [number, number] => {
  const a = (i * 2 * Math.PI) / CARDS800.length;
  return [REDE.cx + REDE.rx * Math.sin(a), REDE.cy - REDE.ry * Math.cos(a)];
};

const Rede: React.FC<{f: Fase}> = ({f}) => {
  const t = useT();
  const k = interpolate(t, [REDE.colapso, REDE.colapso + 0.55], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const impacto = spring({frame: Math.round((t - REDE.dp) * FPS), fps: FPS, config: {damping: 9, stiffness: 180}});
  const extra = 1 + 0.2 * k + (t >= REDE.dp ? 0.12 * impacto : 0);
  const wc = REDE.hc * PROPORCAO_CARD;
  const seloH = 250;
  const chegada = (i: number) => REDE.t0 + i * REDE.passo;
  const pousado = (i: number) => interpolate(t, [chegada(i) + REDE.voo * 0.7, chegada(i) + REDE.voo + 0.25], [0, 1], clamp);
  const pos = CARDS800.map((_, i) => {
    const [fx, fy] = posRede(i);
    const flut = Math.sin(t * 2 + i * 1.3) * 7;
    return [mix(fx, REDE.cx, k), mix(fy + flut, REDE.cy, k)] as [number, number];
  });
  return (
    <>
      <Palco f={f} w={1080} h={1080}>
        {/* ondas saindo do núcleo */}
        {[0, 1, 2].map((j) => {
          const fase = ((t - 28.32) / 1.5 + j / 3) % 1;
          if (t < 28.32) return null;
          const r = 140 + fase * 380;
          return (
            <div
              key={j}
              style={{
                position: 'absolute', left: REDE.cx - r, top: REDE.cy - r, width: 2 * r, height: 2 * r, borderRadius: '50%',
                border: '3px solid rgba(46,163,242,.6)', opacity: (1 - fase) * 0.5 * (1 - k),
              }}
            />
          );
        })}
        <svg style={{position: 'absolute', inset: 0, overflow: 'visible'}} width={1080} height={1080}>
          {CARDS800.map((_, i) => {
            const v = pousado(i) * (1 - k);
            if (v <= 0) return null;
            const [x, y] = pos[i];
            const ant = i > 0 ? pos[i - 1] : null;
            const pulsoF = (t * 0.8 + i * 0.37) % 1;
            return (
              <g key={i}>
                <line x1={REDE.cx} y1={REDE.cy} x2={mix(REDE.cx, x, v)} y2={mix(REDE.cy, y, v)} stroke="rgba(46,163,242,.6)" strokeWidth={3} />
                {ant && pousado(i - 1) > 0 && <line x1={ant[0]} y1={ant[1]} x2={mix(ant[0], x, v)} y2={mix(ant[1], y, v)} stroke="rgba(46,163,242,.35)" strokeWidth={2} />}
                {i === CARDS800.length - 1 && v >= 1 && <line x1={x} y1={y} x2={pos[0][0]} y2={pos[0][1]} stroke="rgba(46,163,242,.35)" strokeWidth={2} />}
                {v >= 1 && (
                  <circle cx={mix(REDE.cx, x, pulsoF)} cy={mix(REDE.cy, y, pulsoF)} r={8} fill={COR.azulClaro} style={{filter: 'drop-shadow(0 0 10px #2EA3F2)'}} />
                )}
              </g>
            );
          })}
        </svg>
        {CARDS800.map((src, i) => {
          const ti = chegada(i);
          if (t < ti || k >= 1) return null;
          const p = interpolate(t, [ti, ti + REDE.voo], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
          const [fx, fy] = pos[i];
          // curva saindo do núcleo, com o ponto de controle deslocado para o lado (lados alternados)
          const mx = (REDE.cx + fx) / 2;
          const my = (REDE.cy + fy) / 2;
          const dx = fx - REDE.cx;
          const dy = fy - REDE.cy;
          const lado = i % 2 === 0 ? 1 : -1;
          const kx = mx - dy * 0.6 * lado;
          const ky = my + dx * 0.6 * lado;
          const q = 1 - p;
          const x = q * q * REDE.cx + 2 * q * p * kx + p * p * fx;
          const y = q * q * REDE.cy + 2 * q * p * ky + p * p * fy;
          return (
            <CardImg
              key={src}
              src={src}
              hc={REDE.hc}
              style={{
                left: x - wc / 2, top: y - REDE.hc / 2, zIndex: 10 + i,
                transform: `rotate(${q * 220 * lado}deg) scale(${(0.15 + 0.85 * p) * (1 - 0.85 * k)})`,
                filter: p < 1 ? `drop-shadow(0 0 ${36 * q}px rgba(46,163,242,.95))` : 'drop-shadow(0 0 12px rgba(46,163,242,.45))',
                opacity: Math.min(1, p * 5) * (1 - k),
              }}
            />
          );
        })}
        <div style={{position: 'absolute', inset: 0, zIndex: 100}}>
          <Selo t0={28.32} cx={REDE.cx} y={REDE.cy - seloH / 2} h={seloH} qual="dp800" brilho={pulso(t, 28.32)} extra={extra} />
        </div>
      </Palco>
      <TituloCheio f={f} t0={28.32} rotulo="Nova formação" tTitulo={29.12} titulo={<>SQL <span style={{color: COR.azul}}>IA</span> EXPERT</>} />
      <TituloPainel f={f}>SQL IA EXPERT</TituloPainel>
      <PilulaPainel f={f} t0={33.64} t1={38.9}>
        SOLUÇÕES COM IA <Aparece t0={37.12}>+ DADOS</Aparece>
      </PilulaPainel>
      <PilulaPainel f={f} t0={REDE.dp} tamanho={46}>
        CERTIFICAÇÃO DP-800
      </PilulaPainel>
    </>
  );
};

// ---------- Sobre a câmera cheia ----------
const AberturaMCT: React.FC = () => {
  const g = useGeo();
  const m = useMola(0.34, 2.5);
  if (!m.ativo) return null;
  return (
    <div style={{position: 'absolute', left: g.W / 2, top: g.mctY, transformOrigin: '50% 0', transform: `translateX(-50%) scale(${g.k}) translateY(${(1 - m.s) * 40}px)`, opacity: m.op}}>
      <div
        style={{
          width: 960, height: 210, display: 'flex', alignItems: 'center', gap: 28, padding: '0 36px', boxSizing: 'border-box', borderRadius: 32,
          background: VEU, border: `2px solid ${COR.azul}`, boxShadow: '0 20px 60px rgba(0,0,0,.5)',
        }}
      >
        <Img src={img('MCT.png')} style={{width: 170, height: 170}} />
        <div>
          <div style={{color: COR.branco, fontWeight: 800, fontSize: 56}}>Landry Duailibe</div>
          <div style={{color: COR.azul, fontWeight: 700, fontSize: 34, marginTop: 6}}>Microsoft Certified Trainer</div>
        </div>
      </div>
    </div>
  );
};

const SobreCamera: React.FC = () => {
  const g = useGeo();
  const t = useT();
  const k = g.k;
  const seta = interpolate(t, [47.82, 48.32], [0, 1], {...clamp, easing: suave});
  const pontaSeta = interpolate(t, [48.2, 48.4], [0, 1], clamp);
  const fimCTA = 49.85;
  const [sx, sy] = g.seta.de;
  const [ex, ey] = g.seta.para;
  const ang = Math.atan2(ey - sy, ex - sx);
  const asa = (d: number) => `${ex - 40 * Math.cos(ang + d)},${ey - 40 * Math.sin(ang + d)}`;
  const opSeta = interpolate(t, [fimCTA, fimCTA + 0.2], [1, 0], clamp);
  return (
    <>
      <Trecho de={0} ate={2.8}>
        <AberturaMCT />
      </Trecho>
      <Trecho de={5.12} ate={7.4}>
        <Titulo t0={5.12} t1={6.36} top={g.topo} tamanho={72 * k}>
          TERMINAM <Aparece t0={5.74} cor={COR.azul}>AS</Aparece>
        </Titulo>
        <Titulo t0={6.46} t1={7.3} top={g.topo} tamanho={68 * k}>
          CONDIÇÕES <span style={{color: COR.azul}}>ESPECIAIS</span>
        </Titulo>
      </Trecho>
      <Trecho de={11.0} ate={12.6}>
        <Pilula t0={11.08} t1={12.3} x={g.W / 2} y={g.topo} tamanho={62 * k} rot={-3}>
          OFERTAS ESPECIAIS
        </Pilula>
      </Trecho>
      <Trecho de={27.7} ate={28.4}>
        <Pilula t0={27.8} t1={28.25} x={g.W / 2} y={g.topo} tamanho={96 * k} rot={-5}>
          NOVA
        </Pilula>
      </Trecho>
      <Trecho de={41.4} ate={43.3}>
        <Titulo t0={41.54} t1={43.15} top={g.topo} tamanho={64 * k}>
          CONDIÇÕES <Aparece t0={41.94} cor={COR.azul}>EXCLUSIVAS</Aparece>
        </Titulo>
      </Trecho>
      {/* CTA amarelo */}
      <Trecho de={46.3} ate={50.1}>
        <Pilula t0={46.42} t1={fimCTA} x={g.W / 2} y={g.topo} tamanho={64 * k} fundo={COR.amarelo} cor="#111" rot={-2}>
          CLIQUE NO BOTÃO
        </Pilula>
        <Pilula t0={48.58} t1={fimCTA} x={g === QUADRADO ? 340 : g.W / 2} y={g.peito} tamanho={48 * k} fundo={VEU} cor={COR.amarelo} borda={COR.amarelo}>
          CONHEÇA AS OFERTAS
        </Pilula>
        {seta > 0 && (
          <svg style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: opSeta}} width={g.W} height={g.H}>
            <path
              d={`M${sx},${sy} L${ex},${ey}`} fill="none" stroke={COR.amarelo} strokeWidth={12 * k} strokeLinecap="round" pathLength={1}
              strokeDasharray={1} strokeDashoffset={1 - seta} style={{filter: 'drop-shadow(0 4px 10px rgba(0,0,0,.6))'}}
            />
            <polyline
              points={`${asa(0.55)} ${ex},${ey} ${asa(-0.55)}`} fill="none" stroke={COR.amarelo} strokeWidth={12 * k} strokeLinecap="round"
              strokeLinejoin="round" opacity={pontaSeta}
            />
          </svg>
        )}
      </Trecho>
      {/* fecho: selos DP-300 + DP-800 juntos, com brilho azul (padrão aprovado) */}
      <Trecho de={49.9}>
        <Selo t0={49.95} cx={g.selosFecho.x300} y={g.selosFecho.y} h={g.selosFecho.h} qual="dp300" brilho={pulso(t, 49.95)} />
        <Selo t0={49.95} cx={g.selosFecho.x800} y={g.selosFecho.y} h={g.selosFecho.h} qual="dp800" brilho={pulso(t, 49.95)} />
        <Titulo t0={50.08} top={g.topo} tamanho={66 * k} cor={COR.amarelo}>
          FAÇA SUA <span style={{color: COR.amarelo}}>MATRÍCULA</span>
        </Titulo>
      </Trecho>
    </>
  );
};

// ---------- Legenda dinâmica (palavra falada em azul) ----------
type Bloco = {s: number; e: number; palavras: typeof PALAVRAS};
const BLOCOS: Bloco[] = (() => {
  const out: Bloco[] = [];
  let atual: typeof PALAVRAS = [];
  PALAVRAS.forEach((p, i) => {
    atual.push(p);
    const prox = PALAVRAS[i + 1];
    if (!prox || /[.,!?]$/.test(p.w) || atual.length >= 3 || prox.s - p.e > 0.35) {
      out.push({s: atual[0].s, e: p.e, palavras: atual});
      atual = [];
    }
  });
  return out.map((b, i) => ({...b, e: Math.min(out[i + 1]?.s ?? b.e + 0.6, b.e + 0.6)}));
})();

const Legenda: React.FC<{de: Tipo; para: Tipo; p: number}> = ({de, para, p}) => {
  const g = useGeo();
  const frame = useQuadro();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (g.ocultaLegenda.some(([a, b]) => t >= a && t < b)) return null;
  const bloco = BLOCOS.find((b) => t >= b.s && t < b.e);
  if (!bloco) return null;
  const pos = g.legenda[p < 0.5 ? de : para];
  const opacity = p < 1 ? interpolate(p, [0, 0.15, 0.85, 1], [1, 0, 0, 1], clamp) : 1;
  const tam = g.legenda.tamanho;
  return (
    <div
      style={{
        opacity, position: 'absolute', left: pos.left, right: pos.right, top: pos.top, display: 'flex', flexWrap: 'wrap', justifyContent: 'center',
        gap: `6px ${tam * 0.3}px`, fontWeight: 800, fontSize: tam, lineHeight: 1.2, textTransform: 'uppercase',
      }}
    >
      {bloco.palavras
        .filter((w) => t >= w.s)
        .map((w) => {
          const pop = spring({frame: frame - w.s * fps, fps, config: {damping: 16, stiffness: 220}});
          const ativa = t >= w.s && t < w.e + 0.08;
          return (
            <span
              key={PALAVRAS.indexOf(w)}
              style={{
                display: 'inline-block', color: ativa ? COR.azul : COR.branco, transform: `scale(${0.8 + 0.2 * pop})`,
                textShadow: '0 4px 4px rgba(0,0,0,.85), 0 0 24px rgba(0,0,0,.7)', whiteSpace: 'nowrap',
              }}
            >
              {w.w.replace(/[.,!?]$/, '')}
            </span>
          );
        })}
    </div>
  );
};

// ---------- Efeitos sonoros (volume baixo: 80% da tabela do estilo; swish dos cards bem baixo) ----------
const BAIXO = 0.8;
const s = (som: Som, ...ts: number[]) => ts.map((t) => ({t, som, volume: VOLUME_SOM[som] * BAIXO}));
const sv = (som: Som, volume: number, ts: number[]) => ts.map((t) => ({t, som, volume}));
const EFEITOS = [
  ...s('whoosh', 1.85, 9.57, 12.12, 15.98, 19.92, 26.66, 28.12, 31.62, 44.12, 46.0),
  ...s('impacto', 7.4, 25.6, 39.54, 43.26),
  ...s('pop', 0.34, 3.54, 4.16, 5.12, 6.46, 11.08, 12.96, 13.34, 14.3, 20.1, 27.8, 33.64, 37.12, 41.54, 41.94, 45.06, 46.42, 48.58, 50.08),
  ...s('riser', 6.2, 42.06),
  ...s('swish', 47.82),
  ...sv('swish', 0.06, CARDS300.map((_, i) => ORB.t0 + i * ORB.passo)),
  ...sv('swish', 0.06, CARDS800.map((_, i) => REDE.t0 + i * REDE.passo)),
];

// ---------- Composição ----------
const Video: React.FC<{g: Geo}> = ({g}) => {
  const t = useT();
  const {layout, dividido, i, p} = estado(g, t);
  return (
    <GeoCtx.Provider value={g}>
      <AbsoluteFill style={{background: COR.fundo, fontFamily}}>
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 20%, rgba(46,163,242,.22), transparent 60%)', opacity: dividido}} />

        {/* câmera: UMA instância contínua do master, com o áudio original */}
        <CameraCard layout={layout}>
          <OffthreadVideo src={MASTER} style={{width: MW, height: MH}} />
        </CameraCard>

        <SobreCamera />

        {/* painéis e telas cheias */}
        <Trecho de={2.0} ate={6.0}>
          <Quadro cenaSplit={IDX.data1} render={(f) => <Data f={f} topo="DOMINGO" tTopo={2.68} t06={3.54} tMes={4.16} />} />
        </Trecho>
        <Trecho de={7.4} ate={9.77}>
          <Quadro de={7.4} fim={9.77} render={(f) => (
            <BlackFriday f={f} tBlack={7.4} tFriday={7.78} embaixo={<><Aparece t0={8.14}>SQL</Aparece><Aparece t0={8.64}>SERVER</Aparece><Aparece t0={9.06} cor={COR.azul}>EXPERT</Aparece></>} />
          )} />
        </Trecho>
        <Trecho de={12.3} ate={16.0}>
          <Quadro cenaSplit={IDX.duas} render={(f) => <DuasFormacoes f={f} />} />
        </Trecho>
        <Trecho de={16.18} ate={27.7}>
          <Quadro de={16.18} entrada="expande" cenaSplit={IDX.carrossel} render={(f) => <Carrossel f={f} />} />
        </Trecho>
        <Trecho de={28.32} ate={41.85}>
          <Quadro de={28.32} entrada="expande" cenaSplit={IDX.rede} render={(f) => <Rede f={f} />} />
        </Trecho>
        <Trecho de={43.26} ate={47.05}>
          <Quadro de={43.26} cenaSplit={IDX.data2} render={(f) => (
            <>
              <BlackFriday f={f} tBlack={43.26} tFriday={43.52} embaixo={<Aparece t0={43.82} cor={COR.azul}>TERMINA</Aparece>} />
              <div style={{opacity: interpolate(f.q, [0.4, 0.8], [0, 1], clamp)}}>
                <Data f={f} topo={<>TERMINA <span style={{color: COR.azul}}>DOMINGO</span></>} tTopo={44.3} t06={45.06} tMes={45.58} tamTopo={76} extra={{t0: 45.58, texto: 'ÚLTIMOS DIAS'}} />
              </div>
            </>
          )} />
        </Trecho>

        <Legenda de={i > 0 ? CENAS[i - 1].tipo : CENAS[0].tipo} para={CENAS[i].tipo} p={p} />
        <Efeitos lista={EFEITOS} />
      </AbsoluteFill>
    </GeoCtx.Provider>
  );
};

export const ADvVenda004: React.FC = () => <Video g={VERTICAL} />;
export const ADvVenda004Quadrado: React.FC = () => <Video g={QUADRADO} />;
