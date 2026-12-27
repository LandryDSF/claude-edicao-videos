import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, interpolate, staticFile, useVideoConfig} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {CameraCard, type LayoutCamera, type Retangulo, layoutCard, misturarLayouts} from '../../_shared/split-vertical';
import {Efeitos, type RecorteSelo, SeloPNG, Trecho, clamp, larguraSelo, montarBlocos, suave, useMola, useT} from '../../estilos/lima-black';
import {BRollClaude, CLAUDE, ChipClaude, FONTE, LegendaClaude, type LinhaClaude, MONO, PilulaClaude, SetaBaixo, TelaClaude, TextoClaude, VOLUME_CLAUDE} from '../../estilos/claude-v01';
import {
  BarraConhecimento, CincoArcos, Deadlock, DegrausLote, Etiquetas, type Faixa, FolhasCalendario, LinhaDoTempo, NaFaixa, PlanoExecucao, PrintClaude, type RecortePrint, Segmentos,
  TarefasAutomaticas, TelaImagem, TituloTema,
} from '../../estilos/claude-motion-v1';
import {CORPO, GANCHO} from './palavras';

// 010.ADv001bEd07, estilo Claude Motion V1: gancho novo + corpo do 010.ADv001aEd07. Roteiros: plano.md de cada projeto.
// Os tempos do CORPO são os do 001a; o componente <Corpo> desloca tudo 86 quadros. Os tempos do GANCHO são do master 001b.
// Termina com o clipe final padrão do lançamento (Método W), inteiro e sem nada por cima.

export const FPS = 60;
export const MASTER_Q = 5510; // 91,833 s
const DESLOCA_Q = 86; // o corpo do 001a começa 86 quadros mais tarde no 001b
export const FINAL_Q = 610; // 10,167 s
export const DURACAO = MASTER_Q + FINAL_Q;

const MASTER = staticFile('010.ADv001bEd07/video/ADv 001b IA no seu SQL Server Ed07.mp4');
const bib = (nome: string) => staticFile(`_biblioteca/${nome}`);
const MCT: RecorteSelo = {src: bib('selos/mct.png'), lado: 378, x0: 49, y0: 38, x1: 325, y1: 343};

const MW = 1080;
const MH = 1920;
// Gancho medido em projetos/010.ADv001bEd07/frames/rosto_gancho.jpg; corpo, no 001a.
const CORTE = 620 / 60; // tempo do 001a = quadro 706 do 001b
const ROSTO_G: ZonaRosto = {x0: 280, y0: 330, x1: 930, y1: 1020};
const ROSTO_B: ZonaRosto = {x0: 240, y0: 350, x1: 780, y1: 920};
const BLOCOS = montarBlocos(CORPO);
const BLOCOS_G = montarBlocos(GANCHO);

// Gancho, em segundos do master 001b
const DUVIDA = [5.34, 8.06] as const; // tela dividida
const G = {fim: 706 / 60, duvidas: 5.66, scripts: 6.82, aproveitando: 8.26, muito: 9.0, pouco: 9.74, tecnologia: 10.32};
// Print real do Claude (957×808): pergunta, resposta e script
const PRINT_DUVIDA = staticFile('010.ADv001bEd07/prints/claude-duvida-script.png');
const RECORTES_DUVIDA: RecortePrint[] = [
  {x: 282, y: 163, w: 476, h: 38, t: G.duvidas, fundo: '#F3F3F3'},
  {x: 56, y: 337, w: 752, h: 98, t: 5.92, fundo: '#fff'},
  {x: 72, y: 463, w: 430, h: 68, t: G.scripts, fundo: '#fff', marca: {x0: 80, x1: 484, y: 469, h: 25, t: 7.12}},
];

// Print real do Claude (1618×1020): só a conversa
const RECORTES: RecortePrint[] = [
  {x: 366, y: 158, w: 599, h: 54, t: 25.19, fundo: '#F3F3F3'},
  {x: 84, y: 456, w: 828, h: 52, t: 25.3, fundo: '#fff', marca: {x0: 380, x1: 896, y: 461, h: 42, t: 25.5}},
  {x: 105, y: 692, w: 846, h: 96, t: 25.7, fundo: '#fff'},
];
// Print real do Claude Code (957×992, janela estreita): pedido, execução e tabela
const PRINT_CODE = staticFile('010.ADv001aEd07/prints/claude-code-sqlserver-bancos-sem-bk.png');
const recortesCode = (altTabela: number): RecortePrint[] => [
  {x: 224, y: 154, w: 394, h: 35, t: 40.05, fundo: '#F3F3F3'},
  {x: 54, y: 354, w: 520, h: 36, t: 41.15, fundo: '#fff', marca: {x0: 61, x1: 283, y: 357, h: 30, t: 41.71}},
  {x: 54, y: 500, w: 660, h: altTabela, t: 42.1, fundo: '#fff'},
];

