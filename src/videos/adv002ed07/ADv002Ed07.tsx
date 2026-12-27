import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, interpolate, staticFile, useVideoConfig} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {CameraCard, type LayoutCamera, type Retangulo, layoutCard, misturarLayouts} from '../../_shared/split-vertical';
import {Efeitos, type RecorteSelo, SeloPNG, Trecho, clamp, montarBlocos, suave, useMola, useT} from '../../estilos/lima-black';
import {BRollClaude, CLAUDE, ChipClaude, FONTE, LegendaClaude, PilulaClaude, SetaBaixo, TelaClaude, TextoClaude, VOLUME_CLAUDE} from '../../estilos/claude-v01';
import {
  BarraConhecimento, CincoArcos, CurvaMonitor, Deadlock, DegrausLote, DiagnosticoExecucao, Escudo, Etiquetas, type Faixa, FolhasCalendario, PlanoExecucao, PrintClaude,
  type RecortePrint, Segmentos, TarefasAutomaticas, TelaImagem, TituloTema,
} from '../../estilos/claude-motion-v1';
import {Conexao} from '../adv001ced07/conexao';
import {PALAVRAS} from './palavras';
import {AgendaDias, ConexaoTravada, PareceCorreta, PlacaNome, PodeNaoPode} from './pecas';

// 011.ADv002Ed07, estilo Claude Motion V1. Roteiro: projetos/011.ADv002Ed07/plano.md.
// Cinco partes, cada uma no seu próprio relógio (segundos da parte). Cada parte é um destaque de story (9:16);
// as cinco em sequência, mais o final padrão, são o vídeo de venda (9:16 e 1:1).

export const FPS = 60;
export type N = 1 | 2 | 3 | 4 | 5;
export const QUADROS: Record<N, number> = {1: 1660, 2: 1650, 3: 1924, 4: 2028, 5: 2512};
export const FINAL_Q = 610;
const ORDEM: N[] = [1, 2, 3, 4, 5];
export const DURACAO = ORDEM.reduce((s, n) => s + QUADROS[n], 0) + FINAL_Q;

const MW = 1080;
const MH = 1920;
const video = (n: N) => staticFile(`011.ADv002Ed07/video/Destaque Ed07 ${n}a parte.mp4`);
const bib = (nome: string) => staticFile(`_biblioteca/${nome}`);
const MCT: RecorteSelo = {src: bib('selos/mct.png'), lado: 378, x0: 49, y0: 38, x1: 325, y1: 343};
const PROPRIOS = /^(Claude|SQL|DBA|AI|IA|LGPD|Code|Server|Expert|Landry|Duailibe|Microsoft|Certified|Trainer)$/i;

// projetos/011.ADv002Ed07/frames/rosto_p*.jpg, 1 quadro por segundo
const ROSTO: Record<N, ZonaRosto> = {
  1: {x0: 215, y0: 510, x1: 830, y1: 1300},
  2: {x0: 205, y0: 445, x1: 765, y1: 1070},
  3: {x0: 205, y0: 465, x1: 750, y1: 1070},
  4: {x0: 130, y0: 480, x1: 760, y1: 1095},
  5: {x0: 270, y0: 445, x1: 790, y1: 1080},
};
const BLOCOS = Object.fromEntries(ORDEM.map((n) => [n, montarBlocos(PALAVRAS[n])])) as Record<N, ReturnType<typeof montarBlocos>>;

type Rect = {x: number; y: number; w: number; h: number};
type Janela = {de: number; ate: number; tipo: 'print' | 'tema'};
type Zoom = [de: number, ate: number, z0: number, z1: number];

// Telas divididas de cada parte
const JANELAS: Record<N, Janela[]> = {
  1: [{de: 11.55, ate: 17.5, tipo: 'print'}],
  2: [{de: 4.1, ate: 12.42, tipo: 'print'}, {de: 17.1, ate: 24.42, tipo: 'tema'}],
  3: [{de: 14.3, ate: 19.2, tipo: 'print'}, {de: 21.05, ate: 23.95, tipo: 'print'}],
  4: [{de: 21.72, ate: 26.8, tipo: 'tema'}, {de: 29.3, ate: 99, tipo: 'tema'}],
  5: [],
};
// Aproximações: lenta durante a frase, seca na palavra forte
const ZOOMS: Record<N, Zoom[]> = {
  1: [[0, 1.98, 1, 1.05], [1.98, 7.46, 1, 1.04], [7.46, 9.06, 1.06, 1.06], [17.5, 19.18, 1.06, 1.06], [19.18, 22.48, 1, 1.05], [22.48, 25.1, 1, 1.03], [25.1, 27.7, 1.06, 1.06]],
  2: [[0, 3.9, 1, 1.07], [12.42, 14.04, 1, 1.03], [14.04, 15.86, 1.12, 1.12], [15.86, 17.1, 1, 1.03], [26.26, 27.6, 1.08, 1.08]],
  3: [[0, 2.76, 1, 1.07], [6.08, 8.72, 1.08, 1.08], [8.72, 11.46, 1, 1.06], [12.68, 14.3, 1.08, 1.08], [19.3, 21.05, 1, 1.04], [26.28, 29.7, 1, 1.05], [29.7, 32.1, 1.12, 1.12]],
  4: [[0, 2.64, 1, 1.06], [5.16, 7.58, 1, 1.05], [7.58, 8.82, 1.12, 1.12], [8.82, 12.6, 1, 1.07], [12.6, 17.9, 1.05, 1.1], [17.9, 19.84, 1, 1.03], [26.9, 29.2, 1, 1.06]],
  5: [[0, 3.19, 1, 1.05], [3.19, 6.79, 1.08, 1.08], [6.79, 8.91, 1, 1.04], [8.91, 11.87, 1.08, 1.08], [11.87, 13.27, 1, 1.03], [16.79, 19.75, 1.05, 1.1], [19.75, 21.39, 1, 1.03], [23.73, 26.81, 1.04, 1.04], [26.81, 30.95, 1.08, 1.12], [34.09, 35.65, 1.08, 1.08], [35.65, 40.73, 1, 1.04], [40.73, 41.9, 1.06, 1.06]],
};
const zoom = (n: N, t: number) => {
  const z = ZOOMS[n].find(([a, b]) => t >= a && t < b);
  return z ? interpolate(t, [z[0], z[1]], [z[2], z[3]], {...clamp, easing: suave}) : 1;
};

