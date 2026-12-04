import React from 'react';
import {AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, staticFile} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {CameraCard, type LayoutCamera, layoutCheio} from '../../_shared/split-vertical';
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

// 008.ADvVenda001 — "Você sabia": venda das formações Comunidade SQL Server Expert (DP-300) e SQL IA Expert (DP-800)
// na Black Friday, até 6/12. Estilo Lima Black + efeitos sonoros baixos. Plano: projetos/008.ADvVenda001/plano.md.
// Peças próprias: órbita 3D dos cards DP-300 e redemoinho → leque dos cards DP-800.

export const FPS = 60;
export const DURACAO = 4075; // quadros do master (67,918 s)

const PASTA = '008.ADvVenda001';
const MASTER = staticFile(`${PASTA}/video/ADv Venda 001 Você sabia.mp4`);
const SSMS = staticFile(`${PASTA}/telas/SSMS IA.mp4`);

// Mesmos arquivos (md5) dos vídeos anteriores: recorte pela área visível já medido.
const MCT: RecorteSelo = {src: staticFile(`${PASTA}/prints/MCT.png`), lado: 378, x0: 49, y0: 38, x1: 325, y1: 343};
const DP300: RecorteSelo = {src: staticFile(`${PASTA}/prints/Dp-300.png`), lado: 525, x0: 18, y0: 9, x1: 510, y1: 516};
const DP800: RecorteSelo = {src: staticFile(`${PASTA}/prints/DP-800.png`), lado: 525, x0: 9, y0: 17, x1: 508, y1: 507};

const card = (nome: string) => staticFile(`${PASTA}/prints/${nome}.png`);
const CARDS300 = [
  'DP-300 - 01 Certificacao',
  'DP-300 - 02 Curso SQL Server On Premise',
  'DP-300 - 03 Curso Azure Infraestrutura',
  'DP-300 - 04 Curso Azure SQL Server',
  'DP-300 - 05 Curso Linguagem SQL',
  'DP-300 - 06 Curso Query Tuning',
  'DP-300 - 07 Curso Integration Services Pro',
  'DP-300 - 08 Workshops',
].map(card);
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

// Zona do rosto medida em projetos/008.ADvVenda001/frames/sheet_rosto.jpg (68 quadros, 1 por segundo).
const MW = 1080;
const MH = 1920;
const ROSTO: ZonaRosto = {x0: 290, y0: 560, x1: 790, y1: 1180};

const BLOCOS = montarBlocos(PALAVRAS);

const T = {
  ssms: [13.87, 21.25],
  orbita: [36.05, 43.51],
  leque: [43.51, 48.57],
  selos: [48.57, 51.51],
  cta: 58.29,
  seta: [59.75, 64.03],
  fecho: 64.03,
} as const;

const rampa = (t: number, a: number, b: number, z0: number, z1: number) => interpolate(t, [a, b], [z0, z1], {...clamp, easing: suave});

// Enquadramento por bloco (a gravação não tem cortes: cada bloco ganha um).
const zoomCamera = (t: number) => {
  if (t < 3.73) return rampa(t, 0, 3.6, 1, 1.04);
  if (t < 7.55) return 1.15; // "Semana de Certificações"
  if (t < 21.25) return 1; // telas + SSMS
  if (t < 24.73) return rampa(t, 21.25, 24.7, 1.15, 1.22); // "você já percebeu"
  if (t < 29.21) return 1;
  if (t < 32.29) return 1.1; // "certificações Microsoft"
  if (t < 48.4) return 1.15; // "A formação Comunidade" (depois, tela cheia)
  if (t < 51.51) return 1.1; // selos DP
  if (t < 52.85) return 1;
  if (t < 56.67) return 1.15; // "atenção"
  if (t < 61.83) return 1;
  if (t < T.fecho) return 1.08; // "aproveite"
  return rampa(t, T.fecho, 67.9, 1, 1.05);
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
  // selos DP-300/DP-800 com a câmera: acima da cabeça (vertical) ou nas laterais do rosto (quadrado)
  selosDP: {h: number; pos300: Ponto; pos800: Ponto};
  ssms: {painel: {x: number; y: number; w: number}; rect: {x: number; y: number; w: number; h: number}; chipY: number};
  orbita: {cx: number; cy: number; R: number; ry: number; hc: number; seloCy: number; seloH: number; rotuloY: number; tituloY: number; chipY: number};
  leque: {vortice: Ponto; pivo: Ponto; raio: number; hc: number; abertura: number; seloY: number; seloH: number; rotuloY: number; tituloY: number};
  seta: {de: Ponto; para: Ponto; curva: number};
  fecho: {top: number; linha: boolean; tam: [number, number]};
  zoom: (z: number) => number;
  ocultaLegenda: [number, number][];
};