// Telas divididas: [início, fim]
const TEMAS = [24.833, 35.05] as const;
const IA = [39.69, 44.15] as const;
const T = {diag: 25.19, tuning: 26.53, deadlock: 28.03, doc: 29.93, auto: 32.91};
const CTA = 82.95;
const LIMPA = 89.31; // "Espero você lá"

const rampa = (t: number, a: number, b: number, z0: number, z1: number) => interpolate(t, [a, b], [z0, z1], {...clamp, easing: suave});
// Zoom sobre a base de cada enquadramento
const zoomG = (t: number) => {
  if (t < 4.58) return rampa(t, 0, 4.5, 1, 1.07);
  if (t < G.muito) return 1.17; // "apenas"; depois, base da tela dividida
  if (t < G.tecnologia) return 1.1;
  return rampa(t, G.tecnologia, G.fim, 1.1, 1.14);
};
const zoomB = (t: number) => {
  if (t < 19.21) return 1;
  if (t < 23.05) return 1.08;
  if (t < TEMAS[0]) return 1;
  if (t < IA[0]) return rampa(t, 35.45, 39.6, 1, 1.07);
  if (t < 47.31) return 1;
  if (t < 51.11) return rampa(t, 47.31, 49.6, 1, 1.06);
  if (t < 53.6) return 1.1;
  if (t < 57.59) return rampa(t, 53.6, 57.5, 1, 1.05);
  if (t < 62.69) return 1.14; // "entenda uma coisa"
  if (t < 65.47) return 1.03;
  if (t < 68.49) return 1.12; // "ela potencializa"
  if (t < 71.81) return rampa(t, 68.49, 71.8, 1, 1.06);
  if (t < 75.6) return 1.13; // "melhor preparado"
  if (t < 78.65) return 1;
  if (t < CTA) return 1.09;
  return rampa(t, CTA, 90.3, 1, 1.05);
};

type Rect = {x: number; y: number; w: number; h: number};
type Geo = {
  W: number; H: number; k: number;
  camera: (t: number) => LayoutCamera;
  gancho: {camera: (t: number) => LayoutCamera; y: number; tituloY: number; painel: Rect; card: Retangulo};
  faixaY: number;
  legenda: {top: number; tamanho: number};
  tipo: {escala: number; centroY: number};
  selo: {x: number; y: number; h: number};
  temas: {titulo: Rect; tam: number; painel: Rect; seg: {x: number; y: number; w: number}; card: Retangulo};
  ia: {tabela: number; painel: Rect; card: Retangulo; chipY: number; chipTam: number; faixa: Faixa};
  maos: {w: number; h: number; x: number; y: number; textoY: number};
  codigo: {w: number; h: number; x: number; y: number; textoY: number};
  cta: {y: number; tam: [number, number, number]; linha: boolean; seta: {x: number; y0: number; y1: number; largura: number}};
  finalY: number;
  faixa: Faixa;
  lotes: Faixa;
  img: {y: number; dy: number};
};

// Leva o centro da zona do rosto para (cx, cy) na tela, sem borda preta
const centrar = (r: ZonaRosto, z: number, W: number, H: number, cx: number, cy: number): LayoutCamera => ({
  card: {x: 0, y: 0, w: W, h: H, r: 0},
  video: {
    x: Math.min(0, Math.max(W - MW * z, cx - ((r.x0 + r.x1) / 2) * z)),
    y: Math.min(0, Math.max(H - MH * z, cy - ((r.y0 + r.y1) / 2) * z)),
    scale: z,
  },
});