type Split = {card: Retangulo; painel: Rect; titulo: Rect; tam: number; seg: {x: number; y: number; w: number}};
type Geo = {
  W: number; H: number; k: number; quad: boolean;
  base: number; ganho: number; cx: number; cy: (n: N) => number;
  chipY: number;
  legenda: (n: N) => number; tamLegenda: number;
  faixa: (n: N) => Faixa;
  print: Split; tema: Split;
  tipo: {escala: number; centroY: number};
  img: {y: number; dy: number};
  brollY: number; brollTexto: number;
  ssms: Rect;
  selo: {x: number; y: number; h: number};
  escudo: Faixa;
  cta: {y: number; tam: [number, number]; linha: boolean; seta: {x: number; y0: number; y1: number; largura: number}; lotes: Faixa};
  finalY: number;
};

const splitV: Split = {card: {x: 140, y: 1150, w: 800, h: 640, r: 30}, painel: {x: 40, y: 388, w: 1000, h: 690}, titulo: {x: 0, y: 270, w: 1080, h: 90}, tam: 82, seg: {x: 110, y: 1106, w: 860}};
const VERTICAL: Geo = {
  W: 1080, H: 1920, k: 1, quad: false,
  base: 1.15, ganho: 1, cx: 540, cy: (n) => (n === 1 ? 890 : 800),
  chipY: 262,
  legenda: (n) => (n === 1 ? 1322 : 1216), tamLegenda: 54,
  faixa: (n) => ({x: 540, y: n === 1 ? 1430 : 1340, s: 1}),
  print: splitV, tema: splitV,
  tipo: {escala: 1, centroY: 0.44},
  img: {y: 330, dy: 0},
  brollY: 0, brollTexto: 1090,
  ssms: {x: 40, y: 430, w: 1000, h: 1120},
  selo: {x: 34, y: 560, h: 190},
  escudo: {x: 540, y: 1440, s: 0.82},
  cta: {y: 1206, tam: [58, 104], linha: false, seta: {x: 540, y0: 1385, y1: 1440, largura: 15}, lotes: {x: 540, y: 1206, s: 1}},
  finalY: 0,
};
const QUADRADO: Geo = {
  W: 1080, H: 1080, k: 0.72, quad: true,
  base: 1.1, ganho: 0.4, cx: 540, cy: (n) => (n === 1 ? 505 : 495),
  chipY: 26,
  legenda: () => 902, tamLegenda: 44,
  faixa: () => ({x: 540, y: 968, s: 0.62}),
  print: {card: {x: 320, y: 640, w: 440, h: 400, r: 26}, painel: {x: 40, y: 132, w: 1000, h: 484}, titulo: {x: 0, y: 36, w: 1080, h: 70}, tam: 62, seg: {x: 40, y: 1052, w: 1000}},
  tema: {card: {x: 734, y: 110, w: 322, h: 800, r: 26}, painel: {x: 24, y: 190, w: 690, h: 720}, titulo: {x: 24, y: 104, w: 690, h: 70}, tam: 54, seg: {x: 24, y: 962, w: 1032}},
  tipo: {escala: 0.8, centroY: 0.48},
  img: {y: 96, dy: 160},
  brollY: -330, brollTexto: 740,
  ssms: {x: 40, y: 140, w: 1000, h: 900},
  selo: {x: 26, y: 300, h: 180},
  escudo: {x: 130, y: 380, s: 0.8},
  cta: {y: 912, tam: [58, 58], linha: true, seta: {x: 1022, y0: 860, y1: 1010, largura: 13}, lotes: {x: 520, y: 912, s: 0.86}},
  finalY: -430,
};

// ---------- Câmera ----------
const progresso = (t: number, j: {de: number; ate: number}) =>
  Math.min(interpolate(t, [j.de, j.de + 0.4], [0, 1], {...clamp, easing: suave}), interpolate(t, [j.ate - 0.4, j.ate], [1, 0], {...clamp, easing: suave}));

// Leva o centro da zona do rosto para (cx, cy), sem borda preta. A parte 1 já foi gravada de perto: base 1.
const cameraLayout = (g: Geo, n: N, t: number): LayoutCamera => {
  const r = ROSTO[n];
  const z = (n === 1 ? 1 : g.base) * (1 + (zoom(n, t) - 1) * g.ganho);
  const cheia: LayoutCamera = {
    card: {x: 0, y: 0, w: g.W, h: g.H, r: 0},
    video: {
      x: Math.min(0, Math.max(g.W - MW * z, g.cx - ((r.x0 + r.x1) / 2) * z)),
      y: Math.min(0, Math.max(g.H - MH * z, g.cy(n) - ((r.y0 + r.y1) / 2) * z)),
      scale: z,
    },
  };
  const j = JANELAS[n].find((i) => progresso(t, i) > 0);
  return j ? misturarLayouts(cheia, layoutCard(g[j.tipo].card, r, MW, MH), progresso(t, j)) : cheia;
};

