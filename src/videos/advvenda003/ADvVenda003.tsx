import React from 'react';
import {AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, staticFile} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {CameraCard, type LayoutCamera, type Retangulo, layoutCard, layoutCheio, misturarLayouts} from '../../_shared/split-vertical';
import {
  ChipInclinado,
  Efeitos,
  FONTE_LIMA,
  LIMA,
  LegendaKaraoke,
  PilulaAlerta,
  type RecorteSelo,
  Rotulo,
  SeloPNG,
  SetaDesenhada,
  type Som,
  TelaTipografica,
  Trecho,
  VOLUME_SOM,
  clamp,
  larguraSelo,
  montarBlocos,
  suave,
  useMola,
  useT,
} from '../../estilos/lima-black';
import {PALAVRAS} from './palavras';

// 008.ADvVenda003 — "Você viu IA": lançamento da formação SQL IA Expert (DP-800) na Black Friday, até 6/12.
// Estilo Lima Black + efeitos sonoros baixos. Plano aprovado (opção A, só DP-800): projetos/008.ADvVenda003/plano.md.
// Peças próprias: SSMS acelerado em tela dividida (código em cima, câmera em card) e a hélice 3D dos cards DP-800.

export const FPS = 60;
export const DURACAO = 4388; // quadros do master (73,143 s)

const PASTA = '008.ADvVenda003';
const MASTER = staticFile(`${PASTA}/video/ADv Venda 003 Você viu IA.mp4`);
const SSMS = staticFile(`${PASTA}/telas/SSMS IA.mp4`);

// Mesmos arquivos (md5) dos vídeos anteriores: recorte pela área visível já medido.
const MCT: RecorteSelo = {src: staticFile(`${PASTA}/prints/MCT.png`), lado: 378, x0: 49, y0: 38, x1: 325, y1: 343};
const DP800: RecorteSelo = {src: staticFile(`${PASTA}/prints/DP-800.png`), lado: 525, x0: 9, y0: 17, x1: 508, y1: 507};

const card = (nome: string) => staticFile(`${PASTA}/prints/${nome}.png`);
const CARDS800 = [
  'DP-800 - 01 Certificacao',
  'DP-800 - 02 Introdução ao SQL Server',
  'DP-800 - 03 Curso Linguagem SQL',
  'DP-800 - 04 Curso Desenvolvimento de Banco de Dados',
  'DP-800 - 05 Curso IA no SQL Server',
  'DP-800 - 06 Curso IA no Azure',
  'DP-800 - 07 Workshops',
].map(card);
const PROPORCAO_CARD = 0.69; // largura / altura (≈ 393 × 567)

// Zona do rosto conferida em projetos/008.ADvVenda003/frames/sheet_rosto.jpg (74 quadros, 1 por segundo).
const MW = 1080;
const MH = 1920;
const ROSTO: ZonaRosto = {x0: 290, y0: 560, x1: 790, y1: 1180};

const BLOCOS = montarBlocos(PALAVRAS);

const T = {
  ssms: [12.17, 28.43],
  helice: [41.09, 51.03],
  cta: 68.67,
  seta: 69.67,
} as const;

// SSMS IA.mp4 inteiro (22,9 s) dentro do trecho da fala: 22,9 / 16,26 ≈ 1,41×.
const SSMS_VEL = 1.41;

const rampa = (t: number, a: number, b: number, z0: number, z1: number) => interpolate(t, [a, b], [z0, z1], {...clamp, easing: suave});