const VERTICAL: Geo = {
  W: 1080, H: 1920, k: 1,
  camera: (t) => centrar(ROSTO_B, 1.2 * zoomB(t), 1080, 1920, 540, 750),
  gancho: {camera: (t) => centrar(ROSTO_G, zoomG(t), 1080, 1920, 560, 760), y: 140, tituloY: 170, painel: {x: 40, y: 330, w: 1000, h: 700}, card: {x: 110, y: 1090, w: 860, h: 680, r: 30}},
  faixaY: 190,
  legenda: {top: 1190, tamanho: 54},
  tipo: {escala: 1, centroY: 0.44},
  selo: {x: 26, y: 520, h: 186},
  temas: {titulo: {x: 0, y: 130, w: 1080, h: 100}, tam: 92, painel: {x: 40, y: 262, w: 1000, h: 860}, seg: {x: 110, y: 1184, w: 860}, card: {x: 110, y: 1275, w: 860, h: 595, r: 30}},
  ia: {tabela: 322, painel: {x: 40, y: 270, w: 1000, h: 776}, card: {x: 110, y: 1275, w: 860, h: 595, r: 30}, chipY: 60, chipTam: 84, faixa: {x: 540, y: 1086, s: 0.98}},
  maos: {w: 1080, h: 1920, x: 0, y: 0, textoY: 1090},
  codigo: {w: 1080, h: 1920, x: 0, y: 0, textoY: 1180},
  cta: {y: 1180, tam: [66, 160, 46], linha: false, seta: {x: 540, y0: 1560, y1: 1780, largura: 16}},
  finalY: 0,
  faixa: {x: 540, y: 1330, s: 1},
  lotes: {x: 540, y: 1330, s: 1},
  img: {y: 330, dy: 0},
};

const QUADRADO: Geo = {
  W: 1080, H: 1080, k: 0.72,
  camera: (t) => centrar(ROSTO_B, 1.18 * (1 + (zoomB(t) - 1) * 0.4), 1080, 1080, 540, 495),
  gancho: {camera: (t) => centrar(ROSTO_G, 1 + (zoomG(t) - 1) * 0.4, 1080, 1080, 580, 500), y: 24, tituloY: 14, painel: {x: 40, y: 146, w: 1000, h: 470}, card: {x: 330, y: 636, w: 420, h: 400, r: 26}},
  faixaY: 26,
  legenda: {top: 892, tamanho: 44},
  tipo: {escala: 0.8, centroY: 0.48},
  selo: {x: 26, y: 300, h: 180},
  temas: {titulo: {x: 24, y: 76, w: 690, h: 70}, tam: 62, painel: {x: 24, y: 176, w: 690, h: 690}, seg: {x: 24, y: 930, w: 1032}, card: {x: 734, y: 76, w: 322, h: 790, r: 26}},
  // no quadrado, print em cima e câmera embaixo, para a tabela ficar legível; só as três primeiras linhas
  ia: {tabela: 206, painel: {x: 40, y: 146, w: 1000, h: 470}, card: {x: 270, y: 630, w: 540, h: 322, r: 26}, chipY: 14, chipTam: 72, faixa: {x: 540, y: 962, s: 0.72}},
  maos: {w: 1080, h: 1920, x: 0, y: -330, textoY: 740},
  codigo: {w: 1080, h: 1920, x: 0, y: -300, textoY: 780},
  cta: {y: 900, tam: [62, 62, 40], linha: true, seta: {x: 1022, y0: 850, y1: 1010, largura: 13}},
  finalY: -430,
  faixa: {x: 540, y: 962, s: 0.62},
  lotes: {x: 540, y: 954, s: 0.76},
  img: {y: 96, dy: 160},
};

// ---------- Câmera ----------
const progresso = (t: number, [a, b]: readonly [number, number]) =>
  Math.min(interpolate(t, [a, a + 0.4], [0, 1], {...clamp, easing: suave}), interpolate(t, [b - 0.4, b], [1, 0], {...clamp, easing: suave}));

const cameraLayout = (g: Geo, tMaster: number): LayoutCamera => {
  if (tMaster < G.fim - 0.001) {
    const p = progresso(tMaster, DUVIDA);
    return p > 0 ? misturarLayouts(g.gancho.camera(tMaster), layoutCard(g.gancho.card, ROSTO_G, MW, MH), p) : g.gancho.camera(tMaster);
  }
  const t = Math.round(tMaster * FPS - DESLOCA_Q) / FPS;
  const cheio = g.camera(t);
  for (const [janela, card] of [[TEMAS, g.temas.card], [IA, g.ia.card]] as const) {
    const p = progresso(t, janela);
    if (p > 0) return misturarLayouts(cheio, layoutCard(card, ROSTO_B, MW, MH), p);
  }
  return cheio;
};

const MOLDURA = '0 0 0 3px rgba(217,119,87,.75), 0 24px 70px rgba(0,0,0,.55)';
const ContornoCard: React.FC<{c: Retangulo; janela: readonly [number, number]}> = ({c, janela}) => (
  <div style={{position: 'absolute', left: c.x, top: c.y, width: c.w, height: c.h, borderRadius: c.r, boxShadow: MOLDURA, opacity: interpolate(progresso(useT(), janela), [0.85, 1], [0, 1], clamp)}} />
);

