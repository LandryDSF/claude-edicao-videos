import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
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
import {Efeitos, type Som} from '../../estilos/lima-black';
import {PALAVRAS} from './palavras';

// 007.ENv031 — "Feedbacks": comentários dos alunos na Live 2, SSMS (modelos de embedding), próximas aulas,
// gravação até 6/12. Estilo Chamada Azul + efeitos sonoros (~30% mais baixos que no ENv024).
// Plano aprovado: projetos/007.ENv031/plano.md. Vertical e quadrado no mesmo arquivo (geometria em G).

const {fontFamily} = loadFont('normal', {weights: ['600', '700', '800'], subsets: ['latin', 'latin-ext']});

export const W = 1080;
export const H = 1920;
export const WQ = 1080;
export const HQ = 1080;
export const FPS = 60;
export const DURACAO = 2895; // quadros do master (48,251 s)

const PASTA = '007.ENv031';
const MASTER = staticFile(`${PASTA}/video/ENv 031 Feedbacks.mp4`);
const SSMS = staticFile(`${PASTA}/telas/SSMS IA.mp4`);
const img = (nome: string) => staticFile(`${PASTA}/prints/${nome}`);

const COR = {fundo: '#0A0A0A', azul: '#2EA3F2', amarelo: '#F5B800', branco: '#FFFFFF', cinza: '#9AA4AE'};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const suave = Easing.inOut(Easing.cubic);
const SOMBRA_TEXTO = '0 8px 30px rgba(0,0,0,.7)';
const VEU = 'rgba(10,10,10,.84)';

// Zona do rosto medida em projetos/007.ENv031/frames/sheet_rosto.jpg (1 quadro por segundo, vídeo inteiro).
const ROSTO: ZonaRosto = {x0: 330, y0: 470, x1: 900, y1: 1090};

const rampa = (t: number, pts: [number, number][]) =>
  interpolate(t, pts.map((p) => p[0]), pts.map((p) => p[1]), {...clamp, easing: suave});

// ---------- Geometria por formato ----------
type Rect = {x: number; y: number; w: number; h: number};
type Geo = {
  q: boolean;
  w: number;
  h: number;
  cheio: (zoom?: number) => LayoutCamera;
  painelSsms: Retangulo;
  cardSsms: Retangulo;
  ssmsRect: Rect;
  painelLista: Retangulo;
  cardLista1: Retangulo;
  cardLista2: Retangulo;
  legenda: {top: number; left: number; tamanho: number};
};

// Quadrado: câmera cheia = janela do master (vertical) a partir de y 320; cabeça fica em y ~150–770.
const JANELA_Y = 320;
const cheioQuadrado = (zoom = 1): LayoutCamera => {
  const cx = (ROSTO.x0 + ROSTO.x1) / 2;
  const cy = (ROSTO.y0 + ROSTO.y1) / 2;
  const x = Math.min(0, Math.max(WQ - W * zoom, cx - cx * zoom));
  const y = Math.min(0, Math.max(HQ - H * zoom, cy - JANELA_Y - cy * zoom));
  return {card: {x: 0, y: 0, w: WQ, h: HQ, r: 0}, video: {x, y, scale: zoom}};
};

const PAINEL_Q: Retangulo = {x: 30, y: 30, w: 640, h: 1020, r: 28};
const CARD_Q: Retangulo = {x: 690, y: 30, w: 360, h: 1020, r: 32};

const VERTICAL: Geo = {
  q: false,
  w: W,
  h: H,
  cheio: (zoom = 1) => layoutCheio(W, H, ROSTO, zoom),
  // Painel alto para caber o editor E a grade de resultados (y 1184–1316 do SSMS) no mesmo corte fixo.
  painelSsms: {x: 30, y: 190, w: 1020, h: 1130, r: 32},
  cardSsms: {x: 260, y: 1350, w: 560, h: 540, r: 32},
  ssmsRect: {x: 76, y: 312, w: 900, h: 997},
  painelLista: {x: 30, y: 200, w: 1020, h: 770, r: 32},
  cardLista1: {x: 30, y: 1000, w: 1020, h: 880, r: 36},
  cardLista2: {x: 165, y: 1040, w: 750, h: 750, r: 36},
  legenda: {top: 1420, left: 50, tamanho: 58},
};

const QUADRADO: Geo = {
  q: true,
  w: WQ,
  h: HQ,
  cheio: cheioQuadrado,
  painelSsms: PAINEL_Q,
  cardSsms: CARD_Q,
  ssmsRect: {x: 76, y: 312, w: 850, h: 1355},
  painelLista: PAINEL_Q,
  cardLista1: CARD_Q,
  cardLista2: CARD_Q,
  legenda: {top: 915, left: 40, tamanho: 46},
};

const Geometria = React.createContext<Geo>(VERTICAL);
const useG = () => React.useContext(Geometria);