const MOLDURA = '0 0 0 3px rgba(217,119,87,.75), 0 24px 70px rgba(0,0,0,.55)';
const ContornoCard: React.FC<{c: Retangulo; j: Janela}> = ({c, j}) => (
  <div style={{position: 'absolute', left: c.x, top: c.y, width: c.w, height: c.h, borderRadius: c.r, boxShadow: MOLDURA, opacity: interpolate(progresso(useT(), j), [0.85, 1], [0, 1], clamp)}} />
);
// Conteúdo da tela dividida: só aparece com a câmera já em ~70% do caminho
const NoSplit: React.FC<{j: Janela; children: React.ReactNode}> = ({j, children}) => {
  const t = useT();
  const op = Math.min(interpolate(t, [j.de + 0.24, j.de + 0.38], [0, 1], clamp), interpolate(t, [j.ate - 0.42, j.ate - 0.28], [1, 0], clamp));
  return <AbsoluteFill style={{opacity: op}}>{children}</AbsoluteFill>;
};

// ---------- Peças comuns ----------
const Chip: React.FC<{g: Geo; de: number; ate: number; children: string; tamanho?: number; y?: number}> = ({g, de, ate, children, tamanho = 88, y}) => (
  <Trecho de={de} ate={ate}>
    <ChipClaude t0={de} t1={ate - 0.07} x={g.W / 2} y={y ?? g.chipY} tamanho={tamanho * g.k}>{children}</ChipClaude>
  </Trecho>
);
const Titulo: React.FC<{g: Geo; s: Split; de: number; ate: number; n?: string; children: string}> = ({s, de, ate, n, children}) =>
  n ? (
    <TituloTema t0={de} t1={ate - 1 / 60} n={n} x={s.titulo.x} y={s.titulo.y} w={s.titulo.w} tamanho={s.tam}>{children}</TituloTema>
  ) : (
    <Trecho de={de} ate={ate}><ChipClaude t0={de} t1={ate - 0.07} x={s.titulo.x + s.titulo.w / 2} y={s.titulo.y - 12} max={s.titulo.w - 60} tamanho={s.tam * 0.94}>{children}</ChipClaude></Trecho>
  );