const VERTICAL: Geo = {
  W: 1080,
  H: 1920,
  camera: (zoom) => layoutCheio(MW, MH, ROSTO, zoom),
  k: 1,
  faixaY: 290,
  legenda: {top: 1300, tamanho: 50},
  tipo: {escala: 1, centroY: 0.42},
  mct: {x: 60, y: 250, h: 210},
  selosDP: {h: 240, pos300: [540 - 170, 255], pos800: [540 + 170, 255]},
  // SSMS cortado rente à aba da query (x 76, y 312 do SSMS), enquadramento fixo (mesmo corte do 004.ENv006).
  ssms: {painel: {x: 30, y: 330, w: 1020}, rect: {x: 76, y: 312, w: 960, h: 1328}, chipY: 170},
  orbita: {cx: 540, cy: 1010, R: 380, ry: 150, hc: 540, seloCy: 740, seloH: 300, rotuloY: 180, tituloY: 258, chipY: 1430},
  leque: {vortice: [540, 720], pivo: [540, 1780], raio: 535, hc: 470, abertura: 11, seloY: 560, seloH: 320, rotuloY: 180, tituloY: 258},
  seta: {de: [540, 1330], para: [540, 1640], curva: 0},
  fecho: {top: 1290, linha: false, tam: [130, 64]},
  zoom: (z) => z,
  ocultaLegenda: [],
};

// Quadrado: janela do master a partir de y 350 (rosto em y 210–830). Selos nas laterais do rosto, sobre a parede.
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
  selosDP: {h: 200, pos300: [150, 330], pos800: [930, 330]},
  ssms: {painel: {x: 80, y: 104, w: 920}, rect: {x: 76, y: 312, w: 960, h: 1000}, chipY: 18},
  orbita: {cx: 540, cy: 590, R: 330, ry: 85, hc: 340, seloCy: 410, seloH: 210, rotuloY: 10, tituloY: 62, chipY: 955},
  leque: {vortice: [540, 440], pivo: [540, 1170], raio: 360, hc: 310, abertura: 11, seloY: 300, seloH: 230, rotuloY: 10, tituloY: 62},
  seta: {de: [900, 880], para: [985, 1050], curva: 0},
  fecho: {top: 920, linha: true, tam: [74, 44]},
  zoom: (z) => 1 + (z - 1) * 0.6, // no quadrado o rosto já está grande: punch-ins mais leves
  ocultaLegenda: [[0, 3.7]],
};

// ---------- Peças deste vídeo ----------
const Chip: React.FC<{g: Geo; de: number; ate: number; texto: string; complemento?: string; tComplemento?: number; tamanho?: number; y?: number}> = ({
  g, de, ate, texto, complemento, tComplemento, tamanho = 84, y,
}) => (
  <Trecho de={de} ate={ate}>
    <ChipInclinado t0={de} t1={ate - 0.07} x={g.W / 2} y={y ?? g.faixaY} tamanho={tamanho * g.k} complemento={complemento} tComplemento={tComplemento}>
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
        letterSpacing: '.18em', color: LIMA.secundario, opacity: m.op, textTransform: 'uppercase', whiteSpace: 'nowrap',
      }}
    >
      {children}
    </div>
  );
};

const AberturaMCT: React.FC<{g: Geo; t0: number; t1: number}> = ({g, t0, t1}) => {
  const xTexto = g.mct.x + larguraSelo(MCT, g.mct.h) + 30 * g.k;
  return (
    <>
      <SeloPNG t0={t0} t1={t1} x={g.mct.x} y={g.mct.y} h={g.mct.h} selo={MCT} />
      <Rotulo t0={t0 + 0.1} t1={t1} x={xTexto} y={g.mct.y + 8 * g.k} tamanho={36 * g.k}>
        Landry Duailibe
      </Rotulo>
      <ChipInclinado t0={t0 + 0.2} t1={t1} x={(xTexto + g.W - 40) / 2} y={g.mct.y + 62 * g.k} tamanho={96 * g.k} complemento="Microsoft Certified Trainer" tComplemento={t0 + 0.5}>
        MCT
      </ChipInclinado>
    </>
  );
};