// ---------- Cenas da câmera ----------
type Tipo = 'cheio' | 'split';
type Cena = {ini: number; fim: number; tipo: Tipo; trans: number; layout: (t: number) => LayoutCamera};

const cenasDe = (g: Geo): Cena[] => {
  const card = (r: Retangulo) => layoutCard(r, ROSTO, W, H);
  const ssms = card(g.cardSsms);
  const lista1 = card(g.cardLista1);
  const lista2 = card(g.cardLista2);
  return [
    // 0 · abertura: punch-in em "comentários" (1,69), volta aberto em "Semana" (4,59)
    {
      ini: 0, fim: 8.7, tipo: 'cheio', trans: 0,
      layout: (t) => g.cheio(t < 1.69 ? 1 : t < 4.59 ? rampa(t, [[1.69, 1.08], [4.59, 1.1]]) : rampa(t, [[4.59, 1.0], [8.55, 1.03]])),
    },
    // 1 · prints do chat em tela cheia (câmera parada por baixo)
    {ini: 8.7, fim: 13.03, tipo: 'cheio', trans: 0, layout: () => g.cheio(1)},
    // 2 · SSMS em cima, câmera em card embaixo
    {ini: 13.03, fim: 25.51, tipo: 'split', trans: 0.8, layout: () => ssms},
    // 3 · "E ainda tem as próximas aulas": punch-in em "próximas" (26,97)
    {
      ini: 25.51, fim: 28.31, tipo: 'cheio', trans: 0.6,
      layout: (t) => g.cheio(t < 26.97 ? rampa(t, [[25.51, 1.0], [26.97, 1.02]]) : rampa(t, [[26.97, 1.1], [28.31, 1.11]])),
    },
    // 4 · lista, card vertical
    {ini: 28.31, fim: 33.05, tipo: 'split', trans: 0.8, layout: () => lista1},
    // 5 · lista, card quadrado (em "Controle")
    {ini: 33.05, fim: 37.67, tipo: 'split', trans: 0.5, layout: () => lista2},
    // 6 · tela de data em tela cheia (câmera volta por baixo)
    {ini: 37.67, fim: 42.77, tipo: 'cheio', trans: 0.3, layout: () => g.cheio(1)},
    // 7 · "corra" (punch-in 43,17) e fecho
    {
      ini: 42.77, fim: 99, tipo: 'cheio', trans: 0,
      layout: (t) => g.cheio(t < 43.17 ? 1 : t < 45.67 ? rampa(t, [[43.17, 1.1], [45.67, 1.12]]) : rampa(t, [[45.67, 1.0], [48.25, 1.04]])),
    },
  ];
};

const CENAS_V = cenasDe(VERTICAL);
const CENAS_Q = cenasDe(QUADRADO);
const useCenas = () => (useG().q ? CENAS_Q : CENAS_V);

const estado = (cenas: Cena[], t: number) => {
  const i = Math.max(0, cenas.findIndex((c) => t >= c.ini && t < c.fim));
  const c = cenas[i];
  const p = c.trans > 0 && i > 0 ? interpolate(t, [c.ini, c.ini + c.trans], [0, 1], {...clamp, easing: suave}) : 1;
  const layout = p < 1 ? misturarLayouts(cenas[i - 1].layout(c.ini), c.layout(t), p) : c.layout(t);
  const div = (k: Tipo) => (k === 'cheio' ? 0 : 1);
  const dividido = i > 0 ? div(cenas[i - 1].tipo) + (div(c.tipo) - div(cenas[i - 1].tipo)) * p : 0;
  return {i, p, layout, dividido};
};

// Painel visível da cena `de` até a entrada da cena `ate` (o painel da lista atravessa as cenas 4 e 5).
const visPainel = (cenas: Cena[], t: number, de: number, ate: number) => {
  const c = cenas[de];
  const sai = cenas[ate];
  const pIn = interpolate(t, [c.ini, c.ini + c.trans], [0, 1], {...clamp, easing: suave});
  const pOut = interpolate(t, [sai.ini, sai.ini + sai.trans], [0, 1], {...clamp, easing: suave});
  if (t < c.ini || t > sai.ini + sai.trans) return 0;
  return painelEntrando(pIn) * (pOut > 0 ? painelSaindo(pOut) : 1);
};

// ---------- Peças ----------
const Deslocamento = React.createContext(0);
const useQuadro = () => useCurrentFrame() + React.useContext(Deslocamento);
const useT = () => {
  const frame = useQuadro();
  const {fps} = useVideoConfig();
  return frame / fps;
};
const Trecho: React.FC<{de: number; dur?: number; children: React.ReactNode}> = ({de, dur, children}) => {
  const from = Math.round(de * FPS);
  return (
    <Sequence from={from} durationInFrames={dur ? Math.round(dur * FPS) : undefined} premountFor={FPS}>
      <Deslocamento.Provider value={from}>{children}</Deslocamento.Provider>
    </Sequence>
  );
};