// SSMS em enquadramento fixo, sem legenda por cima
const TelaSSMS: React.FC<{g: Geo; de: number; ate: number; src: string; rx: number; ry: number; rw: number; inicio: number; vel: number; titulo: string; tTitulo: number}> = ({g, de, ate, src, rx, ry, rw, inicio, vel, titulo, tTitulo}) => {
  const {fps} = useVideoConfig();
  const p = g.ssms;
  return (
    <Trecho de={de} ate={ate}>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 30%, rgba(217,119,87,.2), transparent 65%), ${CLAUDE.tinta}`}}>
        <div style={{position: 'absolute', left: p.x, top: p.y, width: p.w, height: p.h, overflow: 'hidden', borderRadius: 22, boxShadow: MOLDURA}}>
          <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `scale(${p.w / rw}) translate(${-rx}px, ${-ry}px)`}}>
            <OffthreadVideo src={src} muted trimBefore={Math.round(inicio * fps)} playbackRate={vel} style={{width: 1080, height: 1920, maxWidth: 'none'}} />
          </div>
        </div>
      </AbsoluteFill>
      <ChipClaude t0={tTitulo} t1={ate - 0.07} x={g.W / 2} y={g.chipY} tamanho={84 * g.k}>{titulo}</ChipClaude>
    </Trecho>
  );
};
const Contador: React.FC<{g: Geo; t0: number; t1: number; tFim: number}> = ({g, t0, t1, tFim}) => {
  const n = Math.round(interpolate(useT(), [t0, tFim], [1, 25], {...clamp, easing: suave}));
  return <ChipClaude t0={t0} t1={t1} x={g.W / 2} y={g.chipY} tamanho={110 * g.k}>{`+${n} anos`}</ChipClaude>;
};
const ef = (som: keyof typeof VOLUME_CLAUDE, ...ts: number[]) => ts.map((t) => ({t, som, volume: VOLUME_CLAUDE[som]}));

type Cena = {fundo?: React.FC<{g: Geo}>; frente: React.FC<{g: Geo}>; ocultas: [number, number][]; efeitos: ReturnType<typeof ef>};

// ---------- Prints reais: trechos íntegros ----------
const P = {
  diag: {src: bib('prints/claude-code-diagnostico.png'), larguraPrint: 957},
  doc: {src: bib('prints/claude-code-documentacao.png'), larguraPrint: 957},
  proc: {src: bib('prints/claude-code-procedure.png'), larguraPrint: 957},
  indice: {src: bib('prints/claude-indice-clusterizado.png'), larguraPrint: 957},
  backups: {src: bib('prints/claude-code-ultimos-backups.png'), larguraPrint: 957},
  erro: {src: bib('prints/claude-backup-erro-112.png'), larguraPrint: 1618},
};
const PEDIDO = '#F3F3F3';
const BRANCO = '#fff';
const DIAG: RecortePrint[] = [
  {x: 203, y: 166, w: 654, h: 35, t: 11.82, fundo: PEDIDO},
  {x: 54, y: 366, w: 526, h: 35, t: 12.1, fundo: BRANCO},
  {x: 54, y: 514, w: 700, h: 206, t: 12.3, fundo: BRANCO, marca: {x0: 59, x1: 281, y: 571, h: 32, t: 12.94}},
];
const DOC = (quad: boolean): RecortePrint[] => [
  {x: 54, y: 128, w: 726, h: 36, t: 14.2, fundo: BRANCO, marca: {x0: 60, x1: 752, y: 131, h: 30, t: 14.45}},
  ...(quad ? [] : [{x: 54, y: 187, w: 726, h: 66, t: 14.75, fundo: BRANCO}]),
  {x: 54, y: 276, w: 600, h: quad ? 208 : 262, t: 15.08, fundo: BRANCO},
];
const INDICE: RecortePrint[] = [
  {x: 281, y: 164, w: 474, h: 36, t: 4.58, fundo: PEDIDO},
  {x: 54, y: 336, w: 760, h: 98, t: 5.1, fundo: BRANCO},
  {x: 66, y: 464, w: 420, h: 64, t: 6.52, fundo: BRANCO, marca: {x0: 82, x1: 482, y: 468, h: 27, t: 6.88}},
];
const ERRO: RecortePrint[] = [
  {x: 1047, y: 160, w: 366, h: 50, t: 8.14, fundo: PEDIDO, marca: {x0: 1285, x1: 1406, y: 164, h: 42, t: 10.08}},
  {x: 84, y: 456, w: 828, h: 52, t: 10.44, fundo: BRANCO},
  {x: 105, y: 692, w: 846, h: 96, t: 11.32, fundo: BRANCO},
];
const COPILOTO: RecortePrint[] = [
  {x: 366, y: 158, w: 599, h: 54, t: 14.62, fundo: PEDIDO},
  {x: 84, y: 456, w: 828, h: 52, t: 16.24, fundo: BRANCO},
  {x: 105, y: 692, w: 846, h: 96, t: 17.24, fundo: BRANCO, marca: {x0: 110, x1: 948, y: 742, h: 42, t: 17.58}},
];
const PROC = (quad: boolean): RecortePrint[] => [
  {x: 54, y: 393, w: 546, h: 36, t: 20.6, fundo: BRANCO},
  quad
    ? {x: 54, y: 544, w: 350, h: 200, t: 21.0, fundo: BRANCO, marca: {x0: 60, x1: 378, y: 600, h: 32, t: 21.46}}
    : {x: 54, y: 544, w: 800, h: 200, t: 21.0, fundo: BRANCO, marca: {x0: 60, x1: 378, y: 600, h: 32, t: 21.46}},
];
const BACKUPS: RecortePrint[] = [
  {x: 224, y: 154, w: 394, h: 35, t: 21.36, fundo: PEDIDO},
  {x: 54, y: 354, w: 520, h: 36, t: 21.82, fundo: BRANCO, marca: {x0: 61, x1: 283, y: 357, h: 30, t: 22.2}},
  {x: 54, y: 500, w: 660, h: 206, t: 22.56, fundo: BRANCO},
];

// ---------- Parte 1: a provocação ----------
const P1: Cena = {
  fundo: ({g}) => (
    <Trecho de={11.82} ate={17.5}>
      <NoSplit j={JANELAS[1][0]}>
        <Trecho de={11.82} ate={14.2}><PrintClaude {...P.diag} recortes={DIAG} {...g.print.painel} t1={99} /></Trecho>
        <Trecho de={14.2} ate={17.5}><PrintClaude {...P.doc} recortes={DOC(g.quad)} {...g.print.painel} t1={99} /></Trecho>
      </NoSplit>
    </Trecho>
  ),
  frente: ({g}) => (
    <>
      <Chip g={g} de={0.56} ate={1.98}>Você teria coragem?</Chip>
      <Chip g={g} de={1.98} ate={5.56} tamanho={100}>Conectar uma IA</Chip>
      <Chip g={g} de={5.56} ate={7.46}>No seu SQL Server?</Chip>
      <Trecho de={1.98} ate={7.46}><Conexao f={g.faixa(1)} t0={1.98} t1={7.39} tA={3.18} tLinha={4.3} tB={6.0} a="IA" b="SQL Server" /></Trecho>
      <Chip g={g} de={7.46} ate={9.06} tamanho={100}>Imagina pedir</Chip>
      <Trecho de={9.06} ate={11.75}>
        <BRollClaude src={bib('telas/volume-de-dados.mp4')} de={9.06} ate={11.75} inicio={3} veu={0.5} w={1080} h={2049} y={g.quad ? -484 : -64}>
          <TextoClaude t0={10.06} y={g.quad ? 120 : 420} tamanho={150 * (g.quad ? 0.85 : 1)} cor={CLAUDE.coral}>SAÚDE</TextoClaude>
          <TextoClaude t0={10.96} y={g.quad ? 260 : 590} tamanho={104 * (g.quad ? 0.85 : 1)}>DO SERVIDOR</TextoClaude>
          <CurvaMonitor t0={9.1} t1={11.5} x={90} y={g.quad ? 480 : 860} w={900} h={g.quad ? 400 : 480} />
        </BRollClaude>
      </Trecho>
      <Titulo g={g} s={g.print} de={12.3} ate={14.2}>Problemas</Titulo>
      <Titulo g={g} s={g.print} de={14.2} ate={17.1}>Documentar</Titulo>
      <Chip g={g} de={17.76} ate={19.18} tamanho={100}>Já é possível</Chip>
      <Chip g={g} de={19.88} ate={22.48} tamanho={96}>A maneira certa</Chip>
      <Chip g={g} de={25.1} ate={26.1} tamanho={110}>Segurança</Chip>
      <Chip g={g} de={26.1} ate={27.8} tamanho={110}>Segurança + LGPD</Chip>
      <Trecho de={25.1}><Escudo f={g.escudo} t0={25.6} t1={99} /></Trecho>
    </>
  ),
  ocultas: [[9.06, 17.5]],
  efeitos: [...ef('pop', 3.18), ...ef('impacto', 6.0), ...ef('whoosh', 8.86, 11.55, 17.1), ...ef('check', 26.05)],
};

// ---------- Parte 2: do copia e cola ao próximo nível ----------
const TEMAS2 = [17.44, 19.18, 20.54, 22.74];
const P2: Cena = {
  fundo: ({g}) => {
    const [a, b] = JANELAS[2];
    const p = g.tema.painel;
    return (
      <>
        <Trecho de={4.1} ate={12.42}>
          <NoSplit j={a}>
            <Trecho de={4.58} ate={7.64}><PrintClaude {...P.indice} recortes={INDICE} {...g.print.painel} t1={99} /></Trecho>
            <Trecho de={7.64} ate={12.42}><PrintClaude {...P.erro} recortes={ERRO.map((r, i) => (i ? r : {...r, t: 7.64}))} {...g.print.painel} t1={99} /></Trecho>
          </NoSplit>
        </Trecho>
        <Trecho de={17.1} ate={24.42}>
          <NoSplit j={b}>
            <Trecho de={17.44} ate={19.18}><PlanoExecucao {...p} t0={17.44} tVira={18.5} /></Trecho>
            <Trecho de={19.18} ate={20.54}><Deadlock {...p} t0={19.18} tCiclo={19.95} tSolta={20.1} /></Trecho>
            <Trecho de={20.54} ate={22.74}><PrintClaude {...P.proc} recortes={PROC(g.quad)} {...p} t1={99} /></Trecho>
            <Trecho de={22.74} ate={24.42}>
              <TarefasAutomaticas {...p} t0={22.74} itens={[{t: 22.95, texto: 'Checar backups'}, {t: 23.2, texto: 'Checar jobs'}, {t: 23.48, texto: 'Health check'}, {t: 23.75, texto: 'Relatório pronto'}]} />
            </Trecho>
          </NoSplit>
        </Trecho>
      </>
    );
  },
  frente: ({g}) => (
    <>
      <Chip g={g} de={0.8} ate={3.76} tamanho={96}>Você já usa IA?</Chip>
      <Titulo g={g} s={g.print} de={4.58} ate={6.88}>Perguntas</Titulo>
      <Titulo g={g} s={g.print} de={6.88} ate={8.14}>Scripts</Titulo>
      <Titulo g={g} s={g.print} de={8.14} ate={12.02}>Copia e cola</Titulo>
      <Chip g={g} de={14.04} ate={15.86} tamanho={116}>Muito além</Chip>
      <Trecho de={17.1} ate={24.42}>
        <NoSplit j={JANELAS[2][1]}>
          {['PLANO DE EXECUÇÃO', 'DEADLOCK', 'PROCEDURES', 'AUTOMAÇÃO'].map((nome, i) => (
            <Titulo key={nome} g={g} s={{...g.tema, tam: g.tema.tam * (i ? 1 : 0.86)}} de={TEMAS2[i]} ate={TEMAS2[i + 1] ?? 24.42} n={`0${i + 1}`}>{nome}</Titulo>
          ))}
          <Segmentos {...g.tema.seg} tempos={TEMAS2} />
        </NoSplit>
      </Trecho>
      <Trecho de={24.42} ate={26.26}>
        <TelaImagem src={bib('imagens/mesa-madrugada.png')} de={24.42} ate={26.26} luz={{t: 25.1, de: 1, ate: 0.55}} escala={g.tipo.escala} {...g.img} linhas={[
          {t: 24.42, texto: 'CONSOMEM', tamanho: 130},
          {t: 25.1, texto: 'HORAS', tamanho: 230, destaque: true},
        ]} />
      </Trecho>
      <Chip g={g} de={26.26} ate={27.6} tamanho={96}>Do seu trabalho</Chip>
    </>
  ),
  ocultas: [[4.1, 12.42], [17.1, 26.26]],
  efeitos: [...ef('whoosh', 4.0, 12.02, 17.0, 24.22), ...ef('impacto', 14.04), ...ef('check', 18.6), ...ef('pop', 23.75)],
};

// ---------- Parte 3: o workshop ----------
const Agenda: React.FC<{g: Geo; t0: number; t1: number}> = ({g, t0, t1}) => (
  <AgendaDias f={g.faixa(3)} t0={t0} t1={t1} dias={[{titulo: 'DIA 1', texto: 'Claude AI', t: 12.86, tTexto: 14.62, tCheck: 19.2}, {titulo: 'DIA 2', texto: 'Claude Code', t: 19.26, tTexto: 21.36}]} />
);
const P3: Cena = {
  fundo: ({g}) => (
    <>
      <Trecho de={14.3} ate={19.2}><NoSplit j={JANELAS[3][0]}><PrintClaude {...P.erro} recortes={COPILOTO} {...g.print.painel} t1={99} /></NoSplit></Trecho>
      <Trecho de={21.05} ate={23.62}><NoSplit j={JANELAS[3][1]}><PrintClaude {...P.backups} recortes={BACKUPS} {...g.print.painel} t1={99} /></NoSplit></Trecho>
    </>
  ),
  frente: ({g}) => (
    <>
      <Chip g={g} de={0.58} ate={2.76} tamanho={100}>Foi por isso</Chip>
      <Trecho de={2.76} ate={6.08}>
        <TelaClaude de={2.76} ate={6.08} tema="clara" largura={g.W} altura={g.H} escala={g.tipo.escala} centroY={g.tipo.centroY} linhas={[
          {t: 2.76, texto: 'WORKSHOP', tamanho: 160},
          {t: 3.34, texto: '7ª EDIÇÃO', tamanho: 220, destaque: true},
          {t: 4.66, texto: 'SQL Server Expert', tamanho: 74, mono: true},
        ]} />
      </Trecho>
      <Chip g={g} de={6.38} ate={8.06}>Nos dias</Chip>
      <Chip g={g} de={8.06} ate={8.72} tamanho={100}>De janeiro</Chip>
      <Trecho de={6.38} ate={8.72}><FolhasCalendario f={g.faixa(3)} t1={8.65} folhas={[{t: 6.38, dia: 'SÁB', numero: '23'}, {t: 7.32, dia: 'DOM', numero: '24'}]} /></Trecho>
      <Chip g={g} de={9.14} ate={11.46} tamanho={116}>2 dias</Chip>
      <Trecho de={10.7} ate={11.46}><Etiquetas f={g.faixa(3)} t1={11.39} tamanho={72} itens={[{t: 10.7, texto: 'AO VIVO', aoVivo: true}]} /></Trecho>
      <Trecho de={11.46} ate={12.68}>
        <BRollClaude src={bib('telas/notebook-codigo.mp4')} de={11.46} ate={12.68} inicio={2} veu={0.35} w={1080} h={1920} y={g.quad ? -300 : 0}>
          <TextoClaude t0={11.46} y={g.brollTexto + 40} tamanho={88 * (g.quad ? 0.85 : 1)}>TOTALMENTE</TextoClaude>
          <TextoClaude t0={11.82} y={g.brollTexto + (g.quad ? 125 : 140)} tamanho={190 * (g.quad ? 0.8 : 1)} cor={CLAUDE.coral}>PRÁTICO</TextoClaude>
        </BRollClaude>
      </Trecho>
      <Chip g={g} de={12.86} ate={14.35} tamanho={100}>Primeiro dia</Chip>
      <Trecho de={12.86} ate={14.35}><Agenda g={g} t0={12.86} t1={14.28} /></Trecho>
      <Titulo g={g} s={g.print} de={14.72} ate={16.24}>Claude AI</Titulo>
      <Titulo g={g} s={g.print} de={16.24} ate={18.82}>Seu copiloto</Titulo>
      <Chip g={g} de={19.26} ate={21.1} tamanho={100}>Segundo dia</Chip>
      <Trecho de={19.2} ate={21.1}><Agenda g={g} t0={19.2} t1={21.03} /></Trecho>
      <Titulo g={g} s={g.print} de={21.4} ate={23.62}>Claude Code</Titulo>
      <TelaSSMS g={g} de={23.62} ate={26.28} src={bib('telas/ssms-servidor.mp4')} rx={12} ry={252} rw={904} inicio={0} vel={0.6} titulo="Conectado ao servidor" tTitulo={23.62} />
      <Trecho de={26.28} ate={29.7}><DiagnosticoExecucao y={g.chipY + 10} tam={62 * (g.quad ? 0.85 : 1)} tA={26.28} tSeta={27.3} tB={27.92} t1={29.6} textoA="EXECUTAR" textoB="AUTOMATIZAR" /></Trecho>
      <Chip g={g} de={29.7} ate={32.2} tamanho={96}>No seu dia a dia</Chip>
    </>
  ),
  ocultas: [[2.76, 6.08], [11.46, 12.68], [14.3, 19.2], [21.05, 26.28]],
  efeitos: [...ef('whoosh', 2.56, 11.26, 14.2, 20.95, 26.08), ...ef('impacto', 3.34), ...ef('pop', 6.38, 12.86), ...ef('check', 19.3)],
};

// ---------- Parte 4: a objeção de segurança ----------
const P4: Cena = {
  fundo: ({g}) => {
    const [a, b] = JANELAS[4];
    const p = g.tema.painel;
    return (
      <>
        <Trecho de={21.72} ate={26.8}>
          <NoSplit j={a}>
            <PodeNaoPode {...p} t0={22.02} itens={[
              {t: 22.1, tMarca: 23.02, texto: 'Consultar', pode: true},
              {t: 22.25, tMarca: 23.3, texto: 'Diagnosticar', pode: true},
              {t: 22.4, tMarca: 24.08, texto: 'Alterar dados', pode: false},
              {t: 22.55, tMarca: 24.8, texto: 'Apagar tabelas', pode: false},
            ]} />
          </NoSplit>
        </Trecho>
        <Trecho de={29.3}><NoSplit j={b}><PareceCorreta {...p} t0={29.6} tDica={29.92} tCheck={32.2} tX={33.2} /></NoSplit></Trecho>
      </>
    );
  },
  frente: ({g}) => (
    <>
      <Chip g={g} de={0.74} ate={1.84}>Você pode pensar</Chip>
      <Chip g={g} de={1.84} ate={2.64} tamanho={100}>Mas não é…</Chip>
      <Trecho de={2.64} ate={5.16}>
        <TelaImagem src={bib('imagens/cofre-aberto.png')} de={2.64} ate={5.16} luz={{t: 2.64, de: 0.4, ate: 1.15}} veu={0.55} escala={g.tipo.escala} {...g.img} linhas={[
          {t: 2.64, texto: 'PERIGOSO?', tamanho: 168, destaque: true},
          {t: 3.9, texto: 'dar acesso ao banco', tamanho: 58, mono: true},
        ]} />
      </Trecho>
      <Chip g={g} de={6.0} ate={7.58}>Para uma IA?</Chip>
      <Chip g={g} de={7.58} ate={8.82} tamanho={120}>Pode ser</Chip>
      <Chip g={g} de={9.42} ate={11.52}>Se não souber como</Chip>
      <Chip g={g} de={11.52} ate={12.6} tamanho={96}>Maneira correta</Chip>
      <Chip g={g} de={13.3} ate={17.85}>Antes de conectar</Chip>
      <Trecho de={14.08} ate={17.85}><ConexaoTravada f={g.faixa(4)} t0={14.08} t1={17.78} tA={15.0} tB={16.24} a="Claude Code" b="SQL Server" /></Trecho>
      <Chip g={g} de={19.24} ate={19.84} tamanho={130}>Cinco</Chip>
      <Trecho de={19.84} ate={22.02}>
        <TelaImagem src={bib('imagens/camadas-seguranca.png')} de={19.84} ate={22.02} veu={0.5} escala={g.tipo.escala} {...g.img} sobre={<CincoArcos tempos={[19.95, 20.25, 20.55, 20.85, 21.15]} />} linhas={[
          {t: 19.84, texto: '5 CAMADAS', tamanho: 165, destaque: true},
          {t: 20.64, texto: 'DE SEGURANÇA', tamanho: 112},
        ]} />
      </Trecho>
      <Titulo g={g} s={g.tema} de={23.02} ate={23.84}>O que pode</Titulo>
      <Titulo g={g} s={g.tema} de={23.84} ate={26.4}>O que não pode</Titulo>
      <Chip g={g} de={28.04} ate={29.35} tamanho={96}>Identificar</Chip>
      <Titulo g={g} s={g.tema} de={29.7} ate={32.2}>A IA sugere</Titulo>
      <Titulo g={g} s={g.tema} de={32.2} ate={33.06}>Parece correta</Titulo>
      <Titulo g={g} s={g.tema} de={33.06} ate={34}>Mas não é</Titulo>
    </>
  ),
  ocultas: [[2.64, 5.16], [19.84, 26.8], [29.3, 99]],
  efeitos: [...ef('whoosh', 2.44, 19.64, 21.8, 26.4, 29.2), ...ef('impacto', 7.58, 33.2), ...ef('pop', 16.2), ...ef('check', 23.02)],
};

// ---------- Parte 5: quem ensina e a chamada ----------
const LIMPA = 40.73; // "Espero você lá!"
const Garanta: React.FC<{g: Geo}> = ({g}) => {
  const a = useMola(37.63, 39.38);
  const b = useMola(38.53, 39.38);
  const sombra = '0 4px 20px rgba(0,0,0,.8), 0 2px 4px rgba(0,0,0,.7)';
  if (!a.ativo) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: g.cta.y, display: 'flex', flexDirection: g.cta.linha ? 'row' : 'column', alignItems: 'center', justifyContent: 'center', gap: g.cta.linha ? 18 : 2, whiteSpace: 'nowrap', fontFamily: FONTE, fontWeight: 900, letterSpacing: '-.04em', lineHeight: 1}}>
      <div style={{fontSize: g.cta.tam[0], color: CLAUDE.creme, opacity: a.op, transform: `scale(${0.82 + 0.18 * a.s})`, textShadow: sombra}}>GARANTA SEU</div>
      <div style={{fontSize: g.cta.tam[1], color: CLAUDE.coral, opacity: b.op, transform: `scale(${0.82 + 0.18 * b.s})`, textShadow: sombra}}>INGRESSO</div>
    </div>
  );
};
const Veu: React.FC = () => <AbsoluteFill style={{background: `rgba(20,20,19,${interpolate(useT(), [35.65, 35.95, LIMPA, LIMPA + 0.3], [0, 0.32, 0.32, 0], clamp)})`}} />;
const P5: Cena = {
  frente: ({g}) => (
    <>
      <Chip g={g} de={0.75} ate={2.21}>Ainda não me conhece?</Chip>
      <Trecho de={2.21} ate={6.79}><PlacaNome f={g.faixa(5)} t0={2.21} t1={6.72} nome="Landry Duailibe" cargo="Consultor SQL Server" /></Trecho>
      <Trecho de={4.91} ate={6.79}><Contador g={g} t0={4.91} t1={6.72} tFim={5.75} /></Trecho>
      <Trecho de={7.21} ate={8.91}><SeloPNG t0={7.21} t1={8.84} x={g.selo.x} y={g.selo.y} h={g.selo.h} selo={MCT} /></Trecho>
      <Chip g={g} de={7.21} ate={8.91} tamanho={72}>Microsoft Certified Trainer</Chip>
      <Chip g={g} de={9.37} ate={11.13}>Professor de pós</Chip>
      <Chip g={g} de={11.13} ate={11.87}>Banco de dados</Chip>
      <Chip g={g} de={12.75} ate={13.27} tamanho={104}>Claude AI</Chip>
      <Trecho de={13.27} ate={16.79}>
        <BRollClaude src={bib('telas/notebook-maos.mp4')} de={13.27} ate={16.79} inicio={3} veu={0.22} w={1080} h={1920} y={g.brollY}>
          <TextoClaude t0={13.27} y={g.brollTexto} tamanho={132 * (g.quad ? 0.8 : 1)} cor={CLAUDE.coral}>TODOS OS DIAS</TextoClaude>
          <TextoClaude t0={15.77} y={g.brollTexto + (g.quad ? 130 : 170)} tamanho={58 * (g.quad ? 0.8 : 1)} mono>nas minhas consultorias</TextoClaude>
        </BRollClaude>
      </Trecho>
      <Chip g={g} de={17.97} ate={19.75}>Minha experiência</Chip>
      <Trecho de={21.39} ate={23.73}>
        <TelaClaude de={21.39} ate={23.73} largura={g.W} altura={g.H} escala={g.tipo.escala} centroY={g.tipo.centroY} linhas={[{t: 21.39, texto: 'A IA NÃO', tamanho: 190}, {t: 22.31, texto: 'SUBSTITUI', tamanho: 230, destaque: true}]} />
      </Trecho>
      <Chip g={g} de={23.73} ate={26.81}>O seu conhecimento</Chip>
      <Chip g={g} de={28.33} ate={30.95} tamanho={104}>Potencializa</Chip>
      <Trecho de={28.33} ate={30.95}><BarraConhecimento f={g.faixa(5)} t0={28.33} t1={30.88} tTexto={30.11} tCheia={30.5} /></Trecho>
      <TelaSSMS g={g} de={30.95} ate={34.09} src={bib('telas/ssms-ia.mp4')} rx={84} ry={312} rw={946} inicio={0} vel={1} titulo="Quer aprender?" tTitulo={31.65} />
      <Chip g={g} de={34.09} ate={35.65} tamanho={104}>IA na prática</Chip>
      <Trecho de={35.65}>
        <Veu />
        <PilulaClaude t0={35.65} t1={LIMPA} x={g.W / 2} y={g.chipY} tamanho={78 * g.k}>Toque no link</PilulaClaude>
        <Garanta g={g} />
      </Trecho>
      <Trecho de={39.45} ate={LIMPA}><DegrausLote f={g.cta.lotes} t0={39.45} t1={LIMPA - 0.07} tempos={[39.5, 39.75, 40.05]} /></Trecho>
      <Trecho de={36.61} ate={LIMPA}><SetaBaixo t0={36.61} {...g.cta.seta} /></Trecho>
    </>
  ),
  ocultas: [[13.27, 16.79], [21.39, 23.73], [30.95, 34.09], [37.3, LIMPA]],
  efeitos: [...ef('pop', 2.21, 7.21, 35.65), ...ef('whoosh', 13.07, 16.59, 30.75), ...ef('impacto', 22.31), ...ef('swish', 36.61)],
};

const CENAS: Record<N, Cena> = {1: P1, 2: P2, 3: P3, 4: P4, 5: P5};

const Parte: React.FC<{g: Geo; n: N}> = ({g, n}) => {
  const t = useT();
  const {fundo: Fundo, frente: Frente, ocultas, efeitos} = CENAS[n];
  return (
    <AbsoluteFill style={{background: CLAUDE.tinta, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 30%, rgba(217,119,87,.2), transparent 65%), ${CLAUDE.tinta}`}} />
      {/* painéis atrás da câmera, que passa por cima ao virar card */}
      {Fundo && <Fundo g={g} />}
      {/* UMA instância contínua do master da parte, com o áudio original */}
      <CameraCard layout={cameraLayout(g, n, t)} sombra={false}>
        <OffthreadVideo src={video(n)} style={{width: MW, height: MH, maxWidth: 'none'}} />
      </CameraCard>
      {JANELAS[n].map((j) => <Trecho key={j.de} de={j.de} ate={Math.min(j.ate, QUADROS[n] / FPS)}><ContornoCard c={g[j.tipo].card} j={j} /></Trecho>)}
      <Frente g={g} />
      <LegendaClaude blocos={BLOCOS[n]} top={g.legenda(n)} tamanho={g.tamLegenda} largura={g.W} oculta={ocultas} proprios={PROPRIOS} />
      <Efeitos lista={efeitos} />
    </AbsoluteFill>
  );
};

