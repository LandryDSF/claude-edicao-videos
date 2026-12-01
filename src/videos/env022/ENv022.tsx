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

// 007.ENv022 — "Segundo dia": resumo da 2ª live da Semana Certificações (DP-300/DP-800), gravação até 6/12, grupo do WhatsApp.
// Estilo Lima Black + efeitos sonoros (sem música), irmão do ENv021. Plano: projetos/007.ENv022/plano.md.
// Sentado, cabeça alta no quadro: chips, lista e selos vão NO PEITO (vertical) e na faixa de baixo (quadrado).

export const FPS = 60;
export const DURACAO = 3990; // quadros do master (66,50 s)

const PASTA = '007.ENv022';
const MASTER = staticFile(`${PASTA}/video/ENv 0022 Segundo dia.mp4`);

// Mesmos arquivos (md5) dos vídeos anteriores: recorte pela área visível já medido.
const MCT: RecorteSelo = {src: staticFile(`${PASTA}/prints/MCT.png`), lado: 378, x0: 49, y0: 38, x1: 325, y1: 343};
const DP300: RecorteSelo = {src: staticFile(`${PASTA}/prints/Dp-300.png`), lado: 525, x0: 18, y0: 9, x1: 510, y1: 516};
const DP800: RecorteSelo = {src: staticFile(`${PASTA}/prints/DP-800.png`), lado: 525, x0: 9, y0: 17, x1: 508, y1: 507};

// Zona do rosto medida em projetos/007.ENv022/frames/sheet_rosto.jpg (1 quadro/s, vídeo inteiro).
const MW = 1080;
const MH = 1920;
const ROSTO: ZonaRosto = {x0: 260, y0: 380, x1: 820, y1: 1060};

const BLOCOS = montarBlocos(PALAVRAS);

const T = {
  tipo1: [2.18, 4.62],
  tipo2: [10.1, 13.6],
  selos: [18.62, 20.98],
  tipo3: [25.7, 29.72],
  lista: [34.5, 42.68],
  data: [49.1, 51.84],
  pilula: [60.34, 63.04],
  seta: 60.9,
  cta: 65.02,
} as const;

const ITENS = [
  {t: 34.5, texto: 'Banco vetorial'},
  {t: 38.9, texto: 'Buscas vetoriais'},
  {t: 40.98, texto: 'Só com Transact-SQL'},
];

const rampa = (t: number, a: number, b: number, z0: number, z1: number) => interpolate(t, [a, b], [z0, z1], {...clamp, easing: suave});