const useMola = (t0: number, t1 = 999, saida = 0.25) => {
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
  centro?: boolean;
  borda?: boolean;
  children: React.ReactNode;
}> = ({t0, t1, x, y, fundo = COR.azul, cor = COR.branco, tamanho = 44, centro = false, borda = false, children}) => {
  const {s, op, ativo} = useMola(t0, t1);
  if (!ativo) return null;
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y,
        transform: `${centro ? 'translateX(-50%) ' : ''}translateY(${(1 - s) * 30}px) scale(${0.85 + 0.15 * s})`,
        opacity: op, background: fundo, color: cor, fontWeight: 800, fontSize: tamanho,
        padding: `${tamanho * 0.3}px ${tamanho * 0.65}px`, borderRadius: 999, whiteSpace: 'nowrap',
        boxShadow: '0 12px 40px rgba(0,0,0,.45)', border: borda ? `2px solid ${COR.azul}` : undefined, letterSpacing: 1,
        display: 'flex', alignItems: 'center', gap: tamanho * 0.35,
      }}
    >
      {children}
    </div>
  );
};

const Enquadrado: React.FC<{vw: number; rect: Rect; children: React.ReactNode}> = ({vw, rect, children}) => {
  const s = vw / rect.w;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `scale(${s}) translate(${-rect.x}px, ${-rect.y}px)`}}>
      {children}
    </div>
  );
};

// Contorno azul que se desenha em volta de um trecho (código no SSMS ou mensagem no chat).
const Contorno: React.FC<{t0: number; t1?: number; x: number; y: number; w: number; h: number; espessura?: number}> = ({
  t0, t1 = 999, x, y, w, h, espessura = 3,
}) => {
  const t = useT();
  const p = interpolate(t, [t0, t0 + 0.35], [0, 1], {...clamp, easing: suave}) * interpolate(t, [t1, t1 + 0.25], [1, 0], clamp);
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 8, border: `${espessura}px solid ${COR.azul}`,
        boxShadow: `0 0 ${16 * p}px ${COR.azul}, inset 0 0 0 999px rgba(46,163,242,.16)`, opacity: p,
        transform: `scale(${1.15 - 0.15 * p})`, transformOrigin: 'left center',
      }}
    />
  );
};

const Painel: React.FC<{r: Retangulo; vis: number; children: React.ReactNode; fundo?: string}> = ({r, vis, children, fundo = '#111418'}) => {
  if (vis <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: r.r,
        overflow: 'hidden', background: fundo, opacity: vis, transform: `translateY(${(1 - vis) * -40}px) scale(${0.96 + 0.04 * vis})`,
        boxShadow: '0 24px 70px rgba(0,0,0,.6), 0 0 0 2px rgba(46,163,242,.35)',
      }}
    >
      {children}
    </div>
  );
};