// SSMS em enquadramento fixo; a altura do recorte sai da proporção do painel
const PainelSSMS: React.FC<{p: Rect; rx: number; ry: number; rw: number; src: string; inicio: number; vel: number; op: number}> = ({p, rx, ry, rw, src, inicio, vel, op}) => {
  const {fps} = useVideoConfig();
  const esc = p.w / rw;
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: p.w, height: p.h, overflow: 'hidden', borderRadius: p.w * 0.022, boxShadow: MOLDURA, opacity: op}}>
      <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `scale(${esc}) translate(${-rx}px, ${-ry}px)`}}>
        <OffthreadVideo src={src} muted trimBefore={Math.round(inicio * fps)} playbackRate={vel} style={{width: 1080, height: 1920, maxWidth: 'none'}} />
      </div>
    </div>
  );
};

// ---------- Peças deste vídeo ----------
const Chip: React.FC<{g: Geo; de: number; ate: number; texto: string; complemento?: string; tC?: number; tamC?: number; tamanho?: number; y?: number}> = ({g, de, ate, texto, complemento, tC, tamC = 46, tamanho = 84, y}) => (
  <Trecho de={de} ate={ate}>
    <ChipClaude t0={de} t1={ate - 0.07} x={g.W / 2} y={y ?? g.faixaY} tamanho={tamanho * g.k} complemento={complemento} tComplemento={tC} tamComplemento={tamC * g.k}>
      {texto}
    </ChipClaude>
  </Trecho>
);

const NomeMCT: React.FC<{g: Geo; t0: number; t1: number}> = ({g, t0, t1}) => {
  const m = useMola(t0 + 0.12, t1);
  if (!m.ativo) return null;
  return (
    <div style={{position: 'absolute', left: g.selo.x, width: larguraSelo(MCT, g.selo.h), top: g.selo.y + g.selo.h + 12, textAlign: 'center', fontFamily: FONTE, fontWeight: 800, fontSize: 34, lineHeight: 1.05, letterSpacing: '-.02em', color: CLAUDE.creme, opacity: m.op, textShadow: '0 2px 10px rgba(0,0,0,.95), 0 0 4px rgba(0,0,0,.8)'}}>
      Landry
      <br />
      Duailibe
    </div>
  );
};

// Cinco temas em tela dividida: um painel por tema
const Temas: React.FC<{g: Geo}> = ({g}) => {
  const t = useT();
  const {titulo, tam, painel, seg} = g.temas;
  const sai = interpolate(t, [TEMAS[1] - 0.4, TEMAS[1] - 0.24], [1, 0], clamp);
  const entra = interpolate(progresso(t, TEMAS), [0.7, 1], [0, 1], clamp);
  const itens = [['01', 'DIAGNÓSTICO', T.diag], ['02', 'QUERY TUNING', T.tuning], ['03', 'DEADLOCK', T.deadlock], ['04', 'DOCUMENTAÇÃO', T.doc], ['05', 'AUTOMAÇÃO', T.auto]] as const;
  return (
    <AbsoluteFill style={{opacity: Math.min(sai, entra)}}>
      {itens.map(([n, nome, t0], i) => (
        <TituloTema key={n} t0={t0} t1={(itens[i + 1]?.[2] ?? TEMAS[1]) - 1 / 60} n={n} x={titulo.x} y={titulo.y} w={titulo.w} tamanho={tam}>{nome}</TituloTema>
      ))}
      <Trecho de={T.diag} ate={T.tuning}><PrintClaude src={bib('prints/claude-backup-erro-112.png')} larguraPrint={1618} recortes={RECORTES} {...painel} t1={99} /></Trecho>
      <Trecho de={T.tuning} ate={T.deadlock}><PlanoExecucao {...painel} t0={T.tuning} tVira={27.27} /></Trecho>
      <Trecho de={T.deadlock} ate={T.doc}><Deadlock {...painel} t0={T.deadlock} tCiclo={29.1} tSolta={29.4} /></Trecho>
      <Trecho de={T.doc} ate={T.auto}><PainelSSMS p={painel} rx={12} ry={252} rw={904} src={bib('telas/ssms-servidor.mp4')} inicio={0} vel={0.55} op={1} /></Trecho>
      <Trecho de={T.auto} ate={TEMAS[1]}>
        <TarefasAutomaticas {...painel} t0={T.auto} itens={[{t: 33.1, texto: 'Checar backups'}, {t: 33.45, texto: 'Checar jobs'}, {t: 33.8, texto: 'Health check'}, {t: 34.21, texto: 'Relatório pronto'}]} />
      </Trecho>
      <Segmentos {...seg} tempos={itens.map((i) => i[2])} />
    </AbsoluteFill>
  );
};

