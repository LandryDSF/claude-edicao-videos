import React from 'react';
import {AbsoluteFill, OffthreadVideo, interpolate, staticFile} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {CameraCard, type LayoutCamera, layoutCheio} from '../../_shared/split-vertical';
import {
  ChipInclinado,
  Checklist,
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
  clamp,
  larguraSelo,
  montarBlocos,
  suave,
  useMola,
  useT,
} from '../../estilos/lima-black';
import {PALAVRAS} from './palavras';

// 007.ENv021 — "Primeiro dia": resumo da 1ª live da Semana Certificações (DP-300/DP-800), gravação até 6/12, grupo do WhatsApp.
// Estilo Lima Black + efeitos sonoros (sem música). Plano: projetos/007.ENv021/plano.md.
// Sentado, cabeça alta no quadro: chips, lista e selos vão NO PEITO (vertical) e na faixa de baixo (quadrado).

export const FPS = 60;
export const DURACAO = 3490; // quadros do master (58,167 s)

const PASTA = '007.ENv021';
const MASTER = staticFile(`${PASTA}/video/ENv 021 Primeiro dia.mp4`);

// Mesmos arquivos (md5) dos vídeos anteriores: recorte pela área visível já medido.
const MCT: RecorteSelo = {src: staticFile(`${PASTA}/prints/MCT.png`), lado: 378, x0: 49, y0: 38, x1: 325, y1: 343};
const DP300: RecorteSelo = {src: staticFile(`${PASTA}/prints/Dp-300.png`), lado: 525, x0: 18, y0: 9, x1: 510, y1: 516};
const DP800: RecorteSelo = {src: staticFile(`${PASTA}/prints/DP-800.png`), lado: 525, x0: 9, y0: 17, x1: 508, y1: 507};

// Zona do rosto medida em projetos/007.ENv021/frames/sheet_rosto.jpg (1 quadro/s, vídeo inteiro).
const MW = 1080;
const MH = 1920;
const ROSTO: ZonaRosto = {x0: 260, y0: 380, x1: 820, y1: 1060};

const BLOCOS = montarBlocos(PALAVRAS);

const T = {
  tipo1: [2.5, 4.22],
  selos: [6.12, 7.98],
  lista: [12.94, 24.56],
  tipo2: [24.56, 26.7],
  tipo3: [33.42, 35.54],
  data: [40.48, 43.4],
  pilula: [50.58, 53.26],
  seta: 50.86,
  cta: 55.5,
} as const;

const ITENS = [
  {t: 12.94, texto: 'DP-300 e DP-800'},
  {t: 16.34, texto: 'Ambiente de estudo'},
  {t: 18.32, texto: 'Intro à segurança'},
  {t: 22.58, texto: 'Demos práticas'},
];

const rampa = (t: number, a: number, b: number, z0: number, z1: number) => interpolate(t, [a, b], [z0, z1], {...clamp, easing: suave});

const zoomCamera = (t: number) => {
  if (t < 4.22) return rampa(t, 0, 2.36, 1, 1.03);
  if (t < 6.12) return 1.1; // "Microsoft SQL Server exames"
  if (t < 7.98) return 1; // selos
  if (t < 11.6) return 1.12; // "olha só o que já tivemos"
  // lista: troca de enquadramento a cada item
  if (t < 12.94) return 1;
  if (t < 16.34) return 1.08;
  if (t < 18.32) return 1;
  if (t < 22.58) return 1.08;
  if (t < 26.7) return 1;
  if (t < 30.08) return 1.1; // Row Level Security
  if (t < 35.54) return rampa(t, 30.08, 33.4, 1, 1.04);
  if (t < 38.82) return 1.1; // "se você perdeu a primeira aula"
  if (t < 43.4) return 1;
  if (t < 47.56) return rampa(t, 43.4, 47.5, 1, 1.04);
  if (t < 50.16) return 1.1; // "ainda não entrou no grupo"
  if (t < T.cta) return rampa(t, 50.16, 55.4, 1, 1.04);
  return 1.05;
};