// Título acima da cabeça, numa caixa escura (a parede do fundo é clara).
const Titulo: React.FC<{t0: number; t1?: number; top: number; tamanho?: number; children: React.ReactNode}> = ({
  t0, t1, top, tamanho = 84, children,
}) => {
  const m = useMola(t0, t1);
  if (!m.ativo) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', opacity: m.op, transform: `scale(${0.8 + 0.2 * m.s})`}}>
      <div
        style={{
          background: VEU, color: COR.branco, fontWeight: 800, fontSize: tamanho, lineHeight: 1.12, padding: `${tamanho * 0.28}px ${tamanho * 0.45}px`,
          borderRadius: tamanho * 0.32, whiteSpace: 'nowrap', boxShadow: '0 16px 50px rgba(0,0,0,.45)', border: '2px solid rgba(46,163,242,.55)',
          textAlign: 'center',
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

// Selos DP sem fundo (PNG transparente), recortados pela área visível medida no canal alfa: mesma altura visível.
const SELOS = {
  dp300: {src: 'Dp-300.png', x0: 18, y0: 9, x1: 510, y1: 516},
  dp800: {src: 'DP-800.png', x0: 8, y0: 17, x1: 508, y1: 507},
} as const;
const LADO_PNG = 525;
const brilhoDe = (t: number, t0: number) => (t >= t0 ? 0.5 + 0.5 * Math.sin((t - t0) * Math.PI * 1.4) : 0);

const Selo: React.FC<{t0: number; t1?: number; x: number; y: number; h: number; qual: keyof typeof SELOS}> = ({t0, t1, x, y, h, qual}) => {
  const t = useT();
  const {s, op, ativo} = useMola(t0, t1);
  if (!ativo) return null;
  const brilho = brilhoDe(t, t0);
  const b = SELOS[qual];
  const esc = h / (b.y1 - b.y0);
  const w = (b.x1 - b.x0) * esc;
  return (
    <div
      style={{
        position: 'absolute', left: x - w / 2, top: y, width: w, height: h, overflow: 'visible', opacity: op,
        transform: `translateY(${(1 - s) * 40}px) scale(${0.7 + 0.3 * s})`,
        filter: `drop-shadow(0 12px 22px rgba(0,0,0,.55)) drop-shadow(0 0 ${28 * brilho}px rgba(46,163,242,${0.9 * brilho}))`,
      }}
    >
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
        <Img src={img(b.src)} style={{position: 'absolute', left: -b.x0 * esc, top: -b.y0 * esc, width: LADO_PNG * esc, height: LADO_PNG * esc}} />
      </div>
    </div>
  );
};

// Par de selos: vertical no peito (y 1100, altura 270, x 540 ± 150); quadrado nas laterais da cabeça.
const ParSelos: React.FC<{t300: number; t800: number; t1?: number}> = ({t300, t800, t1}) => {
  const g = useG();
  return g.q ? (
    <>
      <Selo t0={t300} t1={t1} x={170} y={300} h={220} qual="dp300" />
      <Selo t0={t800} t1={t1} x={910} y={300} h={220} qual="dp800" />
    </>
  ) : (
    <>
      <Selo t0={t300} t1={t1} x={W / 2 - 150} y={1100} h={270} qual="dp300" />
      <Selo t0={t800} t1={t1} x={W / 2 + 150} y={1100} h={270} qual="dp800" />
    </>
  );
};

// ---------- Cenas sobre a câmera cheia ----------
const Abertura: React.FC = () => {
  const g = useG();
  const id = useMola(0.27, 3.6);
  const tamTit = g.q ? 42 : 58;
  const topTit = g.q ? 22 : 262;
  return (
    <AbsoluteFill>
      {id.ativo && (
        <div
          style={{
            position: 'absolute', left: g.q ? 190 : 60, right: g.q ? 190 : 60, top: g.q ? 800 : 1130, height: g.q ? 160 : 210,
            display: 'flex', alignItems: 'center', gap: g.q ? 20 : 28, padding: g.q ? '0 26px' : '0 36px', borderRadius: 32, background: VEU,
            border: `2px solid ${COR.azul}`, opacity: id.op, transform: `translateY(${(1 - id.s) * 40}px)`, boxShadow: '0 20px 60px rgba(0,0,0,.5)',
          }}
        >
          <Img src={img('MCT.png')} style={{width: g.q ? 120 : 170, height: g.q ? 120 : 170, objectFit: 'contain'}} />
          <div>
            <div style={{color: COR.branco, fontWeight: 800, fontSize: g.q ? 42 : 56}}>Landry Duailibe</div>
            <div style={{color: COR.azul, fontWeight: 700, fontSize: g.q ? 26 : 34, marginTop: 6}}>Microsoft Certified Trainer</div>
          </div>
        </div>
      )}
      <Titulo t0={1.69} t1={4.45} top={topTit} tamanho={tamTit}>
        {g.q ? (
          <>
            COMENTÁRIOS DA <Aparece t0={3.63} cor={COR.azul}>AULA DE ONTEM</Aparece>
          </>
        ) : (
          <>
            COMENTÁRIOS DA
            <br />
            <Aparece t0={3.63} cor={COR.azul}>AULA DE ONTEM</Aparece>
          </>
        )}
      </Titulo>
      <Titulo t0={4.67} t1={8.45} top={topTit} tamanho={tamTit}>
        {g.q ? (
          <>
            SEMANA DAS <Aparece t0={5.45} cor={COR.azul}>CERTIFICAÇÕES</Aparece>
          </>
        ) : (
          <>
            SEMANA DAS
            <br />
            <Aparece t0={5.45} cor={COR.azul}>CERTIFICAÇÕES</Aparece>
          </>
        )}
      </Titulo>
      <ParSelos t300={6.77} t800={7.99} t1={8.45} />
    </AbsoluteFill>
  );
};

const Volta: React.FC = () => {
  const g = useG();
  return (
    <AbsoluteFill>
      <Titulo t0={25.6} t1={28.2} top={g.q ? 22 : 262} tamanho={g.q ? 42 : 62}>
        {g.q ? (
          <>
            E AINDA TEM AS <Aparece t0={26.97} cor={COR.azul}>PRÓXIMAS AULAS</Aparece>
          </>
        ) : (
          <>
            E AINDA TEM AS
            <br />
            <Aparece t0={26.97} cor={COR.azul}>PRÓXIMAS AULAS</Aparece>
          </>
        )}
      </Titulo>
    </AbsoluteFill>
  );
};

// Seta amarela que se desenha para baixo, até a borda de baixo (onde fica o link do post/anúncio).
const SetaBaixo: React.FC<{t0: number; x: number; y0: number; y1: number; largura: number}> = ({t0, x, y0, y1, largura}) => {
  const t = useT();
  const p = interpolate(t, [t0, t0 + 0.45], [0, 1], {...clamp, easing: suave});
  if (p <= 0) return null;
  const quique = t > t0 + 0.45 ? Math.abs(Math.sin((t - t0 - 0.45) * Math.PI * 1.6)) * 18 : 0;
  const comp = (y1 - y0) * p;
  const cabeca = largura * 2.6;
  return (
    <svg style={{position: 'absolute', left: x - cabeca, top: y0 + quique, overflow: 'visible'}} width={cabeca * 2} height={y1 - y0}>
      <line x1={cabeca} y1={0} x2={cabeca} y2={Math.max(0, comp - cabeca * 0.6)} stroke={COR.amarelo} strokeWidth={largura} strokeLinecap="round" />
      {p > 0.6 && (
        <polyline
          points={`${cabeca - cabeca * 0.8},${comp - cabeca} ${cabeca},${comp} ${cabeca + cabeca * 0.8},${comp - cabeca}`}
          fill="none"
          stroke={COR.amarelo}
          strokeWidth={largura}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={interpolate(p, [0.6, 0.8], [0, 1], clamp)}
        />
      )}
    </svg>
  );
};

const Final: React.FC = () => {
  const g = useG();
  const tamTit = g.q ? 42 : 62;
  const topTit = g.q ? 22 : 262;
  return (
    <AbsoluteFill>
      <Pilula t0={43.17} t1={45.6} x={g.w / 2} y={g.q ? 830 : 1150} centro tamanho={g.q ? 56 : 72}>
        CORRA!
      </Pilula>
      <Titulo t0={43.97} t1={45.55} top={topTit} tamanho={tamTit}>
        {g.q ? (
          <>
            ASSISTA ÀS <Aparece t0={44.91} cor={COR.azul}>AULAS PASSADAS</Aparece>
          </>
        ) : (
          <>
            ASSISTA ÀS AULAS
            <br />
            <Aparece t0={44.91} cor={COR.azul}>PASSADAS</Aparece>
          </>
        )}
      </Titulo>
      <Titulo t0={45.67} top={topTit} tamanho={tamTit}>
        {g.q ? (
          <>
            E NÃO PERCA <Aparece t0={46.63} cor={COR.azul}>AS PRÓXIMAS</Aparece>
          </>
        ) : (
          <>
            E NÃO PERCA
            <br />
            <Aparece t0={46.63} cor={COR.azul}>AS PRÓXIMAS</Aparece>
          </>
        )}
      </Titulo>
      <ParSelos t300={47.31} t800={47.31} />
      {/* CTA: amarelo, só aqui */}
      <Pilula t0={45.95} x={g.w / 2} y={g.q ? 820 : 1420} centro tamanho={g.q ? 50 : 62} fundo={COR.amarelo} cor="#111">
        LINK DAS AULAS
      </Pilula>
      <SetaBaixo t0={46.25} x={g.w / 2} y0={g.q ? 930 : 1545} y1={g.q ? 1062 : 1895} largura={g.q ? 12 : 16} />
    </AbsoluteFill>
  );
};

// ---------- Prints do chat (tela cheia, na pausa de 4,5 s) ----------
type Linha = {y: number; h: number};
type Chat = {src: string; pw: number; ph: number; destaques: {t0: number; l: Linha}[]; borrar?: Linha};

const CHAT1: Chat = {
  src: 'Live 2 Chat 1.png',
  pw: 401,
  ph: 961,
  destaques: [
    {t0: 8.85, l: {y: 326, h: 32}}, // SENSACIONAL!!!
    {t0: 9.3, l: {y: 459, h: 50}}, // BRABOOOO
    {t0: 9.75, l: {y: 590, h: 32}}, // SHOW DE BOLA
    {t0: 10.2, l: {y: 833, h: 32}}, // Extraordinário
  ],
};
const CHAT2: Chat = {
  src: 'Live 2 Chat 2.png',
  pw: 422,
  ph: 971,
  destaques: [
    {t0: 11.1, l: {y: 201, h: 32}}, // Ótima apresentação
    {t0: 11.5, l: {y: 333, h: 32}}, // foi ótima
    {t0: 11.9, l: {y: 429, h: 32}}, // Aula excelente
    {t0: 12.3, l: {y: 573, h: 32}}, // Gostei muito
  ],
  // "SQLSEGURO47!" parece a senha do e-book: mensagem desfocada (aprovado no plano).
  borrar: {y: 826, h: 38},
};

const PrintChat: React.FC<{chat: Chat; pan: [number, number]; t0: number; t1: number; x: number}> = ({chat, pan, t0, t1, x}) => {
  const g = useG();
  const t = useT();
  const esc = g.q ? 1.75 : 2.2;
  const janTop = g.q ? 110 : 290;
  const janH = g.q ? 945 : 1560;
  const y = interpolate(t, [t0, t1], pan, {...clamp, easing: Easing.inOut(Easing.quad)});
  const largura = chat.pw * esc;
  return (
    <div
      style={{
        position: 'absolute', left: (g.w - largura) / 2 + x, top: janTop, width: largura, height: janH, overflow: 'hidden', borderRadius: 28,
        background: '#0f0f0f', boxShadow: '0 30px 80px rgba(0,0,0,.7), 0 0 0 3px rgba(46,163,242,.55), 0 0 60px rgba(46,163,242,.25)',
      }}
    >
      <div style={{position: 'absolute', left: 0, top: 0, width: chat.pw, height: chat.ph, transformOrigin: '0 0', transform: `scale(${esc}) translateY(${-y}px)`}}>
        <Img src={img(chat.src)} style={{position: 'absolute', left: 0, top: 0, width: chat.pw, height: chat.ph}} />
        {chat.borrar && (
          <Img
            src={img(chat.src)}
            style={{
              position: 'absolute', left: 0, top: 0, width: chat.pw, height: chat.ph, filter: 'blur(6px)',
              clipPath: `inset(${chat.borrar.y}px 0 ${chat.ph - chat.borrar.y - chat.borrar.h}px 0)`,
            }}
          />
        )}
        {chat.destaques.map(({t0: d, l}) => (
          <Contorno key={d} t0={d} x={6} y={l.y} w={chat.pw - 12} h={l.h} espessura={1.6} />
        ))}
      </div>
    </div>
  );
};

const Chats: React.FC = () => {
  const g = useG();
  const t = useT();
  const vis = interpolate(t, [8.45, 8.65, 13.03, 13.3], [0, 1, 1, 0], clamp);
  const troca = interpolate(t, [10.7, 11.05], [0, 1], {...clamp, easing: suave});
  return (
    <AbsoluteFill style={{opacity: vis, background: COR.fundo}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 30%, rgba(46,163,242,.25), transparent 65%)'}} />
      <div
        style={{
          position: 'absolute', left: 0, right: 0, top: g.q ? 22 : 80, textAlign: 'center', fontWeight: 800, fontSize: g.q ? 46 : 70,
          color: COR.branco, textShadow: SOMBRA_TEXTO, letterSpacing: 1,
        }}
      >
        O QUE OS ALUNOS <span style={{color: COR.azul}}>DISSERAM</span>
      </div>
      {troca < 1 && (
        <div style={{position: 'absolute', inset: 0, opacity: 1 - troca}}>
          <PrintChat chat={CHAT1} pan={g.q ? [300, 430] : [160, 252]} t0={8.6} t1={10.8} x={-troca * 300} />
        </div>
      )}
      {troca > 0 && (
        <div style={{position: 'absolute', inset: 0, opacity: troca}}>
          <PrintChat chat={CHAT2} pan={g.q ? [180, 440] : [140, 262]} t0={10.9} t1={13.0} x={(1 - troca) * 300} />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- Tela cheia de data ----------
const Data: React.FC = () => {
  const g = useG();
  const t = useT();
  const vis = interpolate(t, [37.67, 37.87, 42.77, 43.0], [0, 1, 1, 0], clamp);
  const seis = useMola(40.85);
  const k = g.q ? 0.62 : 1;
  const base = g.q ? 150 : 520;
  return (
    <AbsoluteFill style={{opacity: vis, background: COR.fundo}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, rgba(46,163,242,.28), transparent 62%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: base, textAlign: 'center', fontWeight: 800, fontSize: 70 * k, color: COR.branco, textShadow: SOMBRA_TEXTO}}>
        <Aparece t0={38.09}>A GRAVAÇÃO DAS AULAS</Aparece>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: base + 110 * k, textAlign: 'center', fontWeight: 700, fontSize: 52 * k, letterSpacing: 4, color: COR.cinza}}>
        <Aparece t0={39.67}>FICA DISPONÍVEL ATÉ</Aparece>
      </div>
      {seis.ativo && (
        <div
          style={{
            position: 'absolute', left: 0, right: 0, top: base + 170 * k, textAlign: 'center', fontWeight: 800, fontSize: 460 * k, lineHeight: 1,
            color: COR.azul, opacity: seis.op, transform: `scale(${0.6 + 0.4 * seis.s})`,
            textShadow: '0 0 60px rgba(46,163,242,.75), 0 10px 40px rgba(0,0,0,.8)',
          }}
        >
          6
        </div>
      )}
      <div style={{position: 'absolute', left: 0, right: 0, top: base + 660 * k, textAlign: 'center', fontWeight: 800, fontSize: 96 * k, color: COR.branco, textShadow: SOMBRA_TEXTO}}>
        <Aparece t0={41.55}>DE DEZEMBRO</Aparece>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Tela dividida: SSMS ----------
const BlocoSsms: React.FC = () => {
  const g = useG();
  const cenas = useCenas();
  const t = useT();
  const vis = visPainel(cenas, t, 2, 3);
  const r = g.painelSsms;
  return (
    <Painel r={r} vis={vis} fundo="#1e1e1e">
      <Enquadrado vw={r.w} rect={g.ssmsRect}>
        <div style={{position: 'relative', width: 1080, height: 1920}}>
          {/* src 5,8 s → 17,5 s a 0,94x: CREATE EXTERNAL MODEL EmbeddingGemma (MODEL_TYPE = EMBEDDINGS) → SELECT sys.external_models → grade */}
          <OffthreadVideo src={SSMS} muted trimBefore={Math.round(5.8 * FPS)} playbackRate={0.94} style={{width: 1080, height: 1920}} />
          <Contorno t0={14.1} t1={16.2} x={205} y={672} w={390} h={44} />
          <Contorno t0={20.8} t1={22.8} x={205} y={634} w={580} h={44} />
          <Contorno t0={23.0} x={212} y={1184} w={760} h={132} />
        </div>
      </Enquadrado>
    </Painel>
  );
};

// Pílulas da fala durante o SSMS: na faixa de cima (vertical) ou sobre o pé do painel (quadrado).
const PilulasSsms: React.FC = () => {
  const g = useG();
  const vis = useT() < 25.51 ? 1 : 0;
  const pos = g.q ? {x: 50, y: 940, centro: false, tamanho: 34} : {x: W / 2, y: 62, centro: true, tamanho: 46};
  if (!vis) return null;
  return (
    <>
      <Pilula t0={13.71} t1={16.2} {...pos} fundo={VEU} borda>
        NÃO É PRA MENOS
      </Pilula>
      <Pilula t0={16.33} t1={17.5} {...pos} fundo={VEU} borda>
        NESSA AULA
      </Pilula>
      <Pilula t0={17.63} t1={19.4} {...pos}>
        SQL SERVER <Aparece t0={18.39}>2025</Aparece>
      </Pilula>
      <Pilula t0={19.55} t1={22.7} {...pos}>
        OTIMIZAÇÃO DE CONSULTAS
      </Pilula>
      <Pilula t0={22.85} t1={25.3} {...pos}>
        IA COM <Aparece t0={24.61}>VETORES</Aparece>
      </Pilula>
    </>
  );
};

// ---------- Tela dividida: próximas aulas ----------
const ITENS: {t0: number; texto: string}[] = [
  {t0: 29.45, texto: 'AZURE SQL DATABASE'},
  {t0: 31.53, texto: 'MICROSOFT FOUNDRY'},
  {t0: 33.05, texto: 'CONTROLE DE CONCORRÊNCIA'},
  {t0: 35.05, texto: 'LOCKS E DEADLOCKS'},
  {t0: 36.35, texto: '+ MUITO MAIS'},
];

const ItemLista: React.FC<{t0: number; texto: string; top: number; tamanho: number}> = ({t0, texto, top, tamanho}) => {
  const m = useMola(t0);
  if (!m.ativo) return null;
  const mais = texto.startsWith('+');
  return (
    <div
      style={{
        position: 'absolute', left: 40, right: 30, top, display: 'flex', alignItems: 'center', gap: tamanho * 0.5,
        opacity: m.op, transform: `translateX(${(1 - m.s) * -60}px)`,
      }}
    >
      <div
        style={{
          flex: 'none', width: tamanho * 1.25, height: tamanho * 1.25, borderRadius: 999, background: mais ? 'transparent' : COR.azul,
          border: mais ? `3px solid ${COR.azul}` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: COR.branco, fontSize: tamanho * 0.75, fontWeight: 800, transform: `scale(${m.s})`,
        }}
      >
        {mais ? '+' : '✓'}
      </div>
      <div style={{color: mais ? COR.azul : COR.branco, fontWeight: 800, fontSize: tamanho, lineHeight: 1.1}}>{mais ? 'E MUITO MAIS' : texto}</div>
    </div>
  );
};

const BlocoLista: React.FC = () => {
  const g = useG();
  const cenas = useCenas();
  const t = useT();
  const vis = visPainel(cenas, t, 4, 6);
  const tamanho = g.q ? 40 : 54;
  const passo = g.q ? 170 : 122;
  const topo = g.q ? 150 : 135;
  return (
    <Painel r={g.painelLista} vis={vis}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 20% 0%, rgba(46,163,242,.22), transparent 60%)'}} />
      <div style={{position: 'absolute', left: 40, top: g.q ? 50 : 42, color: COR.cinza, fontWeight: 700, fontSize: g.q ? 32 : 40, letterSpacing: 4}}>
        PRÓXIMAS AULAS
      </div>
      {ITENS.map((it, k) => (
        <ItemLista key={it.texto} t0={it.t0} texto={it.texto} top={topo + k * passo} tamanho={tamanho} />
      ))}
    </Painel>
  );
};

// ---------- Legenda dinâmica ----------
type Bloco = {s: number; e: number; palavras: typeof PALAVRAS};
const BLOCOS: Bloco[] = (() => {
  const out: Bloco[] = [];
  let atual: typeof PALAVRAS = [];
  PALAVRAS.forEach((p, i) => {
    atual.push(p);
    const prox = PALAVRAS[i + 1];
    const fimFrase = /[.,!?]$/.test(p.w);
    if (!prox || fimFrase || atual.length >= 3 || prox.s - p.e > 0.35) {
      out.push({s: atual[0].s, e: p.e, palavras: atual});
      atual = [];
    }
  });
  return out.map((b, i) => ({...b, e: Math.min(out[i + 1]?.s ?? b.e + 0.6, b.e + 0.6)}));
})();

// Sem legenda nos prints, no SSMS, na lista, na tela de data e no CTA.
const SEM_LEGENDA: [number, number][] = [
  [8.45, 25.6],
  [28.31, 42.9],
  [45.67, 99],
];
// No quadrado o cartão MCT ocupa a faixa de baixo, onde fica a legenda.
// E a pílula "CORRA!" ocupa a mesma faixa.
const SEM_LEGENDA_Q: [number, number][] = [
  [0, 3.85],
  [43.1, 45.67],
];

const Legenda: React.FC<{p: number}> = ({p}) => {
  const g = useG();
  const frame = useQuadro();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const sem = g.q ? [...SEM_LEGENDA, ...SEM_LEGENDA_Q] : SEM_LEGENDA;
  if (sem.some(([a, b]) => t >= a && t < b)) return null;
  const bloco = BLOCOS.find((b) => t >= b.s && t < b.e);
  if (!bloco) return null;
  const {top, left, tamanho} = g.legenda;
  const opacity = p < 1 ? interpolate(p, [0, 0.15, 0.85, 1], [1, 0, 0, 1], clamp) : 1;
  return (
    <div
      style={{
        opacity, position: 'absolute', left, right: left, top, display: 'flex', flexWrap: 'wrap', justifyContent: 'center',
        gap: '6px 18px', fontWeight: 800, fontSize: tamanho, lineHeight: 1.2, textTransform: 'uppercase',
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

// ---------- Efeitos sonoros: ~30% abaixo do ENv024 (≈ −3 dB) ----------
const VOL: Partial<Record<Som, number>> = {whoosh: 0.12, swish: 0.14, impacto: 0.15, check: 0.1, pop: 0.08};
const som = (t: number, s: Som) => ({t, som: s, volume: VOL[s]});
const EFEITOS = [
  som(1.69, 'pop'),
  som(4.67, 'pop'),
  som(6.77, 'impacto'),
  som(7.99, 'impacto'),
  som(8.25, 'whoosh'),
  ...CHAT1.destaques.map((d) => som(d.t0, 'check')),
  som(10.7, 'swish'),
  ...CHAT2.destaques.map((d) => som(d.t0, 'check')),
  som(12.83, 'whoosh'),
  som(17.63, 'pop'),
  som(19.55, 'pop'),
  som(22.85, 'pop'),
  som(26.97, 'pop'),
  ...ITENS.map((it) => som(it.t0, 'check')),
  som(37.47, 'whoosh'),
  som(40.85, 'impacto'),
  som(43.17, 'pop'),
  som(45.95, 'pop'),
  som(47.31, 'impacto'),
];

// ---------- Composição ----------
const Video: React.FC<{g: Geo}> = ({g}) => {
  const t = useCurrentFrame() / FPS;
  const cenas = g.q ? CENAS_Q : CENAS_V;
  const {layout, dividido, p} = estado(cenas, t);

  return (
    <Geometria.Provider value={g}>
      <AbsoluteFill style={{background: COR.fundo, fontFamily}}>
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 20%, rgba(46,163,242,.22), transparent 60%)', opacity: dividido}} />

        {/* câmera: UMA instância contínua do master, com o áudio original */}
        <CameraCard layout={layout}>
          <OffthreadVideo src={MASTER} style={{width: W, height: H}} />
        </CameraCard>

        {/* painéis das telas divididas */}
        <Trecho de={13.03} dur={13.4}>
          <BlocoSsms />
          <PilulasSsms />
        </Trecho>
        <Trecho de={28.31} dur={10.0}>
          <BlocoLista />
        </Trecho>

        {/* elementos sobre a câmera cheia */}
        <Trecho de={0} dur={8.8}>
          <Abertura />
        </Trecho>
        <Trecho de={25.5} dur={3.0}>
          <Volta />
        </Trecho>
        <Trecho de={42.77}>
          <Final />
        </Trecho>

        {/* telas cheias */}
        <Trecho de={8.45} dur={4.9}>
          <Chats />
        </Trecho>
        <Trecho de={37.67} dur={5.4}>
          <Data />
        </Trecho>

        <Legenda p={p} />
        <Efeitos lista={EFEITOS} />
      </AbsoluteFill>
    </Geometria.Provider>
  );
};

export const ENv031: React.FC = () => <Video g={VERTICAL} />;
export const ENv031Quadrado: React.FC = () => <Video g={QUADRADO} />;