// A linha chat → Claude Code → SQL Server some enquanto a câmera se move (senão cruza o rosto) e volta no lugar novo
const Caminho: React.FC<{g: Geo}> = ({g}) => {
  const t = useT();
  const op = interpolate(t, [IA[0] - 0.1, IA[0], IA[0] + 0.4, IA[0] + 0.55], [1, 0, 0, 1], clamp);
  return (
    <AbsoluteFill style={{opacity: op}}>
      <LinhaDoTempo f={t < IA[0] + 0.2 ? g.faixa : g.ia.faixa} t0={35.65} t1={IA[1] - 0.4} itens={[{t: 37.89, texto: 'chat'}, {t: 41.15, texto: 'Claude Code'}, {t: 43.21, texto: 'SQL Server'}]} />
    </AbsoluteFill>
  );
};

const Chamada: React.FC<{g: Geo}> = ({g}) => {
  const a = useMola(86.91, LIMPA);
  const b = useMola(87.87, LIMPA);
  const c = useMola(88.45, LIMPA);
  const [t1, t2, t3] = g.cta.tam;
  const sombra = '0 4px 20px rgba(0,0,0,.8), 0 2px 4px rgba(0,0,0,.7)';
  if (!a.ativo) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: g.cta.y, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 * g.k, whiteSpace: 'nowrap', fontFamily: FONTE, fontWeight: 900, letterSpacing: '-.04em', lineHeight: 1}}>
      <div style={{display: 'flex', flexDirection: g.cta.linha ? 'row' : 'column', alignItems: 'center', gap: g.cta.linha ? 18 : 2}}>
        <div style={{fontSize: t1, color: CLAUDE.creme, opacity: a.op, transform: `scale(${0.82 + 0.18 * a.s})`, textShadow: sombra}}>GARANTA SEU</div>
        <div style={{fontSize: t2, color: CLAUDE.coral, opacity: b.op, transform: `scale(${0.82 + 0.18 * b.s})`, textShadow: sombra}}>INGRESSO</div>
      </div>
      <div style={{fontFamily: MONO, fontWeight: 700, letterSpacing: 0, fontSize: t3, color: CLAUDE.creme, background: CLAUDE.tinta, padding: `${t3 * 0.3}px ${t3 * 0.5}px`, borderRadius: 10, opacity: c.op}}>agora</div>
    </div>
  );
};

const Veu: React.FC = () => <AbsoluteFill style={{background: `rgba(20,20,19,${interpolate(useT(), [CTA, CTA + 0.3, LIMPA, LIMPA + 0.3], [0, 0.32, 0.32, 0], clamp)})`}} />;

// ---------- Efeitos: poucos e baixos, nas transições (whoosh 0,2 s antes do corte). Nada sobre o final padrão. ----------
const ef = (som: keyof typeof VOLUME_CLAUDE, ...ts: number[]) => ts.map((t) => ({t, som, volume: VOLUME_CLAUDE[som]}));
const EFEITOS = [
  ...ef('whoosh', 10.13, 15.87, TEMAS[0] - 0.2, 34.45, IA[0] - 0.2, 45.33, 73.43),
  ...ef('impacto', 10.97, 61.27),
  ...ef('check', 47.0),
  ...ef('pop', 21.43, 51.41, 54.85, 65.83, CTA + 0.7),
  ...ef('swish', 85.17),
];
const EFEITOS_G = [...ef('pop', 4.58), ...ef('whoosh', DUVIDA[0] - 0.2), ...ef('impacto', G.muito)];

const TELAS: {de: number; ate: number; tema: 'escura' | 'clara'; linhas: LinhaClaude[]}[] = [
  {de: CORTE, ate: 13.67, tema: 'clara', linhas: [
    {t: 10.97, texto: '7ª EDIÇÃO', tamanho: 220, destaque: true},
    {t: 11.95, texto: 'WORKSHOP', tamanho: 160},
    {t: 12.31, texto: 'SQL Server Expert', tamanho: 74, mono: true},
  ]},
  {de: 60.67, ate: 62.69, tema: 'escura', linhas: [
    {t: 60.67, texto: 'A IA NÃO', tamanho: 190},
    {t: 61.27, texto: 'SUBSTITUI', tamanho: 230, destaque: true},
  ]},
];
// Trechos em tela cheia com imagem ou cena de apoio (sem legenda)
const CHEIAS: [number, number][] = [[16.07, 19.21], [45.53, 47.31], [49.63, 51.11], [73.63, 75.6]];
const MUDANCAS = [{t: 73.63, texto: 'MUDANÇAS', tamanho: 180, destaque: true}, {t: 74.25, texto: 'NO NOSSO', tamanho: 130}, {t: 74.67, texto: 'MERCADO', tamanho: 130}];