type Geo = {
  W: number;
  H: number;
  camera: (zoom: number) => LayoutCamera;
  k: number;
  faixaY: number; // chips e pílula
  legenda: {top: number; tamanho: number};
  tipo: {escala: number; centroY: number};
  lista: {x: number; y: number; tamanho: number; umPorVez: boolean};
  selo: {x: number; y: number; h: number};
  selosDP: {y: number; h: number; afast: number; laterais?: boolean};
  mctLateral?: boolean; // quadrado: selo MCT ao lado do rosto, nome e chip na faixa de baixo
  seta: {de: [number, number]; para: [number, number]; curva: number};
  cta: {top: number; duasLinhas: boolean; tam: [number, number, number]};
  ocultaLegenda: [number, number][];
};

const VERTICAL: Geo = {
  W: 1080,
  H: 1920,
  camera: (zoom) => layoutCheio(MW, MH, ROSTO, zoom),
  k: 1,
  faixaY: 1115,
  legenda: {top: 1420, tamanho: 50},
  tipo: {escala: 1, centroY: 0.42},
  lista: {x: 80, y: 1115, tamanho: 58, umPorVez: false},
  selo: {x: 80, y: 1110, h: 260},
  selosDP: {y: 1110, h: 270, afast: 170},
  seta: {de: [540, 1250], para: [540, 1650], curva: 0},
  cta: {top: 1110, duasLinhas: true, tam: [80, 150, 60]},
  ocultaLegenda: [[T.lista[0], T.lista[1]]],
};

// Quadrado: janela do master a partir de y 260 (rosto em y 120–800); chips na faixa de baixo, legenda no rodapé.
const JANELA_Y = 260;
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
  faixaY: 862,
  legenda: {top: 1008, tamanho: 38},
  tipo: {escala: 0.78, centroY: 0.47},
  lista: {x: 60, y: 880, tamanho: 46, umPorVez: true},
  selo: {x: 28, y: 300, h: 220},
  selosDP: {y: 300, h: 230, afast: 0, laterais: true},
  mctLateral: true,
  seta: {de: [900, 870], para: [985, 1050], curva: 0},
  cta: {top: 868, duasLinhas: false, tam: [44, 58, 38]},
  ocultaLegenda: [[0, 2.42]],
};

// ---------- Peças deste vídeo ----------
const Chip: React.FC<{g: Geo; de: number; ate: number; texto: string; complemento?: string; tComplemento?: number; tamanho?: number}> = ({
  g, de, ate, texto, complemento, tComplemento, tamanho = 84,
}) => (
  <Trecho de={de} ate={ate}>
    <ChipInclinado t0={de} t1={ate - 0.07} x={g.W / 2} y={g.faixaY} tamanho={tamanho * g.k} complemento={complemento} tComplemento={tComplemento}>
      {texto}
    </ChipInclinado>
  </Trecho>
);

// Abertura: selo MCT + nome + chip, só como identificação (nunca no fecho).
const AberturaMCT: React.FC<{g: Geo; t0: number; t1: number}> = ({g, t0, t1}) => {
  const xTexto = g.selo.x + larguraSelo(MCT, g.selo.h) + 30 * g.k;
  if (g.mctLateral)
    return (
      <>
        <SeloPNG t0={t0} t1={t1} x={g.selo.x} y={g.selo.y} h={g.selo.h} selo={MCT} />
        <Rotulo t0={t0 + 0.1} t1={t1} x={g.selo.x + 4} y={g.selo.y + g.selo.h + 14} tamanho={30}>
          Landry Duailibe
        </Rotulo>
        <ChipInclinado t0={t0 + 0.2} t1={t1} x={g.W / 2} y={g.faixaY} tamanho={84 * g.k} complemento="Microsoft Certified Trainer" tComplemento={0.6}>
          MCT
        </ChipInclinado>
      </>
    );
  return (
    <>
      <SeloPNG t0={t0} t1={t1} x={g.selo.x} y={g.selo.y} h={g.selo.h} selo={MCT} />
      <Rotulo t0={t0 + 0.1} t1={t1} x={xTexto} y={g.selo.y + 8 * g.k} tamanho={36 * g.k}>
        Landry Duailibe
      </Rotulo>
      <ChipInclinado t0={t0 + 0.2} t1={t1} x={(xTexto + g.W - 40) / 2} y={g.selo.y + 62 * g.k} tamanho={96 * g.k} complemento="Microsoft Certified Trainer" tComplemento={0.6}>
        MCT
      </ChipInclinado>
    </>
  );
};