// Enquadramento por bloco (a gravação não tem cortes: cada bloco ganha um).
const zoomCamera = (t: number) => {
  if (t < 3.89) return rampa(t, 0, 3.8, 1, 1.04);
  if (t < 5.42) return 1.15; // "diretamente no SQL Server"
  if (t < 10.79) return 1; // tela 2025 + "Semana das Certificações"
  if (t < T.ssms[0]) return 1.2; // "Microsoft"
  if (t < 28.45) return 1; // SSMS (câmera em card)
  if (t < 32.75) return 1.15; // "ampliando as possibilidades"
  if (t < 39.33) return 1;
  if (t < T.helice[0]) return rampa(t, 39.33, 41.0, 1, 1.12); // "lançando oficialmente"
  if (t < 54.83) return 1.15; // "soluções práticas"
  if (t < 60.25) return 1; // selo DP-800 + Black Friday
  if (t < 63.87) return 1.08; // "condições especiais"
  if (t < 65.41) return 1.25; // "atenção!"
  if (t < T.cta) return 1;
  return rampa(t, T.cta, 73.1, 1, 1.05);
};

type Ponto = [number, number];
type Geo = {
  W: number;
  H: number;
  camera: (zoom: number) => LayoutCamera;
  k: number;
  faixaY: number; // chips e pílula
  legenda: {top: number; tamanho: number};
  tipo: {escala: number; centroY: number};
  mct: {x: number; y: number; h: number};
  // tela dividida do SSMS: painel com o código + card da câmera + faixa dos chips
  ssms: {painel: {x: number; y: number; w: number}; rect: {x: number; y: number; w: number; h: number}; card: Retangulo; chipX: number; chipY: number; chipTam: number};
  helice: {
    cx: number; yBase: number; passo: number; R: number; hc: number; eixo: [number, number];
    selo: {x: number; y: number; h: number}; rotuloY: number; tituloY: number; tituloTam: number;
    grade: {y1: number; y2: number; hc: number; gap: number}; chipY: number;
  };
  seloLado: {x: number; y: number; h: number}; // selo DP-800 no CTA, sobre a parede ao lado do rosto
  seta: {de: Ponto; para: Ponto; curva: number};
  ofertas: {top: number; linha: boolean; tam: [number, number]};
  zoom: (z: number) => number;
  ocultaLegenda: [number, number][];
};

// SSMS cortado rente à aba da query (x 76, y 312 do SSMS), linhas inteiras, até o fim da grade de resultados (y 1340).
const SSMS_RECT = {x: 76, y: 312, w: 960, h: 1028};

const VERTICAL: Geo = {
  W: 1080,
  H: 1920,
  camera: (zoom) => layoutCheio(MW, MH, ROSTO, zoom),
  k: 1,
  faixaY: 290,
  legenda: {top: 1300, tamanho: 50},
  tipo: {escala: 1, centroY: 0.42},
  mct: {x: 60, y: 250, h: 210},
  ssms: {painel: {x: 60, y: 60, w: 960}, rect: SSMS_RECT, card: {x: 90, y: 1250, w: 900, h: 640, r: 28}, chipX: 540, chipY: 1118, chipTam: 70},
  helice: {
    cx: 540, yBase: 1520, passo: 120, R: 340, hc: 340, eixo: [620, 1720],
    selo: {x: 540, y: 380, h: 230}, rotuloY: 150, tituloY: 222, tituloTam: 90,
    grade: {y1: 830, y2: 1195, hc: 330, gap: 20}, chipY: 1440,
  },
  seloLado: {x: 34, y: 640, h: 220},
  seta: {de: [540, 1480], para: [540, 1790], curva: 0},
  ofertas: {top: 1250, linha: false, tam: [130, 64]},
  zoom: (z) => z,
  ocultaLegenda: [],
};