// Tudo o que vem do 001a, com os tempos dele
const Corpo: React.FC<{children: React.ReactNode}> = ({children}) => <Sequence from={DESLOCA_Q}>{children}</Sequence>;

// "aproveitando muito pouco": a barra começa a encher e trava quase vazia, sem número
const BarraPouca: React.FC<{f: Faixa}> = ({f}) => {
  const t = useT();
  const p = interpolate(t, [G.aproveitando + 0.15, G.muito, G.pouco], [0, 0.07, 0.11], {...clamp, easing: suave});
  const trava = t > G.pouco ? Math.sin((t - G.pouco) * 60) * 7 * Math.exp(-(t - G.pouco) * 9) : 0;
  const vazio = interpolate(t, [G.pouco, G.pouco + 0.3], [0, 1], clamp);
  return (
    <NaFaixa f={f} t0={G.aproveitando} t1={G.fim - 0.07}>
      <div style={{position: 'absolute', left: 40, top: 24, fontFamily: MONO, fontWeight: 700, fontSize: 40, lineHeight: 1, color: CLAUDE.creme, opacity: interpolate(t, [G.tecnologia, G.tecnologia + 0.15], [0, 1], clamp)}}>dessa tecnologia</div>
      <div style={{position: 'absolute', left: 40, right: 40, bottom: 24, height: 44, borderRadius: 22, background: 'rgba(250,249,245,.18)', overflow: 'hidden', transform: `translateX(${trava}px)`}}>
        <div style={{position: 'absolute', inset: 0, opacity: vazio, background: 'repeating-linear-gradient(115deg, rgba(250,249,245,.16) 0 10px, transparent 10px 26px)'}} />
        <div style={{position: 'relative', width: `${p * 100}%`, height: '100%', borderRadius: 22, background: `linear-gradient(90deg, ${CLAUDE.terracota}, ${CLAUDE.coral})`}} />
      </div>
    </NaFaixa>
  );
};

const Gancho: React.FC<{g: Geo}> = ({g}) => (
  <>
    <Chip g={g} de={0.66} ate={2.72} y={g.gancho.y} texto="Se você trabalha" complemento="com SQL Server" tC={1.86} tamC={50} />
    <Chip g={g} de={2.72} ate={4.58} y={g.gancho.y} texto="E ainda usa" tamanho={90} complemento="inteligência artificial" tC={3.5} tamC={46} />
    <Chip g={g} de={4.58} ate={DUVIDA[0]} y={g.gancho.y} texto="Apenas" tamanho={124} />
    <Trecho de={DUVIDA[0]} ate={DUVIDA[1]}><ContornoCard c={g.gancho.card} janela={DUVIDA} /></Trecho>
    <Chip g={g} de={G.duvidas} ate={G.scripts} y={g.gancho.tituloY} tamanho={g.ia.chipTam / g.k} texto="Tirar dúvidas" />
    <Chip g={g} de={G.scripts} ate={DUVIDA[1] - 0.33} y={g.gancho.tituloY} tamanho={g.ia.chipTam / g.k} texto="Gerar scripts" />
    <Chip g={g} de={G.aproveitando} ate={G.muito} texto="Está aproveitando" />
    <Chip g={g} de={G.muito} ate={G.fim} texto="Muito pouco" tamanho={112} />
    <Trecho de={G.aproveitando} ate={G.fim}><BarraPouca f={g.faixa} /></Trecho>
    <LegendaClaude blocos={BLOCOS_G} top={g.legenda.top} tamanho={g.legenda.tamanho} largura={g.W} oculta={[[DUVIDA[0], DUVIDA[1]], [G.fim, 999]]} />
    <Efeitos lista={EFEITOS_G} />
  </>
);