// Dupla DP-300 + DP-800: mesma altura visível, cada uma no seu nome falado, brilho lima pulsando.
const SelosDP: React.FC<{g: Geo; t300: number; t800: number; t1: number}> = ({g, t300, t800, t1}) => {
  const t = useT();
  const brilho = (desde: number) => (t >= desde ? 0.5 + 0.5 * Math.sin((t - desde) * Math.PI * 1.4) : 0);
  const {y, h, afast, laterais} = g.selosDP;
  if (laterais)
    return (
      <>
        <SeloPNG t0={t300} t1={t1} x={28} y={y} h={h} selo={DP300} brilho={brilho(t300)} />
        <SeloPNG t0={t800} t1={t1} x={g.W - 28 - larguraSelo(DP800, h)} y={y} h={h} selo={DP800} brilho={brilho(t800)} />
      </>
    );
  return (
    <>
      <SeloPNG t0={t300} t1={t1} x={g.W / 2 - afast - larguraSelo(DP300, h) / 2} y={y} h={h} selo={DP300} brilho={brilho(t300)} />
      <SeloPNG t0={t800} t1={t1} x={g.W / 2 + afast - larguraSelo(DP800, h) / 2} y={y} h={h} selo={DP800} brilho={brilho(t800)} />
    </>
  );
};