// Dupla DP-300 + DP-800: mesma altura visível, brilho lima pulsando.
const SelosDP: React.FC<{g: Geo; t300: number; t800: number; t1?: number}> = ({g, t300, t800, t1}) => {
  const t = useT();
  const brilho = (desde: number) => (t >= desde ? 0.5 + 0.5 * Math.sin((t - desde) * Math.PI * 1.4) : 0);
  const {h, pos300, pos800} = g.selosDP;
  return (
    <>
      <SeloPNG t0={t300} t1={t1} x={pos300[0] - larguraSelo(DP300, h) / 2} y={pos300[1]} h={h} selo={DP300} brilho={brilho(t300)} />
      <SeloPNG t0={t800} t1={t1} x={pos800[0] - larguraSelo(DP800, h) / 2} y={pos800[1]} h={h} selo={DP800} brilho={brilho(t800)} />
    </>
  );
};

const CardImg: React.FC<{src: string; hc: number; style: React.CSSProperties}> = ({src, hc, style}) => (
  <div style={{position: 'absolute', width: hc * PROPORCAO_CARD, height: hc, ...style}}>
    <Img src={src} style={{width: '100%', height: '100%', borderRadius: hc * 0.035, boxShadow: '0 18px 40px rgba(0,0,0,.6)', display: 'block'}} />
  </div>
);