// Quadrado: janela do master a partir de y 350 (rosto em y 210–830). SSMS lado a lado (código à esquerda, câmera à direita).
const JANELA_Y = 350;
const QUADRADO: Geo = {
  W: 1080,
  H: 1080,
  camera: (zoom) => {
    const cx = (ROSTO.x0 + ROSTO.x1) / 2;
    const cy = (ROSTO.y0 + ROSTO.y1) / 2;
    const x = Math.min(0, Math.max(1080 - MW * zoom, cx - cx * zoom));
    const y = Math.min(0, Math.max(1080 - MH * zoom, cy - JANELA_Y - cy * zoom));
    return {card: {x: 0, y: 0, w: 1080, h: 1080, r: 0}, video: {x, y, scale: zoom}};
  },
  k: 0.72,
  faixaY: 34,
  legenda: {top: 925, tamanho: 38},
  tipo: {escala: 0.78, centroY: 0.47},
  mct: {x: 36, y: 26, h: 150},
  ssms: {painel: {x: 24, y: 36, w: 700}, rect: SSMS_RECT, card: {x: 740, y: 36, w: 316, h: 750, r: 24}, chipX: 540, chipY: 850, chipTam: 76},
  helice: {
    cx: 540, yBase: 910, passo: 92, R: 300, hc: 285, eixo: [250, 1060],
    selo: {x: 130, y: 20, h: 140}, rotuloY: 12, tituloY: 60, tituloTam: 66,
    grade: {y1: 400, y2: 680, hc: 255, gap: 16}, chipY: 840,
  },
  seloLado: {x: 834, y: 250, h: 200},
  seta: {de: [985, 860], para: [1020, 1050], curva: 0},
  ofertas: {top: 930, linha: true, tam: [70, 44]},
  zoom: (z) => 1 + (z - 1) * 0.6, // no quadrado o rosto já está grande: punch-ins mais leves
  ocultaLegenda: [[0, 3.0]],
};

// ---------- Peças deste vídeo ----------
const Chip: React.FC<{g: Geo; de: number; ate: number; texto: string; complemento?: string; tComplemento?: number; tamanho?: number; y?: number; x?: number}> = ({
  g, de, ate, texto, complemento, tComplemento, tamanho = 84, y, x,
}) => (
  <Trecho de={de} ate={ate}>
    <ChipInclinado t0={de} t1={ate - 0.07} x={x ?? g.W / 2} y={y ?? g.faixaY} tamanho={tamanho * g.k} complemento={complemento} tComplemento={tComplemento}>
      {texto}
    </ChipInclinado>
  </Trecho>
);

// Rótulo centralizado (o Rotulo do estilo é alinhado à esquerda).
const RotuloCentro: React.FC<{g: Geo; t0: number; t1?: number; y: number; children: React.ReactNode}> = ({g, t0, t1, y, children}) => {
  const m = useMola(t0, t1);
  if (!m.ativo) return null;
  return (
    <div
      style={{
        position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: FONTE_LIMA, fontWeight: 800, fontSize: 40 * g.k,
        letterSpacing: '.18em', color: 'rgba(255,255,255,.88)', opacity: m.op, textTransform: 'uppercase', whiteSpace: 'nowrap', textShadow: '0 2px 10px rgba(0,0,0,.8)',
      }}
    >
      {children}
    </div>
  );
};

// Selo + rótulo + chip no topo (abertura MCT; DP-800 no bloco 9).
const SeloTitulo: React.FC<{g: Geo; selo: RecorteSelo; t0: number; t1: number; rotulo: string; chip: string; tChip: number; complemento?: string; brilho?: boolean}> = ({
  g, selo, t0, t1, rotulo, chip, tChip, complemento, brilho,
}) => {
  const t = useT();
  const xTexto = g.mct.x + larguraSelo(selo, g.mct.h) + 30 * g.k;
  return (
    <>
      <SeloPNG t0={t0} t1={t1} x={g.mct.x} y={g.mct.y} h={g.mct.h} selo={selo} brilho={brilho ? 0.5 + 0.5 * Math.sin((t - t0) * Math.PI * 1.4) : 0} />
      <Rotulo t0={t0 + 0.1} t1={t1} x={xTexto} y={g.mct.y + 8 * g.k} tamanho={36 * g.k}>
        {rotulo}
      </Rotulo>
      <ChipInclinado t0={tChip} t1={t1} x={(xTexto + g.W - 40) / 2} y={g.mct.y + 62 * g.k} tamanho={96 * g.k} complemento={complemento} tComplemento={tChip + 0.3}>
        {chip}
      </ChipInclinado>
    </>
  );
};