const CTA: React.FC<{g: Geo}> = ({g}) => {
  const t = useT();
  const veu = interpolate(t, [T.cta, T.cta + 0.3], [0, 0.62], clamp);
  const a = useMola(T.cta); // "antes do"
  const b = useMola(56.28); // "próximo"
  const c = useMola(56.68); // "encontro"
  const d = useMola(57.22); // "espero você lá"
  const [t1, t2, t3] = g.cta.tam;
  const brilhoLima = '0 0 50px rgba(207,253,58,.35)';
  return (
    <AbsoluteFill style={{fontFamily: FONTE_LIMA}}>
      <AbsoluteFill style={{background: `rgba(0,0,0,${veu})`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: g.cta.top, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        {g.cta.duasLinhas ? (
          <>
            <div style={{color: LIMA.branco, fontWeight: 900, fontSize: t1, lineHeight: 1.05, opacity: a.op, transform: `scale(${0.7 + 0.3 * a.s})`}}>ANTES DO</div>
            <div style={{color: LIMA.lima, fontWeight: 900, fontSize: t2, lineHeight: 1.02, letterSpacing: -3, opacity: b.op, transform: `scale(${0.6 + 0.4 * b.s})`, textShadow: brilhoLima}}>PRÓXIMO</div>
            <div style={{color: LIMA.lima, fontWeight: 900, fontSize: t2, lineHeight: 1.02, letterSpacing: -3, opacity: c.op, transform: `scale(${0.6 + 0.4 * c.s})`, textShadow: brilhoLima}}>ENCONTRO</div>
          </>
        ) : (
          <div style={{fontWeight: 900, fontSize: t2, lineHeight: 1.05, whiteSpace: 'nowrap', opacity: a.op}}>
            <span style={{color: LIMA.branco}}>ANTES DO </span>
            <span style={{color: LIMA.lima, opacity: b.op, textShadow: brilhoLima}}>PRÓXIMO </span>
            <span style={{color: LIMA.lima, opacity: c.op, textShadow: brilhoLima}}>ENCONTRO</span>
          </div>
        )}
        <div style={{marginTop: 18 * g.k, color: LIMA.branco, fontWeight: 800, fontSize: t3, letterSpacing: '0.12em', opacity: d.op, transform: `scale(${0.7 + 0.3 * d.s})`}}>
          ESPERO VOCÊ LÁ
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Efeitos sonoros (tabela do plano) ----------
const s = (som: Som, ...ts: number[]) => ts.map((t) => ({t, som}));
const EFEITOS = [
  ...s('whoosh', 2.3, 24.36, 33.22, 40.28, 55.3),
  ...s('impacto', 6.12, 7.2, 41.96),
  ...s('pop', 0.3, 4.22, 8.1, 9.6, 11.6, 26.82, 30.4, 37.02, 38.9, 44.24, 46.86, 49.22, 50.58, 54.1),
  ...s('check', ...ITENS.map((i) => i.t + 0.07)),
  ...s('swish', T.seta),
];

// ---------- Composição ----------
const Video: React.FC<{g: Geo}> = ({g}) => {
  const t = useT();
  const tela = (de: number, ate: number, linhas: React.ComponentProps<typeof TelaTipografica>['linhas'], tema: 'preto' | 'lima' = 'preto') => (
    <Trecho de={de} ate={ate}>
      <TelaTipografica de={de} ate={ate} linhas={linhas} largura={g.W} altura={g.H} escala={g.tipo.escala} centroY={g.tipo.centroY} tema={tema} />
    </Trecho>
  );
  const [l0, l1] = T.lista;
  return (
    <AbsoluteFill style={{background: LIMA.fundo, fontFamily: FONTE_LIMA}}>
      {/* câmera: UMA instância contínua do master, com o áudio original */}
      <CameraCard layout={g.camera(zoomCamera(t))} sombra={false}>
        <OffthreadVideo src={MASTER} style={{width: MW, height: MH}} />
      </CameraCard>

      {/* 1 · abertura com MCT */}
      <Trecho de={0} ate={2.5}>
        <AberturaMCT g={g} t0={0.08} t1={2.42} />
      </Trecho>

      {/* 2–5 · a semana, os exames, o conteúdo */}
      {tela(T.tipo1[0], T.tipo1[1], [
        {t: 2.58, texto: 'SEMANA', tamanho: 130},
        {t: 2.98, texto: 'CERTIFICAÇÕES', cor: 'lima', tamanho: 150},
      ])}
      <Chip g={g} de={4.22} ate={6.12} texto="Microsoft SQL Server" complemento="exames" tComplemento={5.2} tamanho={70} />
      <Trecho de={T.selos[0]} ate={T.selos[1]}>
        <SelosDP g={g} t300={6.12} t800={7.2} t1={T.selos[1] - 0.07} />
      </Trecho>
      <Chip g={g} de={8.1} ate={9.6} texto="Olha só" />
      <Chip g={g} de={9.6} ate={11.6} texto="O que já tivemos" complemento="de conteúdo" tComplemento={10.44} />

      {/* 6 · o que rolou no 1º dia */}
      <Chip g={g} de={11.6} ate={l0} texto="No 1º dia" />
      {g.lista.umPorVez ? (
        ITENS.map((it, i) => {
          const ate = ITENS[i + 1]?.t ?? l1;
          return (
            <Trecho key={it.texto} de={it.t} ate={ate}>
              <Checklist t1={ate - 0.07} x={g.lista.x} y={g.lista.y} tamanho={g.lista.tamanho} itens={[it]} />
            </Trecho>
          );
        })
      ) : (
        <Trecho de={l0} ate={l1}>
          <Checklist t1={l1 - 0.07} x={g.lista.x} y={g.lista.y} tamanho={g.lista.tamanho} itens={ITENS} />
        </Trecho>
      )}

      {/* 7–8 · as demos de segurança */}
      {tela(T.tipo2[0], T.tipo2[1], [
        {t: 24.62, texto: 'DYNAMIC', tamanho: 130},
        {t: 25.28, texto: 'DATA', tamanho: 150},
        {t: 25.68, texto: 'MASK', cor: 'lima', tamanho: 170},
      ])}
      <Chip g={g} de={26.82} ate={30.08} texto="Row Level Security" complemento="segurança de linha" tComplemento={28.5} tamanho={78} />

      {/* 9 · e-book */}
      <Chip g={g} de={30.4} ate={T.tipo3[0]} texto="Liberei o acesso" complemento="ao nosso primeiro" tComplemento={32.5} />
      {tela(T.tipo3[0], T.tipo3[1], [
        {t: 33.42, texto: 'E-BOOK', tamanho: 150},
        {t: 33.94, texto: 'TOTALMENTE', tamanho: 80, espacado: true},
        {t: 34.42, texto: 'GRATUITO', cor: 'lima', tamanho: 160},
      ])}

      {/* 10–12 · gravação até domingo */}
      <Chip g={g} de={37.02} ate={38.82} texto="Perdeu a 1ª aula?" complemento="não se preocupe" tComplemento={38.04} tamanho={80} />
      <Chip g={g} de={38.9} ate={T.data[0]} texto="A gravação" complemento="está disponível" tComplemento={39.6} />
      {tela(
        T.data[0],
        T.data[1],
        [
          {t: 40.48, texto: 'DISPONÍVEL ATÉ', tamanho: 70},
          {t: 41.08, texto: 'DOMINGO', tamanho: 130},
          {t: 41.96, texto: '6', tamanho: 340},
          {t: 42.74, texto: 'DEZEMBRO', tamanho: 110, espacado: true},
        ],
        'lima',
      )}

      {/* 13–15 · grupo do WhatsApp */}
      <Chip g={g} de={44.24} ate={46.86} texto="Link na descrição" complemento="do grupo oficial" tComplemento={45.24} tamanho={80} />
      <Chip g={g} de={46.86} ate={48.72} texto="No WhatsApp" />
      <Chip g={g} de={49.22} ate={T.pilula[0]} texto="Ainda não entrou" complemento="no grupo?" tComplemento={49.78} />
      <Trecho de={T.pilula[0]} ate={T.pilula[1]}>
        <PilulaAlerta t0={T.pilula[0]} t1={T.pilula[1] - 0.07} x={g.W / 2} y={g.faixaY} tamanho={60 * g.k}>
          Aqui embaixo
        </PilulaAlerta>
      </Trecho>
      {/* seta para o link ("aqui embaixo"); sai quando entra o fecho, que ocupa a mesma faixa */}
      <Trecho de={T.seta} ate={T.cta}>
        <SetaDesenhada t0={T.seta} de={g.seta.de} para={g.seta.para} curva={g.seta.curva} largura={11 * g.k} />
      </Trecho>

      {/* 16–17 · assista antes do próximo encontro */}
      <Chip g={g} de={54.1} ate={T.cta} texto="Assista" complemento="a primeira aula" tComplemento={54.92} />
      <Trecho de={T.cta}>
        <CTA g={g} />
      </Trecho>

      <LegendaKaraoke
        blocos={BLOCOS}
        top={g.legenda.top}
        tamanho={g.legenda.tamanho}
        largura={g.W}
        oculta={[[T.data[0], T.data[1]], [T.pilula[0], T.cta], [T.cta, 999], ...g.ocultaLegenda]}
      />

      <Efeitos lista={EFEITOS} />
    </AbsoluteFill>
  );
};

export const W = VERTICAL.W;
export const H = VERTICAL.H;
export const ENv021: React.FC = () => <Video g={VERTICAL} />;

export const WQ = QUADRADO.W;
export const HQ = QUADRADO.H;
export const ENv021Quadrado: React.FC = () => <Video g={QUADRADO} />;