const FundoPreto: React.FC<{op: number; brilhoY: number; H: number}> = ({op, brilhoY, H}) => (
  <AbsoluteFill style={{opacity: op}}>
    <AbsoluteFill style={{background: LIMA.fundo}} />
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% ${(brilhoY / H) * 100}%, rgba(207,253,58,.16), transparent 50%)`}} />
  </AbsoluteFill>
);

// ---------- DP-300: órbita ----------
// Os 8 cards entram em ordem, um a cada 0,8 s, voando em curva de fora da tela até a frente do anel;
// o anel gira um lugar por chegada, então cada card novo pousa exatamente na frente. No fim o anel acelera e se abre.
const ORB = {t0: 36.3, passo: 0.8, voo: 0.7};

const Orbita: React.FC<{g: Geo}> = ({g}) => {
  const t = useT();
  const o = g.orbita;
  const [de, ate] = T.orbita;
  const N = CARDS300.length;
  const fundo = interpolate(t, [de, de + 0.3], [0, 1], {...clamp, easing: suave});
  const ultimaChegada = ORB.t0 + (N - 1) * ORB.passo + ORB.voo;
  const lugares = (t - (ORB.t0 + ORB.voo)) / ORB.passo + (t > ultimaChegada ? (t - ultimaChegada) ** 2 * 2.2 : 0);
  const giro = (-lugares * 2 * Math.PI) / N;
  const abrir = interpolate(t, [ate - 0.45, ate], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const brilho = 0.5 + 0.5 * Math.sin((t - de) * Math.PI * 1.4);
  const wc = o.hc * PROPORCAO_CARD;
  return (
    <AbsoluteFill>
      <FundoPreto op={fundo} brilhoY={o.seloCy} H={g.H} />
      <AbsoluteFill style={{opacity: 1 - abrir * 0.6, isolation: 'isolate'}}>
        <div style={{position: 'absolute', inset: 0, zIndex: 200}}>
          <SeloPNG t0={de + 0.15} x={o.cx - larguraSelo(DP300, o.seloH) / 2} y={o.seloCy - o.seloH / 2} h={o.seloH} selo={DP300} brilho={brilho} />
        </div>
        {CARDS300.map((src, i) => {
          const ti = ORB.t0 + i * ORB.passo;
          if (t < ti) return null;
          const p = interpolate(t, [ti, ti + ORB.voo], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
          const th = (i * 2 * Math.PI) / N + giro;
          const z = Math.cos(th); // 1 = frente
          const raio = o.R * (1 + abrir * 1.8);
          const ax = o.cx + raio * Math.sin(th);
          const ay = o.cy + o.ry * Math.cos(th);
          const escAnel = 0.6 + 0.35 * ((z + 1) / 2);
          // voo: de fora da tela (lados alternados, vindo de cima) numa curva até o lugar no anel
          const lado = i % 2 === 0 ? 1 : -1;
          const sx = o.cx + lado * g.W * 0.85;
          const sy = o.cy - g.H * 0.45;
          const kx = o.cx + lado * o.R * 1.4;
          const ky = o.cy + o.ry + o.hc * 0.5;
          const q = 1 - p;
          const x = q * q * sx + 2 * q * p * kx + p * p * ax;
          const y = q * q * sy + 2 * q * p * ky + p * p * ay;
          const esc = escAnel + 0.4 * Math.sin(p * Math.PI) + 0.2 * q;
          const luz = p < 1 ? 1 : 0.45 + 0.55 * ((z + 1) / 2);
          return (
            <CardImg
              key={src}
              src={src}
              hc={o.hc}
              style={{
                left: x - wc / 2, top: y - o.hc / 2, zIndex: p < 1 ? 400 + i : z < 0 ? Math.round(100 + z * 90) : Math.round(300 + z * 90),
                transform: `perspective(1400px) rotateY(${-Math.sin(th) * 38 * p + lado * 70 * q}deg) rotate(${lado * 30 * q}deg) scale(${esc})`,
                filter: `brightness(${luz})${p < 1 ? ` drop-shadow(0 0 ${30 * q}px rgba(207,253,58,.8))` : ''}`,
                opacity: Math.min(1, p * 4) * (1 - abrir),
              }}
            />
          );
        })}
      </AbsoluteFill>
      <RotuloCentro g={g} t0={de} t1={ate - 0.3} y={o.rotuloY}>Formação Comunidade</RotuloCentro>
      <ChipInclinado t0={de + 0.1} t1={ate - 0.3} x={g.W / 2} y={o.tituloY} tamanho={76 * g.k}>
        SQL Server Expert
      </ChipInclinado>
      <Trecho de={39.65} ate={41.89}>
        <ChipInclinado t0={39.65} t1={41.82} x={g.W / 2} y={o.chipY} tamanho={66 * g.k} rot={3}>
          Certificação DP-300
        </ChipInclinado>
      </Trecho>
      <Trecho de={41.89} ate={ate}>
        <ChipInclinado t0={41.89} t1={ate - 0.3} x={g.W / 2} y={o.chipY} tamanho={66 * g.k} rot={3} complemento="administrador de banco de dados" tComplemento={41.95}>
          DBA
        </ChipInclinado>
      </Trecho>
    </AbsoluteFill>
  );
};

// ---------- DP-800: redemoinho → leque ----------
// Os 7 cards nascem pequenos no centro de um vórtice e saem girando em espiral, em ordem, até o lugar no leque.
const LEQ = {t0: 44.45, passo: 0.45, voo: 0.8};

const Leque: React.FC<{g: Geo}> = ({g}) => {
  const t = useT();
  const l = g.leque;
  const [de, ate] = T.leque;
  const N = CARDS800.length;
  const sai = interpolate(t, [ate - 0.22, ate], [1, 0], clamp);
  const [vx, vy] = l.vortice;
  const [px, py] = l.pivo;
  const wc = l.hc * PROPORCAO_CARD;
  const fimVortice = LEQ.t0 + (N - 1) * LEQ.passo + LEQ.voo;
  const vortice = interpolate(t, [de, de + 0.4, fimVortice, fimVortice + 0.4], [0, 1, 1, 0.25], clamp);
  return (
    <AbsoluteFill style={{opacity: sai}}>
      <FundoPreto op={1} brilhoY={vy} H={g.H} />
      {/* vórtice: anéis lima girando no ponto de onde os cards nascem */}
      <div
        style={{
          position: 'absolute', left: vx - 420 * g.k, top: vy - 420 * g.k, width: 840 * g.k, height: 840 * g.k, borderRadius: '50%', opacity: vortice * 0.55,
          background: 'repeating-conic-gradient(from 0deg, rgba(207,253,58,.0) 0deg 14deg, rgba(207,253,58,.22) 18deg 22deg, rgba(207,253,58,0) 26deg 45deg)',
          WebkitMaskImage: 'radial-gradient(circle, #000 0%, rgba(0,0,0,.6) 40%, transparent 70%)',
          transform: `rotate(${(t - de) * 160}deg)`,
        }}
      />
      {CARDS800.map((src, i) => {
        const ti = LEQ.t0 + i * LEQ.passo;
        if (t < ti) return null;
        const p = interpolate(t, [ti, ti + LEQ.voo], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
        const a = (i - (N - 1) / 2) * l.abertura; // graus
        const ar = (a * Math.PI) / 180;
        const fx = px + Math.sin(ar) * l.raio;
        const fy = py - Math.cos(ar) * l.raio;
        const rf = Math.hypot(fx - vx, fy - vy);
        const angf = Math.atan2(fy - vy, fx - vx);
        const ang = angf - (1 - p) * Math.PI * 2.5;
        const r = rf * p;
        const x = vx + r * Math.cos(ang);
        const y = vy + r * Math.sin(ang);
        return (
          <CardImg
            key={src}
            src={src}
            hc={l.hc}
            style={{
              left: x - wc / 2, top: y - l.hc / 2, zIndex: 10 + i,
              transform: `rotate(${a + (1 - p) * 540}deg) scale(${0.12 + 0.88 * p})`,
              filter: p < 1 ? `drop-shadow(0 0 ${36 * (1 - p)}px rgba(207,253,58,.9))` : undefined,
              opacity: Math.min(1, p * 5),
            }}
          />
        );
      })}
      <div style={{position: 'absolute', inset: 0, zIndex: 100}}>
        <Trecho de={47.41}>
          <SeloPNG t0={47.41} x={px - larguraSelo(DP800, l.seloH) / 2} y={l.seloY} h={l.seloH} selo={DP800} brilho={0.5 + 0.5 * Math.sin((t - 47.41) * Math.PI * 1.4)} />
        </Trecho>
      </div>
      <div style={{position: 'absolute', inset: 0, zIndex: 120}}>
        <RotuloCentro g={g} t0={44.43} y={l.rotuloY}>Nova formação</RotuloCentro>
        <Trecho de={45.13}>
          <ChipInclinado t0={45.13} x={g.W / 2} y={l.tituloY} tamanho={90 * g.k}>
            SQL IA Expert
          </ChipInclinado>
        </Trecho>
      </div>
    </AbsoluteFill>
  );
};

// ---------- SSMS em tela cheia (sem legenda) ----------
const SSMS_SRC = 5.8; // src 5,8 → 13,2 s: CREATE EXTERNAL MODEL destacado → grade de resultados

const TelaSSMS: React.FC<{g: Geo}> = ({g}) => {
  const t = useT();
  const {painel, rect, chipY} = g.ssms;
  const s = painel.w / rect.w;
  const ent = interpolate(t, [T.ssms[0], T.ssms[0] + 0.25], [0, 1], {...clamp, easing: suave});
  return (
    <AbsoluteFill style={{background: LIMA.fundo}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 10%, rgba(207,253,58,.10), transparent 50%)'}} />
      <div
        style={{
          position: 'absolute', left: painel.x, top: painel.y, width: painel.w, height: rect.h * s, overflow: 'hidden', borderRadius: 18 * g.k,
          boxShadow: '0 0 0 3px rgba(207,253,58,.55), 0 30px 80px rgba(0,0,0,.7)', background: '#1e1e1e',
          opacity: ent, transform: `translateY(${(1 - ent) * 30}px)`,
        }}
      >
        <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `scale(${s}) translate(${-rect.x}px, ${-rect.y}px)`}}>
          <OffthreadVideo src={SSMS} muted trimBefore={Math.round(SSMS_SRC * FPS)} style={{width: 1080, height: 1920}} />
        </div>
      </div>
      <Chip g={g} de={13.87} ate={16.15} y={chipY} tamanho={76} texto="Na prática" />
      <Chip g={g} de={16.15} ate={17.61} y={chipY} tamanho={76} texto="SQL Server" />
      <Chip g={g} de={17.61} ate={18.45} y={chipY} tamanho={76} texto="Azure" />
      <Chip g={g} de={18.45} ate={T.ssms[1]} y={chipY} tamanho={76} texto="IA" complemento="aplicada a dados" tComplemento={19.91} />
    </AbsoluteFill>
  );
};

// ---------- CTA e fecho ----------
const Fecho: React.FC<{g: Geo}> = ({g}) => {
  const a = useMola(65.43); // "certificação"
  const b = useMola(66.41); // "Microsoft"
  const [tGrande, tMenor] = g.fecho.tam;
  return (
    <div
      style={{
        position: 'absolute', left: 0, right: 0, top: g.fecho.top, display: 'flex', flexDirection: g.fecho.linha ? 'row' : 'column', alignItems: 'center',
        justifyContent: 'center', gap: g.fecho.linha ? 22 : 0, fontFamily: FONTE_LIMA, fontWeight: 900, whiteSpace: 'nowrap',
      }}
    >
      <div style={{color: LIMA.branco, fontSize: tMenor, lineHeight: 1.1, opacity: a.op, transform: `scale(${0.7 + 0.3 * a.s})`, textShadow: '0 4px 18px rgba(0,0,0,.8)'}}>
        SUA CERTIFICAÇÃO
      </div>
      <div style={{color: LIMA.lima, fontSize: tGrande, lineHeight: 1.02, letterSpacing: -2, opacity: b.op, transform: `scale(${0.6 + 0.4 * b.s})`, textShadow: '0 0 50px rgba(207,253,58,.35), 0 4px 18px rgba(0,0,0,.6)'}}>
        MICROSOFT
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
  ...s('whoosh', 7.35, 13.67, 24.53, 30.75, 35.85, 51.31, 56.47),
  ...s('impacto', 10.37, 12.43, 32.29, 47.41, 57.23),
  ...s('pop', 0.1, 3.73, 4.33, 16.15, 17.61, 18.45, 29.21, 39.65, 41.89, 44.43, 45.13, 49.25, 49.63, 52.85, 55.15, 58.55, 60.49, 64.43, 65.43),
  ...sv('whoosh', 0.09, CARDS300.map((_, i) => ORB.t0 + i * ORB.passo - 0.1)),
  ...sv('swish', 0.1, CARDS800.map((_, i) => LEQ.t0 + i * LEQ.passo)),
  ...s('riser', 42.3),
  ...s('swish', T.seta[0]),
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
      {/* câmera: UMA instância contínua do master, com o áudio original */}
      <CameraCard layout={g.camera(g.zoom(zoomCamera(t)))} sombra={false}>
        <OffthreadVideo src={MASTER} style={{width: MW, height: MH}} />
      </CameraCard>

      {/* 1–2 · abertura (MCT só aqui) e a Semana */}
      <Trecho de={0} ate={3.7}>
        <AberturaMCT g={g} t0={0.11} t1={3.6} />
      </Trecho>
      <Trecho de={3.73} ate={7.55}>
        <RotuloCentro g={g} t0={3.73} t1={7.45} y={Math.max(6, g.faixaY - 60 * g.k)}>Semana de</RotuloCentro>
      </Trecho>
      <Chip g={g} de={4.33} ate={7.55} y={g.faixaY + 22 * g.k} texto="Certificações" complemento="Microsoft SQL Server" tComplemento={5.59} />

      {/* 3–5 · sai do ar, data, 4 noites */}
      {tela(7.55, 9.93, [
        {t: 7.55, texto: 'SAI DO', tamanho: 150},
        {t: 8.31, texto: 'AR', cor: 'lima', tamanho: 280},
        {t: 9.29, texto: 'NESTE DOMINGO', tamanho: 64, espacado: true},
      ])}
      {tela(
        9.93,
        11.93,
        [
          {t: 9.93, texto: 'AS GRAVAÇÕES SAEM DO AR', tamanho: 56},
          {t: 10.37, texto: '06', tamanho: 340},
          {t: 11.15, texto: 'DEZEMBRO', tamanho: 110, espacado: true},
        ],
        'lima',
      )}
      {tela(11.93, T.ssms[0], [
        {t: 11.93, texto: 'FORAM', tamanho: 70, espacado: true},
        {t: 12.43, texto: '4', cor: 'lima', tamanho: 320},
        {t: 13.11, texto: 'NOITES', tamanho: 120, espacado: true},
      ])}

      {/* 6 · SSMS */}
      <Trecho de={T.ssms[0]} ate={T.ssms[1]}>
        <TelaSSMS g={g} />
      </Trecho>

      {/* 7–10 · só uma parte → 2 formações */}
      {tela(24.73, 26.33, [
        {t: 24.73, texto: 'SÓ', tamanho: 130},
        {t: 24.93, texto: 'UMA PARTE', cor: 'lima', tamanho: 170},
      ])}
      <Chip g={g} de={29.21} ate={30.95} texto="Certificações" complemento="Microsoft" tComplemento={29.95} />
      {tela(30.95, 35.05, [
        {t: 30.95, texto: 'POR ISSO', tamanho: 70, espacado: true},
        {t: 32.29, texto: '2', cor: 'lima', tamanho: 320},
        {t: 32.91, texto: 'FORMAÇÕES', tamanho: 130},
        {t: 33.87, texto: 'COMPLETAS', tamanho: 70, espacado: true},
      ])}
      <Trecho de={35.05} ate={T.orbita[0]}>
        <RotuloCentro g={g} t0={35.37} t1={36.0} y={g.faixaY}>A formação</RotuloCentro>
      </Trecho>

      {/* 11–12 · órbita DP-300 e leque DP-800 */}
      <Trecho de={T.orbita[0]} ate={T.orbita[1]}>
        <Orbita g={g} />
      </Trecho>
      <Trecho de={T.leque[0]} ate={T.leque[1]}>
        <Leque g={g} />
      </Trecho>

      {/* 13–16 · as duas na Black Friday, atenção, data */}
      <Trecho de={T.selos[0]} ate={T.selos[1]}>
        <SelosDP g={g} t300={49.25} t800={49.63} t1={T.selos[1] - 0.07} />
      </Trecho>
      {tela(51.51, 52.85, [
        {t: 51.51, texto: 'BLACK', cor: 'lima', tamanho: 230},
        {t: 51.73, texto: 'FRIDAY', cor: 'lima', tamanho: 230},
      ])}
      <Trecho de={52.85} ate={55.15}>
        <PilulaAlerta t0={52.85} t1={55.08} x={g.W / 2} y={g.faixaY} tamanho={64 * g.k}>
          Atenção
        </PilulaAlerta>
      </Trecho>
      <Chip g={g} de={55.15} ate={56.67} texto="Termina" complemento="no domingo" tComplemento={56.09} />
      {tela(
        56.67,
        T.cta,
        [
          {t: 56.67, texto: 'BLACK FRIDAY ATÉ DOMINGO', tamanho: 56},
          {t: 57.23, texto: '06', tamanho: 340},
          {t: 57.71, texto: 'DEZEMBRO', tamanho: 110, espacado: true},
        ],
        'lima',
      )}

      {/* 17–18 · CTA e fecho */}
      <Trecho de={T.cta}>
        <Veu />
      </Trecho>
      <Chip g={g} de={58.55} ate={T.fecho} texto="Clique no botão" complemento="conheça as ofertas" tComplemento={60.49} />
      <Trecho de={T.seta[0]} ate={T.seta[1]}>
        <SetaDesenhada t0={T.seta[0]} de={g.seta.de} para={g.seta.para} curva={g.seta.curva} largura={11 * g.k} />
      </Trecho>
      <Trecho de={T.fecho}>
        <SelosDP g={g} t300={64.43} t800={64.71} />
        <Fecho g={g} />
      </Trecho>

      <LegendaKaraoke
        blocos={BLOCOS}
        top={g.legenda.top}
        tamanho={g.legenda.tamanho}
        largura={g.W}
        oculta={[
          [9.93, 11.93],
          [T.ssms[0], T.ssms[1]],
          [T.orbita[0], T.leque[1]],
          [56.67, T.cta],
          [T.seta[0], 999],
          ...g.ocultaLegenda,
        ]}
      />

      <Efeitos lista={EFEITOS} />
    </AbsoluteFill>
  );
};

export const W = VERTICAL.W;
export const H = VERTICAL.H;
export const ADvVenda001: React.FC = () => <Video g={VERTICAL} />;

export const WQ = QUADRADO.W;
export const HQ = QUADRADO.H;
export const ADvVenda001Quadrado: React.FC = () => <Video g={QUADRADO} />;