const zoomCamera = (t: number) => {
  if (t < 4.62) return rampa(t, 0, 2.18, 1, 1.03);
  if (t < 7.0) return 1.12; // "simplesmente espetacular"
  if (t < 8.18) return 1; // pausa
  if (t < 13.6) return 1.08; // "começamos" (a tela preta cobre 10,1–13,6)
  if (t < 16.76) return 1; // "para quem trabalha"
  if (t < 18.62) return 1.1; // "e está se preparando"
  if (t < 20.98) return 1; // selos
  if (t < 29.72) return 1.1; // Full-Text Search (tela preta depois)
  // prática + lista: troca de enquadramento a cada item
  if (t < 32.76) return 1;
  if (t < 34.5) return 1.08;
  if (t < 38.9) return 1;
  if (t < 40.98) return 1.08;
  if (t < 42.68) return 1;
  if (t < 47.84) return 1.1; // "se você perdeu a segunda aula"
  if (t < 51.84) return 1;
  if (t < 56.28) return rampa(t, 51.84, 56.2, 1, 1.04);
  if (t < 59.7) return 1.1; // "ainda não entrou no grupo"
  if (t < 63.04) return rampa(t, 59.7, 63, 1, 1.04);
  if (t < T.cta) return 1.08; // "aproveita, assiste"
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
  cta: {top: 880, duasLinhas: false, tam: [44, 62, 38]},
  ocultaLegenda: [[0, 1.55]],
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
  const a = useMola(T.cta); // "nos vemos na"
  const b = useMola(65.44); // "próxima"
  const c = useMola(65.72); // "aula"
  const [t1, t2] = g.cta.tam;
  const brilhoLima = '0 0 50px rgba(207,253,58,.35)';
  return (
    <AbsoluteFill style={{fontFamily: FONTE_LIMA}}>
      <AbsoluteFill style={{background: `rgba(0,0,0,${veu})`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: g.cta.top, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        {g.cta.duasLinhas ? (
          <>
            <div style={{color: LIMA.branco, fontWeight: 900, fontSize: t1, lineHeight: 1.05, opacity: a.op, transform: `scale(${0.7 + 0.3 * a.s})`}}>NOS VEMOS NA</div>
            <div style={{color: LIMA.lima, fontWeight: 900, fontSize: t2, lineHeight: 1.02, letterSpacing: -3, opacity: b.op, transform: `scale(${0.6 + 0.4 * b.s})`, textShadow: brilhoLima}}>PRÓXIMA</div>
            <div style={{color: LIMA.lima, fontWeight: 900, fontSize: t2, lineHeight: 1.02, letterSpacing: -3, opacity: c.op, transform: `scale(${0.6 + 0.4 * c.s})`, textShadow: brilhoLima}}>AULA</div>
          </>
        ) : (
          <div style={{fontWeight: 900, fontSize: t2, lineHeight: 1.05, whiteSpace: 'nowrap', opacity: a.op}}>
            <span style={{color: LIMA.branco}}>NOS VEMOS NA </span>
            <span style={{color: LIMA.lima, opacity: b.op, textShadow: brilhoLima}}>PRÓXIMA </span>
            <span style={{color: LIMA.lima, opacity: c.op, textShadow: brilhoLima}}>AULA</span>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Efeitos sonoros (tabela do plano) ----------
const s = (som: Som, ...ts: number[]) => ts.map((t) => ({t, som}));
const EFEITOS = [
  ...s('whoosh', 1.98, 9.9, 25.5, 48.9, 64.82),
  ...s('impacto', 18.62, 19.86, 50.48),
  ...s('pop', 0.3, 1.48, 4.9, 5.8, 8.18, 14.36, 16.44, 20.98, 23.86, 30.78, 44.22, 45.68, 47.9, 52.16, 54.26, 55.9, 57.14, 60.34, 63.56),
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

      {/* 1 · abertura com MCT, depois "2º dia" */}
      <Trecho de={0} ate={1.55}>
        <AberturaMCT g={g} t0={0.08} t1={1.48} />
      </Trecho>
      <Chip g={g} de={1.48} ate={T.tipo1[0]} texto="2º dia" />

      {/* 2–3 · a semana, "espetacular" */}
      {tela(T.tipo1[0], T.tipo1[1], [
        {t: 2.18, texto: 'SEMANA', tamanho: 130},
        {t: 2.78, texto: 'CERTIFICAÇÕES', cor: 'lima', tamanho: 150},
        {t: 3.54, texto: 'MICROSOFT SQL SERVER', tamanho: 60, espacado: true},
      ])}
      <Chip g={g} de={4.9} ate={5.8} texto="Simplesmente" />
      <Chip g={g} de={5.8} ate={8.18} texto="Espetacular!" tamanho={96} />

      {/* 4–5 · otimização de consultas */}
      <Chip g={g} de={8.18} ate={T.tipo2[0]} texto="No 2º dia" complemento="começamos com" tComplemento={9.06} />
      {tela(T.tipo2[0], T.tipo2[1], [
        {t: 10.16, texto: 'OTIMIZAÇÃO', tamanho: 140},
        {t: 11.14, texto: 'DE CONSULTAS', cor: 'lima', tamanho: 140},
        {t: 12.48, texto: 'ASSUNTO FUNDAMENTAL', tamanho: 56, espacado: true},
      ])}

      {/* 6–7 · para quem se prepara para DP-300 e DP-800 */}
      <Chip g={g} de={14.36} ate={16.44} texto="Quem trabalha" complemento="com SQL Server" tComplemento={15.3} />
      <Chip g={g} de={16.44} ate={T.selos[0]} texto="E se prepara" complemento="para os exames" tComplemento={18.0} />
      <Trecho de={T.selos[0]} ate={T.selos[1]}>
        <SelosDP g={g} t300={18.62} t800={19.86} t1={T.selos[1] - 0.07} />
      </Trecho>

      {/* 8–9 · Full-Text Search e IA no SQL Server 2025 */}
      <Chip g={g} de={20.98} ate={23.86} texto="Depois" complemento="exploramos" tComplemento={21.74} />
      <Chip g={g} de={23.86} ate={T.tipo3[0]} texto="Full-Text Search" complemento="busca em texto" tComplemento={24.4} tamanho={80} />
      {tela(T.tipo3[0], T.tipo3[1], [
        {t: 26.02, texto: 'NOVOS RECURSOS', tamanho: 110},
        {t: 27.34, texto: 'DE IA', cor: 'lima', tamanho: 200},
        {t: 28.52, texto: 'SQL SERVER 2025', tamanho: 80, espacado: true},
      ])}

      {/* 10 · muita prática */}
      <Chip g={g} de={30.78} ate={l0} texto="Muita prática" />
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

      {/* 11–13 · gravação até domingo */}
      <Chip g={g} de={44.22} ate={45.68} texto="Perdeu a 2ª aula?" tamanho={80} />
      <Chip g={g} de={45.68} ate={47.84} texto="Ou quer rever" complemento="as demonstrações?" tComplemento={46.94} />
      <Chip g={g} de={47.9} ate={T.data[0]} texto="A gravação" complemento="está disponível" tComplemento={48.52} />
      {tela(
        T.data[0],
        T.data[1],
        [
          {t: 49.1, texto: 'DISPONÍVEL ATÉ', tamanho: 70},
          {t: 49.34, texto: 'DOMINGO', tamanho: 130},
          {t: 50.48, texto: '6', tamanho: 340},
          {t: 51.22, texto: 'DEZEMBRO', tamanho: 110, espacado: true},
        ],
        'lima',
      )}

      {/* 14–16 · grupo do WhatsApp */}
      <Chip g={g} de={52.16} ate={54.26} texto="O link está" complemento="na descrição" tComplemento={52.96} />
      <Chip g={g} de={54.26} ate={55.9} texto="Do grupo oficial" tamanho={80} />
      <Chip g={g} de={55.9} ate={56.9} texto="No WhatsApp" />
      <Chip g={g} de={57.14} ate={T.pilula[0]} texto="Ainda não entrou" complemento="no grupo?" tComplemento={58.64} />
      <Trecho de={T.pilula[0]} ate={T.pilula[1]}>
        <PilulaAlerta t0={T.pilula[0]} t1={T.pilula[1] - 0.07} x={g.W / 2} y={g.faixaY} tamanho={60 * g.k}>
          Link aqui embaixo
        </PilulaAlerta>
      </Trecho>
      {/* seta para o link ("aqui embaixo"); sai quando entra o fecho, que ocupa a mesma faixa */}
      <Trecho de={T.seta} ate={T.cta}>
        <SetaDesenhada t0={T.seta} de={g.seta.de} para={g.seta.para} curva={g.seta.curva} largura={11 * g.k} />
      </Trecho>

      {/* 17–18 · assista e nos vemos */}
      <Chip g={g} de={63.56} ate={T.cta} texto="Assista" complemento="a gravação" tComplemento={64.16} />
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
export const ENv022: React.FC = () => <Video g={VERTICAL} />;

export const WQ = QUADRADO.W;
export const HQ = QUADRADO.H;
export const ENv022Quadrado: React.FC = () => <Video g={QUADRADO} />;