// final padrão: clipe inteiro, sem edição, com o áudio dele
const Final: React.FC<{g: Geo; q: number}> = ({g, q}) => (
  <Sequence from={q} durationInFrames={FINAL_Q} premountFor={FPS}>
    <OffthreadVideo src={bib('finais/final-ed7-vertical.mp4')} style={{position: 'absolute', left: 0, top: g.finalY, width: 1080, height: 1920, maxWidth: 'none'}} />
  </Sequence>
);

const Video: React.FC<{g: Geo; partes: N[]; final: boolean}> = ({g, partes, final}) => {
  const {fps} = useVideoConfig();
  let q = 0;
  const seq = partes.map((n) => {
    const from = q;
    q += QUADROS[n];
    return <Sequence key={n} from={from} durationInFrames={QUADROS[n]} premountFor={fps}><Parte g={g} n={n} /></Sequence>;
  });
  return (
    <AbsoluteFill style={{background: CLAUDE.tinta}}>
      {seq}
      {final && <Final g={g} q={q} />}
    </AbsoluteFill>
  );
};

export const Destaque: React.FC<{n: N}> = ({n}) => <Video g={VERTICAL} partes={[n]} final={n === 5} />;
export const duracaoDestaque = (n: N) => QUADROS[n] + (n === 5 ? FINAL_Q : 0);
export const ADv002Ed07: React.FC = () => <Video g={VERTICAL} partes={ORDEM} final />;
export const ADv002Ed07Quadrado: React.FC = () => <Video g={QUADRADO} partes={ORDEM} final />;

// ---------- Versão curta ----------
// Trechos inteiros das partes, em quadros [parte, início, fim); os cortes caem em pausas da fala.
const CORTES: [n: N, de: number, ate: number][] = [[1, 0, 1344], [3, 0, 756], [4, 1071, 1284], [5, 2139, 2512]];
export const DURACAO_CURTO = CORTES.reduce((s, [, de, ate]) => s + ate - de, 0) + FINAL_Q;
const Curto: React.FC<{g: Geo}> = ({g}) => {
  const {fps} = useVideoConfig();
  let q = 0;
  const seq = CORTES.map(([n, de, ate]) => {
    const from = q;
    q += ate - de;
    return (
      <Sequence key={n} from={from} durationInFrames={ate - de} premountFor={fps}>
        <Sequence from={-de}><Parte g={g} n={n} /></Sequence>
      </Sequence>
    );
  });
  return (
    <AbsoluteFill style={{background: CLAUDE.tinta}}>
      {seq}
      <Final g={g} q={q} />
    </AbsoluteFill>
  );
};
export const ADv002Ed07Curto: React.FC = () => <Curto g={VERTICAL} />;
export const ADv002Ed07CurtoQuadrado: React.FC = () => <Curto g={QUADRADO} />;
