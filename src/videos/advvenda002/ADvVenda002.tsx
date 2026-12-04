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

// 008.ADvVenda002 — "Quatro aulas": depois da semana de certificações, venda das formações
// Comunidade SQL Server Expert (DP-300) e SQL IA Expert (DP-800) na Black Friday (até 06/12).
// Estilo Chamada Azul + efeitos sonoros baixos. Plano: projetos/008.ADvVenda002/plano.md.
// Peças próprias: órbita DP-300, núcleo de IA DP-800 e trilha com os 15 cards ("caminho estruturado").

const {fontFamily} = loadFont('normal', {weights: ['600', '700', '800', '900'], subsets: ['latin', 'latin-ext']});

export const FPS = 60;
export const DURACAO = 4690; // quadros do master (78,181 s)
export const W = 1080;
export const H = 1920;
export const WQ = 1080;
export const HQ = 1080;

const PASTA = '008.ADvVenda002';
const MASTER = staticFile(`${PASTA}/video/ADv Venda 002 Quatro aulas.mp4`);
const SSMS = staticFile(`${PASTA}/telas/SSMS IA.mp4`);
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

// Zona do rosto medida em projetos/008.ADvVenda002/frames/sheet_rosto.jpg (79 quadros, 1 por segundo).
// Tomada única, sem cortes, meio corpo.
const MW = 1080;
const MH = 1920;
const ROSTO: ZonaRosto = {x0: 250, y0: 400, x1: 840, y1: 1180};

const rampa = (t: number, a: number, b: number, z0: number, z1: number) => interpolate(t, [a, b], [z0, z1], {...clamp, easing: suave});
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
type Rect = {x: number; y: number; w: number; h: number};
const mixRect = (a: Rect, b: Rect, p: number): Rect => ({x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), w: mix(a.w, b.w, p), h: mix(a.h, b.h, p)});

// ---------- Cenas da câmera ----------
// A gravação não tem cortes: cada bloco da fala ganha um enquadramento. As telas cheias (semana, SSMS,
// formações, Black Friday) cobrem a câmera; por baixo dela a câmera já vai para o layout seguinte.
type Tipo = 'cheio' | 'split';
type Cena = {ini: number; fim: number; tipo: Tipo; trans: number; zoom?: (t: number) => number};
const CENAS: Cena[] = [
  {ini: 0, fim: 2.8, tipo: 'cheio', trans: 0, zoom: (t) => rampa(t, 0, 2.8, 1, 1.03)}, // 0 · abertura MCT + 4 aulas
  {ini: 2.8, fim: 8.94, tipo: 'cheio', trans: 0, zoom: (t) => (t < 4.16 ? 1 : rampa(t, 4.16, 8.9, 1, 1.08))}, // 1 · (semana) + assuntos
  {ini: 8.94, fim: 14.38, tipo: 'split', trans: 0.9}, // 2 · conquistar as certificações
  {ini: 14.38, fim: 30.44, tipo: 'split', trans: 0.9}, // 3 · (SSMS por cima) + só uma parte
  {ini: 30.44, fim: 33.14, tipo: 'cheio', trans: 0.8, zoom: () => 1.12}, // 4 · de verdade
  {ini: 33.14, fim: 40.14, tipo: 'split', trans: 0.9}, // 5 · checklist
  {ini: 40.14, fim: 44.7, tipo: 'cheio', trans: 0.8, zoom: (t) => rampa(t, 40.14, 44.6, 1, 1.06)}, // 6 · jornada
  {ini: 44.7, fim: 49.46, tipo: 'split', trans: 0.9}, // 7 · duas formações
  {ini: 49.46, fim: 60.58, tipo: 'cheio', trans: 0.6, zoom: () => 1}, // 8 · (órbita + núcleo em tela cheia)
  {ini: 60.58, fim: 67.72, tipo: 'split', trans: 1.0}, // 9 · trilha
  {ini: 67.72, fim: 69.5, tipo: 'cheio', trans: 0.8, zoom: () => 1.12}, // 10 · até domingo
  {ini: 69.5, fim: 73.76, tipo: 'split', trans: 0.9}, // 11 · 06 dezembro
  {ini: 73.76, fim: 99, tipo: 'cheio', trans: 0, zoom: (t) => rampa(t, 74.78, 78.1, 1, 1.04)}, // 12 · (Black Friday) + CTA
];
const IDX = {conquistar: 2, parte: 3, checklist: 5, duas: 7, trilha: 9, data: 11} as const;

// ---------- Geometria por formato ----------
type Ponto = [number, number];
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
  etiquetas: {pos: Ponto[]; tamanho: number};
  ssms: {painel: {x: number; y: number; w: number}; rect: Rect; chipY: number; rotuloY: number | null};
  selosCTA: {h: number; y: number; x300: number; x800: number};
  seta: {de: Ponto; para: Ponto};
  ocultaLegenda: [number, number][];
};