const Video: React.FC<{g: Geo}> = ({g}) => {
  const t = useT();
  const v = useVideoConfig();
  const imagem = {escala: g.tipo.escala, y: g.img.y, dy: g.img.dy};
  return (
    <AbsoluteFill style={{background: CLAUDE.tinta}}>
      <Sequence durationInFrames={MASTER_Q}>
        <AbsoluteFill style={{background: `radial-gradient(circle at 50% 30%, rgba(217,119,87,.2), transparent 65%), ${CLAUDE.tinta}`}} />
        <Corpo>
          <Trecho de={IA[0]} ate={IA[1]}>
            <PrintClaude src={PRINT_CODE} larguraPrint={957} recortes={recortesCode(g.ia.tabela)} {...g.ia.painel} t1={IA[1] - 0.28} />
          </Trecho>
        </Corpo>
        <Trecho de={DUVIDA[0] + 0.28} ate={DUVIDA[1] - 0.28}><PrintClaude src={PRINT_DUVIDA} larguraPrint={957} recortes={RECORTES_DUVIDA} {...g.gancho.painel} t1={DUVIDA[1] - 0.28} /></Trecho>

        {/* câmera: UMA instância contínua do master, com o áudio original */}
        <CameraCard layout={cameraLayout(g, t)} sombra={false}>
          <OffthreadVideo src={MASTER} style={{width: MW, height: MH, maxWidth: 'none'}} />
        </CameraCard>
        <Gancho g={g} />

        <Corpo>
        <Trecho de={TEMAS[0]} ate={TEMAS[1]}><ContornoCard c={g.temas.card} janela={TEMAS} /><Temas g={g} /></Trecho>
        <Trecho de={IA[0]} ate={IA[1]}><ContornoCard c={g.ia.card} janela={IA} /></Trecho>

        {/* apresentação (MCT só aqui) */}
        <Trecho de={13.67} ate={16.07}>
          <SeloPNG t0={13.67} t1={16.0} x={g.selo.x} y={g.selo.y} h={g.selo.h} selo={MCT} />
          <NomeMCT g={g} t0={13.67} t1={16.0} />
        </Trecho>
        <Chip g={g} de={14.17} ate={16.07} texto="Você vai aprender" />
        <Trecho de={16.07} ate={19.21}>
          <BRollClaude src={bib('telas/notebook-maos.mp4')} de={16.07} ate={19.21} inicio={3} veu={0.22} {...g.maos}>
            <TextoClaude t0={16.07} y={g.maos.textoY} tamanho={190 * Math.min(1, g.k * 1.15)} cor={CLAUDE.coral}>Claude AI</TextoClaude>
            <TextoClaude t0={18.43} y={g.maos.textoY + 210 * g.k} tamanho={58 * g.k * 1.05} mono>no dia a dia</TextoClaude>
          </BRollClaude>
        </Trecho>
        <Chip g={g} de={19.93} ate={21.43} texto="Banco de dados" />
        <Chip g={g} de={21.43} ate={23.05} texto="2 dias" tamanho={110} />
        <Chip g={g} de={23.05} ate={TEMAS[0]} texto="Cenários práticos" />

        {/* do chat ao servidor */}
        <Chip g={g} de={35.65} ate={37.89} texto="Vamos começar" />
        <Chip g={g} de={37.89} ate={IA[0]} texto="No chat" tamanho={104} />
        <Chip g={g} de={41.15} ate={IA[1] - 0.33} y={g.ia.chipY} tamanho={g.ia.chipTam} texto="Claude Code" complemento="direto no SQL Server" tC={41.71} tamC={g.ia.chipTam * 0.5} />
        <Trecho de={35.65} ate={IA[1] - 0.3}><Caminho g={g} /></Trecho>
        <Chip g={g} de={44.91} ate={45.53} texto="Cinco" tamanho={120} />
        <Trecho de={45.53} ate={47.31}>
          <TelaImagem src={bib('imagens/camadas-seguranca.png')} de={45.53} ate={47.31} veu={0.5} {...imagem} sobre={<CincoArcos tempos={[45.6, 45.85, 46.1, 46.35, 46.6]} />} linhas={[
            {t: 45.53, texto: '5 CAMADAS', tamanho: 165, destaque: true},
            {t: 46.23, texto: 'DE SEGURANÇA', tamanho: 112},
          ]} />
        </Trecho>

        {/* evento */}
        <Trecho de={47.71} ate={49.63}><Etiquetas f={g.faixa} t1={49.56} tamanho={72} itens={[{t: 47.71, texto: 'AO VIVO', aoVivo: true}, {t: 48.63, texto: 'ONLINE'}]} /></Trecho>
        <Trecho de={49.63} ate={51.11}>
          <BRollClaude src={bib('telas/notebook-codigo.mp4')} de={49.63} ate={51.11} inicio={2} veu={0.35} {...g.codigo}>
            <TextoClaude t0={49.63} y={g.codigo.textoY} tamanho={150 * Math.min(1, g.k * 1.2)}>MÃO NA</TextoClaude>
            <TextoClaude t0={50.25} y={g.codigo.textoY + 160 * Math.min(1, g.k * 1.2)} tamanho={190 * Math.min(1, g.k * 1.1)} cor={CLAUDE.coral}>MASSA</TextoClaude>
          </BRollClaude>
        </Trecho>
        <Chip g={g} de={51.21} ate={53.6} texto="Nos dias" complemento="23 e 24 de janeiro" tC={53.21} tamC={54} />
        <Trecho de={51.41} ate={53.6}><FolhasCalendario f={g.faixa} t1={53.53} folhas={[{t: 51.41, dia: 'SÁB', numero: '23'}, {t: 52.47, dia: 'DOM', numero: '24'}]} /></Trecho>

        {/* para quem é */}
        <Chip g={g} de={53.65} ate={57.59} texto="Se você é" />
        <Trecho de={54.85} ate={57.59}><Etiquetas f={g.faixa} t1={57.52} tamanho={52} itens={[{t: 54.85, texto: 'DBA'}, {t: 55.37, texto: 'DESENVOLVEDOR'}, {t: 57.07, texto: 'DADOS'}]} /></Trecho>
        <Chip g={g} de={62.69} ate={65.47} texto="Conhecimento técnico" complemento="de um bom profissional" tC={64.23} />
        <Chip g={g} de={65.83} ate={68.49} texto="Potencializa" tamanho={100} />
        <Trecho de={65.83} ate={68.49}><BarraConhecimento f={g.faixa} t0={65.83} t1={68.42} tTexto={67.69} tCheia={68.1} /></Trecho>
        <Chip g={g} de={68.93} ate={71.81} texto="Quanto antes" tamanho={96} complemento="você aprender" tC={70.15} />
        <Chip g={g} de={71.81} ate={73.63} texto="Melhor preparado" />
        <Trecho de={73.63} ate={74.41}><TelaImagem src={bib('imagens/sala-ti-vazia.png')} de={73.63} ate={75.6} {...imagem} linhas={MUDANCAS} /></Trecho>
        <Trecho de={74.41} ate={75.6}><TelaImagem src={bib('imagens/sala-ti-renovada.png')} de={73.63} ate={75.6} luz={{t: 74.41, de: 0.35, ate: 1}} veu={0.86} {...imagem} linhas={MUDANCAS} /></Trecho>

        {/* lotes */}
        <Chip g={g} de={76.43} ate={77.79} texto="Os ingressos" />
        <Chip g={g} de={77.79} ate={80.69} texto="Por lote" tamanho={100} />
        <Chip g={g} de={80.69} ate={CTA} texto="O valor aumenta" complemento="automaticamente" tC={81.71} />
        <Trecho de={77.79} ate={CTA}><DegrausLote f={g.lotes} t0={77.79} t1={CTA - 0.07} tempos={[78.15, 79.47, 80.99]} /></Trecho>

        {/* chamada */}
        <Trecho de={CTA}>
          <Veu />
          <PilulaClaude t0={83.65} t1={LIMPA} x={g.W / 2} y={g.faixaY} tamanho={74 * g.k}>Clique no link</PilulaClaude>
          <TextoClaude t0={86.07} t1={LIMPA} y={g.faixaY + 146 * g.k} tamanho={44 * g.k} mono>ou no perfil</TextoClaude>
          <Chamada g={g} />
        </Trecho>
        <Trecho de={85.17} ate={LIMPA}><SetaBaixo t0={85.17} {...g.cta.seta} /></Trecho>

        {TELAS.map((l) => (
          <Trecho key={l.de} de={l.de} ate={l.ate}>
            <TelaClaude {...l} largura={g.W} altura={g.H} escala={g.tipo.escala} centroY={g.tipo.centroY} />
          </Trecho>
        ))}

        <LegendaClaude
          blocos={BLOCOS}
          top={g.legenda.top}
          tamanho={g.legenda.tamanho}
          largura={g.W}
          oculta={[...CHEIAS, [TEMAS[0], TEMAS[1]], [IA[0], IA[1]], [86.61, LIMPA], ...TELAS.map((l): [number, number] => [l.de, l.ate])]}
        />
        <Efeitos lista={EFEITOS} />
        </Corpo>
      </Sequence>

      {/* final padrão: clipe inteiro, sem edição, com o áudio dele */}
      <Sequence from={MASTER_Q} durationInFrames={FINAL_Q} premountFor={v.fps}>
        <OffthreadVideo src={bib('finais/final-ed7-vertical.mp4')} style={{position: 'absolute', left: 0, top: g.finalY, width: 1080, height: 1920, maxWidth: 'none'}} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const ADv001bEd07: React.FC = () => <Video g={VERTICAL} />;
export const ADv001bEd07Quadrado: React.FC = () => <Video g={QUADRADO} />;