const CardImg: React.FC<{src: string; hc: number; style: React.CSSProperties}> = ({src, hc, style}) => (
  <div style={{position: 'absolute', width: hc * PROPORCAO_CARD, height: hc, ...style}}>
    <Img src={src} style={{width: '100%', height: '100%', borderRadius: hc * 0.035, boxShadow: '0 18px 40px rgba(0,0,0,.6)', display: 'block'}} />
  </div>
);

// ---------- SSMS em tela dividida (sem legenda) ----------
// Câmera cheia → card (mesmo progresso); o painel só entra quando a câmera já fez ~70% do caminho.
const progressoSplit = (t: number) =>
  Math.min(
    interpolate(t, [T.ssms[0], T.ssms[0] + 0.35], [0, 1], {...clamp, easing: suave}),
    interpolate(t, [T.ssms[1] - 0.35, T.ssms[1]], [1, 0], {...clamp, easing: suave}),
  );

const cameraLayout = (g: Geo, t: number): LayoutCamera => {
  const cheio = g.camera(g.zoom(zoomCamera(t)));
  const p = progressoSplit(t);
  if (p <= 0) return cheio;
  return misturarLayouts(cheio, layoutCard(g.ssms.card, ROSTO, MW, MH), p);
};

const PainelSSMS: React.FC<{g: Geo}> = ({g}) => {
  const t = useT();
  const {painel, rect} = g.ssms;
  const s = painel.w / rect.w;
  const ent = interpolate(progressoSplit(t), [0.7, 1], [0, 1], clamp);
  return (
    <div
      style={{
        position: 'absolute', left: painel.x, top: painel.y, width: painel.w, height: rect.h * s, overflow: 'hidden', borderRadius: 18 * g.k,
        boxShadow: '0 0 0 3px rgba(207,253,58,.55), 0 30px 80px rgba(0,0,0,.7)', background: '#1e1e1e',
        opacity: ent, transform: `translateY(${(1 - ent) * -30}px)`,
      }}
    >
      <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `scale(${s}) translate(${-rect.x}px, ${-rect.y}px)`}}>
        <OffthreadVideo src={SSMS} muted playbackRate={SSMS_VEL} style={{width: 1080, height: 1920}} />
      </div>
    </div>
  );
};

// Chips da emenda: cada recurso no instante em que é dito.
const CHIPS_SSMS: [number, number, string][] = [
  [13.25, 14.87, 'Na prática'],
  [14.87, 16.63, 'Embeddings'],
  [16.63, 18.37, 'Banco vetorial'],
  [18.37, 19.95, 'Busca vetorial'],
  [19.95, 21.97, 'SQL + IA'],
  [21.97, 24.91, 'Modelos de IA'],
  [24.91, 26.39, 'Local'],
  [26.39, 27.27, '+ Nuvem'],
  [27.27, T.ssms[1] - 0.2, 'Microsoft Foundry'],
];

// ---------- DP-800: hélice ----------
// Os 7 cards sobem da base, em ordem, numa hélice 3D que gira em volta de um eixo de luz lima;
// em "aplicada aos dados" a hélice se desenrola numa grade 4 + 3, de frente.
const HEL = {t0: 42.55, passo: 0.75, voo: 0.85, grade: 49.71, gradeDur: 0.65, abertura: 1.7}; // abertura: radianos entre cards vizinhos na hélice