const OCULTA_LEGENDA: [number, number][] = [
  [2.8, 4.16], // semana de certificações (tela repete a fala)
  [6.42, 8.94], // etiquetas de assuntos em volta (a faixa da legenda fica cheia)
  [14.38, 25.52], // SSMS
  [49.46, 61.2], // cards voando pela tela inteira
  [73.76, 74.78], // Black Friday
  [76.9, 99], // fecho: selos e seta na faixa da legenda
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
  // abaixo do queixo (o torso) e longe da faixa da legenda (1400–1480)
  etiquetas: {
    pos: [[200, 1290], [880, 1290], [290, 1570], [790, 1570], [180, 1710], [540, 1700], [900, 1710], [360, 1840], [740, 1840]],
    tamanho: 40,
  },
  // SSMS cortado rente à aba da query (x 76, y 312 do SSMS), enquadramento fixo (mesmo corte do 008.ADvVenda001).
  ssms: {painel: {x: 30, y: 330, w: 1020}, rect: {x: 76, y: 312, w: 960, h: 1328}, chipY: 1770, rotuloY: 220},
  selosCTA: {h: 220, y: 1290, x300: 300, x800: 780},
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
  // colunas laterais do rosto (x < 240 e x > 850) e a faixa de baixo
  etiquetas: {
    pos: [[120, 260], [960, 260], [120, 450], [960, 450], [120, 640], [960, 640], [300, 1000], [780, 1000], [540, 1000]],
    tamanho: 28,
  },
  ssms: {painel: {x: 80, y: 110, w: 920}, rect: {x: 76, y: 312, w: 960, h: 940}, chipY: 22, rotuloY: null},
  selosCTA: {h: 220, y: 300, x300: 150, x800: 930},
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
    const pOut = interpolate(t, [prox.ini, prox.ini + Math.max(prox.trans, 0.01)], [0, 1], {...clamp, easing: suave});
    if (t >= prox.ini) vis *= prox.trans > 0 ? painelSaindo(pOut) : 0;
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

const TituloCheio: React.FC<{t0: number; t1?: number; rotulo: string; titulo: React.ReactNode; tTitulo: number}> = ({t0, t1, rotulo, titulo, tTitulo}) => {
  const g = useGeo();
  const m = useMola(t0, t1);
  return (
    <>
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
      <Titulo t0={tTitulo} t1={t1} top={g.tituloCheioY + 60 * g.k} tamanho={76 * g.k}>
        {titulo}
      </Titulo>
    </>
  );
};

// ---------- 2 · Semana de certificações (tela cheia) ----------
const Semana: React.FC<{f: Fase}> = ({f}) => {
  const a = useMola(2.8);
  const b = useMola(2.95);
  const c = useMola(3.42);
  const t = useT();
  return (
    <Palco f={f} w={1080} h={1080}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', color: COR.cinza, fontWeight: 700, fontSize: 64, letterSpacing: 14, opacity: a.op, transform: `translateY(${(1 - a.s) * 30}px)`}}>
        SEMANA DE
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 350, textAlign: 'center', color: COR.branco, fontWeight: 900, fontSize: 108, opacity: b.op, transform: `scale(${0.7 + 0.3 * b.s})`}}>
        CERTIFICAÇÕES
      </div>
      <div
        style={{
          position: 'absolute', left: 0, right: 0, top: 500, textAlign: 'center', color: COR.azul, fontWeight: 900, fontSize: 150, opacity: c.op,
          letterSpacing: interpolate(c.s, [0, 1], [40, 6]), textShadow: `0 0 ${30 + 30 * pulso(t, 3.42)}px rgba(46,163,242,.7)`,
        }}
      >
        MICROSOFT
      </div>
    </Palco>
  );
};

// ---------- 3 · Etiquetas de assuntos em volta (fora do rosto) ----------
const ETIQUETAS = ['ÍNDICES', 'BACKUP', 'T-SQL', 'AZURE SQL', 'SEGURANÇA', 'TUNING', 'VETORES', 'ALWAYS ON', 'IA'];
const T_ETIQ = {ini: 6.5, passo: 0.17, junta: 8.28};