const Helice: React.FC<{g: Geo}> = ({g}) => {
  const t = useT();
  const h = g.helice;
  const [de, ate] = T.helice;
  const N = CARDS800.length;
  const fundo = interpolate(t, [de, de + 0.25], [0, 1], {...clamp, easing: suave});
  const sai = interpolate(t, [ate - 0.2, ate], [1, 0], clamp);
  const q = interpolate(t, [HEL.grade, HEL.grade + HEL.gradeDur], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  // rotação contínua; desacelera até parar quando vira grade
  const tGiro = Math.min(t, HEL.grade) + (t > HEL.grade ? Math.min(t - HEL.grade, HEL.gradeDur) * 0.5 : 0);
  const giro = (tGiro - HEL.t0) * 1.6;
  const brilho = 0.5 + 0.5 * Math.sin((t - de) * Math.PI * 1.4);
  const wc = h.hc * PROPORCAO_CARD;
  const wg = h.grade.hc * PROPORCAO_CARD;
  const posGrade = (i: number): Ponto => {
    const linha = i < 4 ? 0 : 1;
    const n = linha === 0 ? 4 : 3;
    const j = linha === 0 ? i : i - 4;
    const largura = n * wg + (n - 1) * h.grade.gap;
    return [h.cx - largura / 2 + wg / 2 + j * (wg + h.grade.gap), linha === 0 ? h.grade.y1 : h.grade.y2];
  };
  const eixoOp = interpolate(t, [de + 0.2, HEL.t0, HEL.grade, HEL.grade + 0.4], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{opacity: sai}}>
      <AbsoluteFill style={{opacity: fundo}}>
        <AbsoluteFill style={{background: LIMA.fundo}} />
        <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% ${((h.eixo[0] + h.eixo[1]) / 2 / g.H) * 100}%, rgba(207,253,58,.14), transparent 55%)`}} />
      </AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, isolation: 'isolate'}}>
      {/* eixo de luz */}
      <div
        style={{
          position: 'absolute', left: h.cx - 3 * g.k, top: h.eixo[0], width: 6 * g.k, height: h.eixo[1] - h.eixo[0], opacity: eixoOp,
          background: 'linear-gradient(to bottom, transparent, rgba(207,253,58,.95) 20%, rgba(207,253,58,.95) 80%, transparent)',
          boxShadow: '0 0 30px 8px rgba(207,253,58,.35)', zIndex: 200,
        }}
      />
        {CARDS800.map((src, i) => {
          const ti = HEL.t0 + i * HEL.passo;
          if (t < ti) return null;
          const p = interpolate(t, [ti, ti + HEL.voo], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
          // lugar na hélice
          const th = i * HEL.abertura + giro + (1 - p) * Math.PI * 1.2;
          const z = Math.cos(th); // 1 = frente
          const yh = h.yBase - i * h.passo;
          const hx = h.cx + h.R * Math.sin(th);
          // voo: sobe da base da tela, grande, pela frente
          const sy = g.H + h.hc * 0.8;
          const y = sy + (yh - sy) * p;
          const x = h.cx + (hx - h.cx) * p;
          const escHel = 0.62 + 0.38 * ((z + 1) / 2) + 0.45 * Math.sin(p * Math.PI);
          const luzHel = p < 1 ? 1 : 0.4 + 0.6 * ((z + 1) / 2);
          const rotY = -Math.sin(th) * 55 * p;
          // grade
          const [gx, gy] = posGrade(i);
          const escGrade = h.grade.hc / h.hc;
          const X = x + (gx - x) * q;
          const Y = y + (gy - y) * q;
          const esc = escHel + (escGrade - escHel) * q;
          const luz = luzHel + (1 - luzHel) * q;
          const zi = q > 0.5 ? 300 + i : p < 1 ? 400 + i : Math.round(200 + z * 90);
          return (
            <CardImg
              key={src}
              src={src}
              hc={h.hc}
              style={{
                left: X - wc / 2, top: Y - h.hc / 2, zIndex: zi,
                transform: `perspective(1400px) rotateY(${rotY * (1 - q)}deg) scale(${esc})`,
                filter: `brightness(${luz})${p < 1 ? ` drop-shadow(0 0 ${32 * (1 - p)}px rgba(207,253,58,.85))` : ''}`,
                opacity: Math.min(1, p * 4),
              }}
            />
          );
        })}
      </div>
      <div style={{position: 'absolute', inset: 0, zIndex: 500}}>
        <SeloPNG
          t0={42.21}
          x={h.selo.x - (g.W === g.H ? 0 : larguraSelo(DP800, h.selo.h) / 2)}
          y={h.selo.y}
          h={h.selo.h}
          selo={DP800}
          brilho={brilho}
        />
        <RotuloCentro g={g} t0={de} y={h.rotuloY}>Nova formação</RotuloCentro>
        <Trecho de={41.67}>
          <ChipInclinado t0={41.67} x={g.W / 2} y={h.tituloY} tamanho={h.tituloTam}>
            SQL IA Expert
          </ChipInclinado>
        </Trecho>
        <Trecho de={HEL.grade}>
          <ChipInclinado t0={HEL.grade} x={g.W / 2} y={h.chipY} tamanho={80 * g.k} rot={3} complemento="aplicada aos dados" tComplemento={50.29}>
            IA
          </ChipInclinado>
        </Trecho>
      </div>
    </AbsoluteFill>
  );
};

// ---------- CTA ----------
const Ofertas: React.FC<{g: Geo}> = ({g}) => {
  const a = useMola(70.55); // "conheça"
  const b = useMola(71.89); // "ofertas"
  const [tGrande, tMenor] = g.ofertas.tam;
  return (
    <div
      style={{
        position: 'absolute', left: 0, right: 0, top: g.ofertas.top, display: 'flex', flexDirection: g.ofertas.linha ? 'row' : 'column', alignItems: 'center',
        justifyContent: 'center', gap: g.ofertas.linha ? 18 : 0, fontFamily: FONTE_LIMA, fontWeight: 900, whiteSpace: 'nowrap',
      }}
    >
      <div style={{color: LIMA.branco, fontSize: tMenor, lineHeight: 1.1, opacity: a.op, transform: `scale(${0.7 + 0.3 * a.s})`, textShadow: '0 4px 18px rgba(0,0,0,.8)'}}>
        CONHEÇA AS
      </div>
      <div style={{color: LIMA.lima, fontSize: tGrande, lineHeight: 1.02, letterSpacing: -2, opacity: b.op, transform: `scale(${0.6 + 0.4 * b.s})`, textShadow: '0 0 50px rgba(207,253,58,.35), 0 4px 18px rgba(0,0,0,.6)'}}>
        OFERTAS
      </div>
    </div>
  );
};

const Veu: React.FC = () => {
  const t = useT();
  const v = interpolate(t, [T.cta, T.cta + 0.3], [0, 0.45], clamp);
  return <AbsoluteFill style={{background: `rgba(0,0,0,${v})`}} />;
};

// ---------- Efeitos sonoros (volume baixo: 80% da tabela do estilo) ----------
const BAIXO = 0.8;
const s = (som: Som, ...ts: number[]) => ts.map((t) => ({t, som, volume: VOLUME_SOM[som] * BAIXO}));
const sv = (som: Som, volume: number, ts: number[]) => ts.map((t) => ({t, som, volume}));
const EFEITOS = [
  ...s('whoosh', 5.22, 11.97, 28.23, 32.55, 40.89, 50.85, 58.71, 65.21),
  ...s('impacto', 6.27, 41.67, 56.13, 59.17, 66.99),
  ...s('pop', 0.11, 2.79, 3.89, 8.81, 9.83, 10.79, 30.33, 31.29, 33.79, 34.83, 37.19, 39.77, 42.21, 51.75, 54.83, 60.27, 61.71, 63.87, 65.41, 66.25, 67.85, 68.67, 70.55, 71.89),
  ...sv('pop', 0.07, CHIPS_SSMS.map(([de]) => de + 0.001)),
  ...sv('swish', 0.06, CARDS800.map((_, i) => HEL.t0 + i * HEL.passo)),
  ...s('swish', HEL.grade, T.seta),
  ...s('riser', 39.9),
];

// ---------- Composição ----------
const Video: React.FC<{g: Geo}> = ({g}) => {
  const t = useT();
  const tela = (de: number, ate: number, linhas: React.ComponentProps<typeof TelaTipografica>['linhas'], tema: 'preto' | 'lima' = 'preto') => (
    <Trecho de={de} ate={ate}>
      <TelaTipografica de={de} ate={ate} linhas={linhas} largura={g.W} altura={g.H} escala={g.tipo.escala} centroY={g.tipo.centroY} tema={tema} />
    </Trecho>
  );
  return (
    <AbsoluteFill style={{background: LIMA.fundo, fontFamily: FONTE_LIMA}}>
      {/* SSMS: painel por baixo da câmera (que vira card) */}
      <Trecho de={T.ssms[0]} ate={T.ssms[1]}>
        <PainelSSMS g={g} />
      </Trecho>

      {/* câmera: UMA instância contínua do master, com o áudio original */}
      <CameraCard layout={cameraLayout(g, t)} sombra={false}>
        <OffthreadVideo src={MASTER} style={{width: MW, height: MH}} />
      </CameraCard>
      <Trecho de={T.ssms[0]} ate={T.ssms[1]}>
        <ContornoCard g={g} />
      </Trecho>

      {/* 1 · abertura (MCT só aqui) e "IA direto no SQL Server" */}
      <Trecho de={0} ate={2.75}>
        <SeloTitulo g={g} selo={MCT} t0={0.11} t1={2.65} rotulo="Landry Duailibe" chip="MCT" tChip={0.31} complemento="Microsoft Certified Trainer" />
      </Trecho>
      <Chip g={g} de={2.79} ate={5.42} tamanho={120} texto="IA" complemento="direto no SQL Server" tComplemento={3.89} />

      {/* 2 · SQL Server 2025 */}
      {tela(5.42, 7.45, [
        {t: 5.57, texto: 'SQL SERVER', tamanho: 140},
        {t: 6.27, texto: '2025', cor: 'lima', tamanho: 300},
      ])}

      {/* 3 · Semana das Certificações */}
      <Trecho de={8.81} ate={T.ssms[0]}>
        <RotuloCentro g={g} t0={8.81} t1={T.ssms[0] - 0.1} y={Math.max(6, g.faixaY - 60 * g.k)}>Semana das</RotuloCentro>
      </Trecho>
      <Chip g={g} de={9.83} ate={T.ssms[0]} y={g.faixaY + 22 * g.k} texto="Certificações" complemento="Microsoft" tComplemento={10.79} />

      {/* 4 · chips da emenda do SSMS */}
      {CHIPS_SSMS.map(([de, ate, texto]) => (
        <Chip key={texto} g={g} de={de} ate={ate} x={g.ssms.chipX} y={g.ssms.chipY} tamanho={g.ssms.chipTam / g.k} texto={texto} />
      ))}

      {/* 5–7 · possibilidades, DBAs + devs, lançamento */}
      <Chip g={g} de={30.33} ate={32.75} texto="Ampliando" complemento="as possibilidades" tComplemento={31.29} />
      {tela(32.75, 35.98, [
        {t: 32.75, texto: 'DBAs', tamanho: 220},
        {t: 33.79, texto: '+ DEVS', cor: 'lima', tamanho: 220},
        {t: 34.83, texto: 'SQL SERVER', tamanho: 80, espacado: true},
      ])}
      <Chip g={g} de={37.19} ate={39.33} texto="Domine" complemento="os novos recursos" tComplemento={37.97} />
      <Chip g={g} de={39.33} ate={T.helice[0]} texto="Lançamento" complemento="oficial" tComplemento={39.77} />

      {/* 8 · hélice DP-800 */}
      <Trecho de={T.helice[0]} ate={T.helice[1]}>
        <Helice g={g} />
      </Trecho>

      {/* 9 · soluções práticas + certificação DP-800 */}
      <Chip g={g} de={51.75} ate={54.83} texto="Soluções" complemento="práticas" tComplemento={52.29} />
      <Trecho de={54.83} ate={58.91}>
        <SeloTitulo g={g} selo={DP800} t0={54.83} t1={58.84} rotulo="Nova certificação Microsoft" chip="DP-800" tChip={56.13} brilho />
      </Trecho>

      {/* 10–13 · Black Friday, condições, atenção, data */}
      {tela(58.91, 60.25, [
        {t: 58.91, texto: 'BLACK', tamanho: 230},
        {t: 59.17, texto: 'FRIDAY', cor: 'lima', tamanho: 230},
      ])}
      <Chip g={g} de={60.27} ate={63.87} tamanho={66} texto="Condições especiais" complemento="de lançamento" tComplemento={61.71} />
      <Chip g={g} de={63.87} ate={65.41} tamanho={110} texto="Atenção!" />
      {tela(
        65.41,
        T.cta,
        [
          {t: 65.41, texto: 'SOMENTE ATÉ', tamanho: 64, espacado: true},
          {t: 66.25, texto: 'DOMINGO', tamanho: 130},
          {t: 66.99, texto: '06', tamanho: 340},
          {t: 67.85, texto: 'DEZEMBRO', tamanho: 110, espacado: true},
        ],
        'lima',
      )}

      {/* 14 · CTA */}
      <Trecho de={T.cta}>
        <Veu />
        <PilulaAlerta t0={T.cta} x={g.W / 2} y={g.faixaY} tamanho={64 * g.k}>
          Clique no botão
        </PilulaAlerta>
        <SetaDesenhada t0={T.seta} de={g.seta.de} para={g.seta.para} curva={g.seta.curva} largura={11 * g.k} />
        <Ofertas g={g} />
        <SeloPNG t0={71.89} x={g.seloLado.x} y={g.seloLado.y} h={g.seloLado.h} selo={DP800} brilho={0.5 + 0.5 * Math.sin((t - 71.89) * Math.PI * 1.4)} />
      </Trecho>

      <LegendaKaraoke
        blocos={BLOCOS}
        top={g.legenda.top}
        tamanho={g.legenda.tamanho}
        largura={g.W}
        oculta={[
          [5.42, 7.45],
          [T.ssms[0], T.ssms[1]],
          [32.75, 35.98],
          [T.helice[0], T.helice[1]],
          [58.91, 60.25],
          [65.41, T.cta],
          [T.seta, 999],
          ...g.ocultaLegenda,
        ]}
      />

      <Efeitos lista={EFEITOS} />
    </AbsoluteFill>
  );
};

// Contorno lima do card da câmera durante o SSMS (aparece com o painel).
const ContornoCard: React.FC<{g: Geo}> = ({g}) => {
  const t = useT();
  const op = interpolate(progressoSplit(t), [0.7, 1], [0, 1], clamp);
  const c = g.ssms.card;
  return <div style={{position: 'absolute', left: c.x, top: c.y, width: c.w, height: c.h, borderRadius: c.r, boxShadow: '0 0 0 3px rgba(207,253,58,.55), 0 24px 70px rgba(0,0,0,.6)', opacity: op, pointerEvents: 'none'}} />;
};

export const W = VERTICAL.W;
export const H = VERTICAL.H;
export const ADvVenda003: React.FC = () => <Video g={VERTICAL} />;

export const WQ = QUADRADO.W;
export const HQ = QUADRADO.H;
export const ADvVenda003Quadrado: React.FC = () => <Video g={QUADRADO} />;