const Etiquetas: React.FC = () => {
  const g = useGeo();
  const t = useT();
  const frame = useQuadro();
  const alvo: Ponto = [g.W / 2, g.topo + 40 * g.k];
  const j = interpolate(t, [T_ETIQ.junta, T_ETIQ.junta + 0.45], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  return (
    <>
      {ETIQUETAS.map((txt, i) => {
        const ti = T_ETIQ.ini + i * T_ETIQ.passo;
        if (t < ti || j >= 1) return null;
        const s = spring({frame: frame - ti * FPS, fps: FPS, config: {damping: 11, stiffness: 220}});
        const [px, py] = g.etiquetas.pos[i];
        const flut = Math.sin(t * 2.4 + i) * 6;
        const x = mix(px, alvo[0], j);
        const y = mix(py + flut, alvo[1], j);
        const tam = g.etiquetas.tamanho;
        return (
          <div
            key={txt}
            style={{
              position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s * (1 - 0.7 * j)}) rotate(${(i % 2 ? 1 : -1) * 4}deg)`,
              opacity: Math.min(1, s * 1.5) * (1 - j), background: VEU, color: COR.branco, border: `3px solid ${COR.azul}`, borderRadius: 999,
              fontWeight: 800, fontSize: tam, padding: `${tam * 0.25}px ${tam * 0.6}px`, whiteSpace: 'nowrap', boxShadow: '0 10px 30px rgba(0,0,0,.5)',
            }}
          >
            {txt}
          </div>
        );
      })}
    </>
  );
};

// ---------- Conteúdos dos painéis ----------
const Conquistar: React.FC<{f: Fase}> = ({f}) => {
  const t = useT();
  const a = useMola(8.94);
  const b = useMola(9.7);
  return (
    <Palco f={f} w={1080} h={680}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 20, textAlign: 'center', color: COR.branco, fontWeight: 800, fontSize: 62, letterSpacing: 6, opacity: a.op, transform: `translateY(${(1 - a.s) * 30}px)`}}>
        CONQUISTAR AS
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 100, textAlign: 'center', color: COR.azul, fontWeight: 900, fontSize: 104, opacity: b.op, transform: `scale(${0.7 + 0.3 * b.s})`}}>
        CERTIFICAÇÕES
      </div>
      <Selo t0={11.72} cx={540 - 200} y={270} h={330} qual="dp300" brilho={pulso(t, 11.72)} />
      <Selo t0={13.18} cx={540 + 200} y={270} h={330} qual="dp800" brilho={pulso(t, 13.18)} />
    </Palco>
  );
};

// "Só uma parte do conteúdo programático": anel com uma fatia pequena acesa.
const UmaParte: React.FC<{f: Fase}> = ({f}) => {
  const t = useT();
  const fatia = interpolate(t, [26.68, 27.3], [0, 0.18], {...clamp, easing: suave});
  const a = useMola(26.14);
  const b = useMola(26.46);
  const c = useMola(27.36);
  const d = useMola(27.94);
  const R = 200;
  const C = 2 * Math.PI * R;
  return (
    <Palco f={f} w={1080} h={680}>
      <svg style={{position: 'absolute', left: 60, top: 100, overflow: 'visible'}} width={480} height={480}>
        <circle cx={240} cy={240} r={R} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth={70} />
        <circle
          cx={240} cy={240} r={R} fill="none" stroke={COR.azul} strokeWidth={70} strokeDasharray={`${C * fatia} ${C}`} transform="rotate(-90 240 240)"
          style={{filter: `drop-shadow(0 0 ${18 + 14 * pulso(t, 27.3)}px rgba(46,163,242,.8))`}}
        />
      </svg>
      <Selo t0={28.9} cx={300 - 62} y={290} h={100} qual="dp300" />
      <Selo t0={28.9} cx={300 + 62} y={290} h={100} qual="dp800" />
      <div style={{position: 'absolute', left: 590, top: 90, color: COR.cinza, fontWeight: 700, fontSize: 46, letterSpacing: 6, opacity: a.op}}>APENAS</div>
      <div style={{position: 'absolute', left: 590, top: 150, color: COR.azul, fontWeight: 900, fontSize: 116, lineHeight: 1, opacity: b.op, transform: `translateX(${(1 - b.s) * 40}px)`}}>
        UMA
        <br />
        PARTE
      </div>
      <div style={{position: 'absolute', left: 590, top: 420, color: COR.branco, fontWeight: 700, fontSize: 44, opacity: c.op}}>DO CONTEÚDO</div>
      <div style={{position: 'absolute', left: 590, top: 476, color: COR.branco, fontWeight: 800, fontSize: 52, opacity: d.op, transform: `translateY(${(1 - d.s) * 20}px)`}}>
        PROGRAMÁTICO
      </div>
    </Palco>
  );
};

const ITENS = [
  {t0: 34.2, txt: 'PLANO DE ESTUDOS'},
  {t0: 36.62, txt: 'AULAS COMPLETAS'},
  {t0: 38.28, txt: 'LABORATÓRIOS PRÁTICOS'},
];
const Checklist: React.FC<{f: Fase}> = ({f}) => {
  const t = useT();
  const a = useMola(33.26);
  return (
    <Palco f={f} w={1080} h={680}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', color: COR.cinza, fontWeight: 700, fontSize: 46, letterSpacing: 8, opacity: a.op}}>
        VOCÊ PRECISA DE
      </div>
      {ITENS.map((it, i) => (
        <ItemCheck key={it.txt} t0={it.t0} y={140 + i * 175} t={t}>
          {it.txt}
        </ItemCheck>
      ))}
    </Palco>
  );
};

const ItemCheck: React.FC<{t0: number; y: number; t: number; children: React.ReactNode}> = ({t0, y, t, children}) => {
  const m = useMola(t0);
  const risco = interpolate(t, [t0 + 0.15, t0 + 0.45], [0, 1], {...clamp, easing: suave});
  if (!m.ativo) return null;
  return (
    <div style={{position: 'absolute', left: 50, top: y, display: 'flex', alignItems: 'center', gap: 34, opacity: m.op, transform: `translateX(${(1 - m.s) * -60}px)`}}>
      <svg width={120} height={120} style={{overflow: 'visible', flex: 'none'}}>
        <rect x={4} y={4} width={112} height={112} rx={26} fill={COR.azul} style={{filter: 'drop-shadow(0 0 18px rgba(46,163,242,.6))'}} />
        <path d="M30 62 L52 84 L92 38" fill="none" stroke={COR.branco} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - risco} />
      </svg>
      <div style={{color: COR.branco, fontWeight: 800, fontSize: 58, whiteSpace: 'nowrap'}}>{children}</div>
    </div>
  );
};

const DuasFormacoes: React.FC<{f: Fase}> = ({f}) => {
  const t = useT();
  const n = useMola(44.7);
  const a = useMola(45.26);
  const c = useMola(46.18);
  const brilho = pulso(t, 47.7);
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
      <Selo t0={47.7} cx={540 - 170} y={360} h={250} qual="dp300" brilho={brilho} />
      <Selo t0={47.7} cx={540 + 170} y={360} h={250} qual="dp800" brilho={brilho} />
    </Palco>
  );
};

const Data: React.FC<{f: Fase}> = ({f}) => {
  const t = useT();
  const a = useMola(69.5);
  const b = useMola(69.62);
  const c = useMola(70.26);
  const e = useMola(71.72);
  const brilho = pulso(t, 69.62);
  return (
    <Palco f={f} w={1080} h={680}>
      <div
        style={{
          position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', color: COR.branco, fontWeight: 800, fontSize: 76, letterSpacing: 6, whiteSpace: 'nowrap',
          opacity: a.op * (1 - e.s), transform: `translateY(${(1 - a.s) * 30}px)`,
        }}
      >
        ATÉ <span style={{color: COR.azul}}>DOMINGO</span>
      </div>
      {e.ativo && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 18, display: 'flex', justifyContent: 'center', opacity: e.op}}>
          <div
            style={{
              background: COR.azul, color: COR.branco, fontWeight: 800, fontSize: 60, padding: '12px 40px', borderRadius: 999, whiteSpace: 'nowrap',
              transform: `rotate(-3deg) scale(${0.6 + 0.4 * e.s})`, boxShadow: '0 12px 30px rgba(0,0,0,.5)',
            }}
          >
            CONDIÇÕES ESPECIAIS
          </div>
        </div>
      )}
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

const BlackFriday: React.FC<{f: Fase}> = ({f}) => (
  <Palco f={f} w={1080} h={1080}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 230, textShadow: '0 0 60px rgba(46,163,242,.35)'}}>
      <LetrasBatendo texto="BLACK" t0={73.76} cor={COR.branco} tamanho={230} />
      <LetrasBatendo texto="FRIDAY" t0={74.08} cor={COR.azul} tamanho={230} />
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 760, display: 'flex', justifyContent: 'center', fontWeight: 800, fontSize: 70, color: COR.branco, letterSpacing: 4}}>
      <Aparece t0={74.3}>
        ATÉ <span style={{color: COR.azul}}>06/12</span>
      </Aparece>
    </div>
  </Palco>
);

// ---------- 5 · SSMS em tela cheia (sem câmera, sem legenda) ----------
const SSMS_SRC = 2.0; // src 2,0 → 13,1 s: modelos de embedding (CREATE EXTERNAL MODEL) → tabelas com vetores
const T_SSMS = [14.38, 25.52] as const;

const TelaSSMS: React.FC = () => {
  const g = useGeo();
  const t = useT();
  const {painel, rect, chipY, rotuloY} = g.ssms;
  const s = painel.w / rect.w;
  const ent = interpolate(t, [T_SSMS[0], T_SSMS[0] + 0.25], [0, 1], {...clamp, easing: suave});
  const chip = (de: number, ate: number, txt: React.ReactNode) => (
    <Pilula t0={de} t1={ate - 0.2} x={g.W / 2} y={chipY} tamanho={56 * g.k} rot={-2}>
      {txt}
    </Pilula>
  );
  return (
    <AbsoluteFill style={{background: COR.fundo}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 10%, rgba(46,163,242,.16), transparent 55%)'}} />
      {rotuloY !== null && (
        <div style={{position: 'absolute', left: 0, right: 0, top: rotuloY, textAlign: 'center', color: COR.cinza, fontWeight: 700, fontSize: 38, letterSpacing: 6, opacity: ent}}>
          DURANTE O EVENTO
        </div>
      )}
      <div
        style={{
          position: 'absolute', left: painel.x, top: painel.y, width: painel.w, height: rect.h * s, overflow: 'hidden', borderRadius: 18 * g.k,
          boxShadow: '0 0 0 3px rgba(46,163,242,.6), 0 30px 80px rgba(0,0,0,.7)', background: '#1e1e1e',
          opacity: ent, transform: `translateY(${(1 - ent) * 30}px)`,
        }}
      >
        <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `scale(${s}) translate(${-rect.x}px, ${-rect.y}px)`}}>
          <OffthreadVideo src={SSMS} muted trimBefore={Math.round(SSMS_SRC * FPS)} style={{width: 1080, height: 1920}} />
        </div>
      </div>
      {chip(14.5, 17.16, 'NA PRÁTICA')}
      {chip(17.16, 20.98, 'CONTEÚDOS DOS EXAMES')}
      {chip(20.98, 22.18, 'SQL SERVER')}
      {chip(22.18, 23.06, 'AZURE')}
      {chip(23.06, T_SSMS[1] + 0.2, (
        <>
          IA <Aparece t0={24.32}>APLICADA A DADOS</Aparece>
        </>
      ))}
    </AbsoluteFill>
  );
};

// ---------- Formações: órbita DP-300 → núcleo DP-800 → trilha ----------
// DP-300 "órbita": os 8 cards entram em ordem, um a cada 0,4 s, voando em espiral de fora da tela até a
// frente de um anel 3D que gira em volta do selo; em "DP-300" mergulham no selo.
const ORB = {t0: 50.28, passo: 0.4, voo: 0.75, cx: 540, cy: 540, R: 400, ry: 110, hc: 360, implode: 53.95, dp: 54.45, sai: 55.26};

const Orbita: React.FC = () => {
  const t = useT();
  const N = CARDS300.length;
  const t00 = ORB.t0 + ORB.voo;
  const ult = t00 + (N - 1) * ORB.passo;
  const lugares = t < ult ? (t - t00) / ORB.passo : (ult - t00) / ORB.passo + (t - ult) / 0.9;
  const giro = (-lugares * 2 * Math.PI) / N;
  const k = interpolate(t, [ORB.implode, ORB.implode + 0.5], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const impacto = spring({frame: Math.round((t - ORB.dp) * FPS), fps: FPS, config: {damping: 9, stiffness: 180}});
  const extra = 1 + 0.15 * k + (t >= ORB.dp ? 0.12 * impacto : 0);
  const sai = interpolate(t, [ORB.sai, ORB.sai + 0.3], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const wc = ORB.hc * PROPORCAO_CARD;
  const seloH = 300;
  return (
    <div style={{position: 'absolute', inset: 0, isolation: 'isolate', opacity: 1 - sai, transform: `translateX(${-sai * 500}px) scale(${1 - 0.4 * sai})`}}>
      <div style={{position: 'absolute', inset: 0, zIndex: 200}}>
        <Selo t0={49.6} cx={ORB.cx} y={ORB.cy - seloH / 2} h={seloH} qual="dp300" brilho={pulso(t, 49.6)} extra={extra} />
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
      <div style={{position: 'absolute', inset: 0, zIndex: 500}}>
        <Pilula t0={ORB.dp} x={540} y={930} tamanho={56}>
          CERTIFICAÇÃO DP-300
        </Pilula>
      </div>
    </div>
  );
};

// DP-800 "núcleo de IA": o selo é o núcleo; os 7 cards saem de dentro dele, em ordem, e pousam numa
// constelação ligada por linhas azuis com pulsos de luz correndo (sinapses).
const REDE = {nasce: 55.45, t0: 56.44, passo: 0.35, voo: 0.6, cx: 540, cy: 540, rx: 400, ry: 300, hc: 230, dp: 59.62};
const posRede = (i: number): Ponto => {
  const a = (i * 2 * Math.PI) / CARDS800.length;
  return [REDE.cx + REDE.rx * Math.sin(a), REDE.cy - REDE.ry * Math.cos(a)];
};

const Nucleo: React.FC = () => {
  const t = useT();
  const impacto = spring({frame: Math.round((t - REDE.dp) * FPS), fps: FPS, config: {damping: 9, stiffness: 180}});
  const extra = 1 + (t >= REDE.dp ? 0.15 * impacto : 0);
  const wc = REDE.hc * PROPORCAO_CARD;
  const seloH = 250;
  const chegada = (i: number) => REDE.t0 + i * REDE.passo;
  const pousado = (i: number) => interpolate(t, [chegada(i) + REDE.voo * 0.7, chegada(i) + REDE.voo + 0.25], [0, 1], clamp);
  const pos = CARDS800.map((_, i) => {
    const [fx, fy] = posRede(i);
    return [fx, fy + Math.sin(t * 2 + i * 1.3) * 7] as Ponto;
  });
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {/* ondas saindo do núcleo */}
      {[0, 1, 2].map((j) => {
        if (t < REDE.nasce) return null;
        const fase = ((t - REDE.nasce) / 1.5 + j / 3) % 1;
        const r = 140 + fase * 380;
        return (
          <div
            key={j}
            style={{
              position: 'absolute', left: REDE.cx - r, top: REDE.cy - r, width: 2 * r, height: 2 * r, borderRadius: '50%',
              border: '3px solid rgba(46,163,242,.6)', opacity: (1 - fase) * 0.5,
            }}
          />
        );
      })}
      <svg style={{position: 'absolute', inset: 0, overflow: 'visible'}} width={1080} height={1080}>
        {CARDS800.map((_, i) => {
          const v = pousado(i);
          if (v <= 0) return null;
          const [x, y] = pos[i];
          const ant = i > 0 ? pos[i - 1] : null;
          const pulsoF = (t * 0.8 + i * 0.37) % 1;
          return (
            <g key={i}>
              <line x1={REDE.cx} y1={REDE.cy} x2={mix(REDE.cx, x, v)} y2={mix(REDE.cy, y, v)} stroke="rgba(46,163,242,.6)" strokeWidth={3} />
              {ant && pousado(i - 1) > 0 && <line x1={ant[0]} y1={ant[1]} x2={mix(ant[0], x, v)} y2={mix(ant[1], y, v)} stroke="rgba(46,163,242,.35)" strokeWidth={2} />}
              {i === CARDS800.length - 1 && v >= 1 && <line x1={x} y1={y} x2={pos[0][0]} y2={pos[0][1]} stroke="rgba(46,163,242,.35)" strokeWidth={2} />}
              {v >= 1 && <circle cx={mix(REDE.cx, x, pulsoF)} cy={mix(REDE.cy, y, pulsoF)} r={8} fill={COR.azulClaro} style={{filter: 'drop-shadow(0 0 10px #2EA3F2)'}} />}
            </g>
          );
        })}
      </svg>
      {CARDS800.map((src, i) => {
        const ti = chegada(i);
        if (t < ti) return null;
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
              transform: `rotate(${q * 220 * lado}deg) scale(${0.15 + 0.85 * p})`,
              filter: p < 1 ? `drop-shadow(0 0 ${36 * q}px rgba(46,163,242,.95))` : 'drop-shadow(0 0 12px rgba(46,163,242,.45))',
              opacity: Math.min(1, p * 5),
            }}
          />
        );
      })}
      <div style={{position: 'absolute', inset: 0, zIndex: 100}}>
        <Selo t0={REDE.nasce} cx={REDE.cx} y={REDE.cy - seloH / 2} h={seloH} qual="dp800" brilho={pulso(t, REDE.nasce)} extra={extra} />
      </div>
      <div style={{position: 'absolute', inset: 0, zIndex: 200}}>
        <Pilula t0={REDE.dp} x={540} y={960} tamanho={56}>
          CERTIFICAÇÃO DP-800
        </Pilula>
      </div>
    </div>
  );
};

// Trilha ("caminho estruturado"): os 15 cards se alinham em ordem em dois caminhos em degraus, um por
// formação; em "caminho" a linha se desenha e um ponto de luz percorre cada trilha do 01 ao último.
const TRI = {t0: 60.75, passo: 0.07, voo: 0.5, linha: 64.62, ponto: [64.9, 67.2] as const, hc: 170};
const LINHAS_TRILHA: {cards: string[]; y: number; x0: number; passo: number; selo: keyof typeof SELOS}[] = [
  {cards: CARDS300, y: 215, x0: 205, passo: 112, selo: 'dp300'},
  {cards: CARDS800, y: 480, x0: 205, passo: 128, selo: 'dp800'},
];

const Trilha: React.FC<{f: Fase}> = ({f}) => {
  const t = useT();
  const op = interpolate(f.q, [0.55, 0.95], [0, 1], clamp);
  if (op <= 0) return null;
  const wc = TRI.hc * PROPORCAO_CARD;
  const linha = interpolate(t, [TRI.linha, TRI.linha + 0.6], [0, 1], {...clamp, easing: suave});
  const ponto = interpolate(t, [TRI.ponto[0], TRI.ponto[1]], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  let ordem = 0;
  return (
    <div style={{opacity: op}}>
      <Palco f={f} w={1080} h={680}>
        {LINHAS_TRILHA.map((L) => {
          const n = L.cards.length;
          const cx = (i: number) => L.x0 + i * L.passo;
          const cy = (i: number) => L.y - i * 7; // degraus subindo
          const xFim = cx(n - 1);
          const px = mix(cx(0), xFim, ponto);
          const py = mix(cy(0), cy(n - 1), ponto);
          return (
            <React.Fragment key={L.selo}>
              <Selo t0={60.7} cx={78} y={L.y - 62} h={124} qual={L.selo} brilho={pulso(t, 60.7) * 0.6} />
              <svg style={{position: 'absolute', inset: 0, overflow: 'visible'}} width={1080} height={680}>
                <line
                  x1={cx(0)} y1={cy(0) + TRI.hc / 2 + 18} x2={mix(cx(0), xFim, linha)} y2={mix(cy(0), cy(n - 1), linha) + TRI.hc / 2 + 18}
                  stroke={COR.azul} strokeWidth={6} strokeLinecap="round" style={{filter: 'drop-shadow(0 0 8px rgba(46,163,242,.8))'}}
                />
                {t >= TRI.ponto[0] && t <= TRI.ponto[1] + 0.3 && (
                  <circle cx={px} cy={py + TRI.hc / 2 + 18} r={13} fill={COR.azulClaro} style={{filter: 'drop-shadow(0 0 14px #2EA3F2)'}} />
                )}
              </svg>
              {L.cards.map((src, i) => {
                const ti = TRI.t0 + ordem++ * TRI.passo;
                const p = interpolate(t, [ti, ti + TRI.voo], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.4))});
                if (p <= 0) return null;
                const x = mix(540, cx(i), p);
                const y = mix(340, cy(i), p);
                const passou = t >= TRI.ponto[0] && px >= cx(i) - 4;
                const aceso = passou ? interpolate(px - cx(i), [0, 30, 160], [0, 1, 0.35], clamp) : 0;
                return (
                  <CardImg
                    key={src}
                    src={src}
                    hc={TRI.hc}
                    style={{
                      left: x - wc / 2, top: y - TRI.hc / 2, zIndex: 10 + i,
                      transform: `rotate(${(1 - p) * 90}deg) scale(${(0.3 + 0.7 * Math.min(p, 1)) * (1 + 0.1 * aceso)})`,
                      filter: `drop-shadow(0 0 ${6 + 22 * aceso}px rgba(46,163,242,${0.4 + 0.5 * aceso}))`,
                      opacity: Math.min(1, p * 4),
                    }}
                  />
                );
              })}
            </React.Fragment>
          );
        })}
      </Palco>
    </div>
  );
};

const Formacoes: React.FC<{f: Fase}> = ({f}) => {
  const t = useT();
  const opCheio = interpolate(f.q, [0, 0.4], [1, 0], clamp);
  const opNucleo = interpolate(t, [55.26, 55.5], [0, 1], clamp);
  return (
    <>
      {opCheio > 0 && (
        <div style={{opacity: opCheio}}>
          <Palco f={f} w={1080} h={1080}>
            {t < 55.6 && <Orbita />}
            {t >= 55.26 && (
              <div style={{position: 'absolute', inset: 0, opacity: opNucleo}}>
                <Nucleo />
              </div>
            )}
          </Palco>
          <TituloCheio t0={50.28} t1={55.1} rotulo="Formação Comunidade" tTitulo={51.1} titulo={<>SQL SERVER <span style={{color: COR.azul}}>EXPERT</span></>} />
          <TituloCheio t0={55.9} rotulo="Nova formação" tTitulo={57.1} titulo={<>SQL <span style={{color: COR.azul}}>IA</span> EXPERT</>} />
        </div>
      )}
      <Trilha f={f} />
      <TituloPainel f={f}>TUDO ORGANIZADO</TituloPainel>
      <PilulaPainel f={f} t0={63.42} t1={64.45}>
        NO SEU RITMO
      </PilulaPainel>
      <PilulaPainel f={f} t0={64.62}>
        CAMINHO ESTRUTURADO
      </PilulaPainel>
    </>
  );
};

// ---------- Sobre a câmera cheia ----------
const AberturaMCT: React.FC = () => {
  const g = useGeo();
  const m = useMola(0.2, 2.6);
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
  const tSeta = 75.7;
  const seta = interpolate(t, [tSeta, tSeta + 0.5], [0, 1], {...clamp, easing: suave});
  const pontaSeta = interpolate(t, [tSeta + 0.38, tSeta + 0.58], [0, 1], clamp);
  const [sx, sy] = g.seta.de;
  const [ex, ey] = g.seta.para;
  const ang = Math.atan2(ey - sy, ex - sx);
  const asa = (d: number) => `${ex - 40 * Math.cos(ang + d)},${ey - 40 * Math.sin(ang + d)}`;
  return (
    <>
      <Trecho de={0} ate={2.8}>
        <AberturaMCT />
        <Pilula t0={0.86} t1={2.6} x={g.W / 2} y={g.topo} tamanho={72 * k} rot={-3}>
          4 AULAS
        </Pilula>
      </Trecho>
      <Trecho de={4.16} ate={8.94}>
        <Titulo t0={5.3} t1={7.45} top={g.topo} tamanho={54 * k}>
          QUANTIDADE DE <Aparece t0={6.42} cor={COR.azul}>ASSUNTOS</Aparece>
        </Titulo>
        <Titulo t0={7.6} t1={8.75} top={g.topo} tamanho={64 * k}>
          PARA <Aparece t0={8.28} cor={COR.azul}>DOMINAR</Aparece>
        </Titulo>
        <Etiquetas />
      </Trecho>
      <Trecho de={30.44} ate={33.14}>
        <Titulo t0={30.72} t1={32.1} top={g.topo} tamanho={60 * k}>
          PARA SE PREPARAR
        </Titulo>
        <Pilula t0={32.26} t1={33.0} x={g.W / 2} y={g.topo} tamanho={80 * k} rot={-4}>
          DE VERDADE
        </Pilula>
      </Trecho>
      <Trecho de={40.14} ate={44.7}>
        <Titulo t0={41.4} t1={42.85} top={g.topo} tamanho={62 * k}>
          PARA AJUDAR
        </Titulo>
        <Titulo t0={42.96} t1={44.55} top={g.topo} tamanho={62 * k}>
          NESSA <span style={{color: COR.azul}}>JORNADA</span>
        </Titulo>
      </Trecho>
      <Trecho de={67.72} ate={69.5}>
        <Titulo t0={68.22} t1={69.35} top={g.topo} tamanho={72 * k}>
          ATÉ <Aparece t0={68.6} cor={COR.azul}>DOMINGO</Aparece>
        </Titulo>
      </Trecho>
      {/* CTA amarelo */}
      <Trecho de={74.78}>
        <Pilula t0={74.78} x={g.W / 2} y={g.topo} tamanho={64 * k} fundo={COR.amarelo} cor="#111" rot={-2}>
          CLIQUE NO BOTÃO
        </Pilula>
        <Pilula t0={76.22} x={g === QUADRADO ? 340 : g.W / 2} y={g.peito} tamanho={48 * k} fundo={VEU} cor={COR.amarelo} borda={COR.amarelo}>
          CONHEÇA AS OFERTAS
        </Pilula>
        {seta > 0 && (
          <svg style={{position: 'absolute', inset: 0, overflow: 'visible'}} width={g.W} height={g.H}>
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
        {/* selos DP-300 + DP-800 juntos, com brilho azul (padrão aprovado) */}
        <Selo t0={77.06} cx={g.selosCTA.x300} y={g.selosCTA.y} h={g.selosCTA.h} qual="dp300" brilho={pulso(t, 77.06)} />
        <Selo t0={77.06} cx={g.selosCTA.x800} y={g.selosCTA.y} h={g.selosCTA.h} qual="dp800" brilho={pulso(t, 77.06)} />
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
  ...s('whoosh', 2.62, 8.76, 14.2, 25.36, 30.26, 32.96, 39.96, 44.52, 49.28, 55.1, 60.4, 67.54, 69.32, 74.6),
  ...s('impacto', 54.45, 59.62, 73.76),
  ...s('pop', 0.86, 3.42, 5.3, 7.6, 8.28, 11.72, 13.18, 14.5, 17.16, 20.98, 22.18, 23.06, 26.46, 27.94, 28.9, 30.72, 32.26, 41.4, 42.96, 44.7, 45.26, 46.18, 47.7, 50.28, 55.9, 57.1, 63.42, 64.62, 68.6, 69.62, 70.26, 71.72, 74.78, 76.22, 77.06),
  ...s('check', ...ITENS.map((it) => it.t0 + 0.15)),
  ...s('riser', 72.5),
  ...s('swish', 75.7),
  ...sv('pop', 0.05, ETIQUETAS.map((_, i) => T_ETIQ.ini + i * T_ETIQ.passo)),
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
        <Trecho de={2.8} ate={4.16}>
          <Quadro de={2.8} fim={4.16} render={(f) => <Semana f={f} />} />
        </Trecho>
        <Trecho de={8.94} ate={14.9}>
          <Quadro cenaSplit={IDX.conquistar} render={(f) => <Conquistar f={f} />} />
        </Trecho>
        <Trecho de={T_SSMS[0]} ate={T_SSMS[1]}>
          <TelaSSMS />
        </Trecho>
        <Trecho de={T_SSMS[1]} ate={31.0}>
          <Quadro cenaSplit={IDX.parte} render={(f) => <UmaParte f={f} />} />
        </Trecho>
        <Trecho de={33.14} ate={40.7}>
          <Quadro cenaSplit={IDX.checklist} render={(f) => <Checklist f={f} />} />
        </Trecho>
        <Trecho de={44.7} ate={49.9}>
          <Quadro cenaSplit={IDX.duas} render={(f) => <DuasFormacoes f={f} />} />
        </Trecho>
        <Trecho de={49.46} ate={68.3}>
          <Quadro de={49.46} entrada="expande" cenaSplit={IDX.trilha} render={(f) => <Formacoes f={f} />} />
        </Trecho>
        <Trecho de={69.5} ate={73.76}>
          <Quadro cenaSplit={IDX.data} render={(f) => <Data f={f} />} />
        </Trecho>
        <Trecho de={73.76} ate={74.78}>
          <Quadro de={73.76} fim={74.78} render={(f) => <BlackFriday f={f} />} />
        </Trecho>

        <Legenda de={i > 0 ? CENAS[i - 1].tipo : CENAS[0].tipo} para={CENAS[i].tipo} p={p} />
        <Efeitos lista={EFEITOS} />
      </AbsoluteFill>
    </GeoCtx.Provider>
  );
};

export const ADvVenda002: React.FC = () => <Video g={VERTICAL} />;
export const ADvVenda002Quadrado: React.FC = () => <Video g={QUADRADO} />;
