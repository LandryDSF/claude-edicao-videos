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

// 007.ENv023 — "Terceiro dia": resumo da 3ª live da Semana Certificações (DP-300/DP-800), gravação até 6/12,
// grupo do WhatsApp e chamada para a última aula. Lima Black + efeitos sonoros, irmão do ENv021/022.
// Plano: projetos/007.ENv023/plano.md. Cabeça ~80 px mais baixa que no ENv022: faixa do peito desce para y ~1195.

export const FPS = 60;
export const DURACAO = 4502; // quadros do master (75,03 s)

const PASTA = '007.ENv023';
const MASTER = staticFile(`${PASTA}/video/ENv 023 Terceiro dia.mp4`);

// Mesmos arquivos (md5) do ENv022: recorte pela área visível já medido.
const MCT: RecorteSelo = {src: staticFile(`${PASTA}/prints/MCT.png`), lado: 378, x0: 49, y0: 38, x1: 325, y1: 343};
const DP300: RecorteSelo = {src: staticFile(`${PASTA}/prints/Dp-300.png`), lado: 525, x0: 18, y0: 9, x1: 510, y1: 516};
const DP800: RecorteSelo = {src: staticFile(`${PASTA}/prints/DP-800.png`), lado: 525, x0: 9, y0: 17, x1: 508, y1: 507};

// Zona do rosto medida em projetos/007.ENv023/frames/sheet_rosto.jpg (1 quadro/s, vídeo inteiro).
const MW = 1080;
const MH = 1920;
const ROSTO: ZonaRosto = {x0: 280, y0: 500, x1: 920, y1: 1140};

const BLOCOS = montarBlocos(PALAVRAS);

const T = {
  tipo1: [1.98, 3.18],
  selos: [3.18, 5.0],
  tipo2: [11.06, 14.62],
  lista1: [19.34, 22.52],
  tipo3: [25.8, 30.8],
  tipo4: [35.44, 37.56],
  lista2: [41.46, 48.68],
  data: [56.26, 59.42],
  pilula: [67.0, 68.54],
  seta: 67.58,
  cta: 70.36,
} as const;

const ITENS1 = [
  {t: 19.34, texto: 'Características'},
  {t: 20.7, texto: 'Recursos'},
  {t: 21.72, texto: 'Arquitetura'},
];
const ITENS2 = [
  {t: 41.46, texto: 'Microsoft Foundry'},
  {t: 43.32, texto: 'Modelos de IA'},
  {t: 46.34, texto: 'Com Transact-SQL'},
  {t: 47.8, texto: 'Direto no SQL'},
];

const rampa = (t: number, a: number, b: number, z0: number, z1: number) => interpolate(t, [a, b], [z0, z1], {...clamp, easing: suave});

const zoomCamera = (t: number) => {
  if (t < T.selos[0]) return rampa(t, 0, 1.98, 1, 1.03);
  if (t < 5.0) return 1; // selos DP
  if (t < 8.12) return 1.1; // "já chegamos no terceiro dia"
  if (t < 14.62) return 1; // "mais uma aula recheada" (tela preta 11,06–14,62)
  if (t < 19.34) return 1.08; // Azure SQL Database
  // lista 1: troca de enquadramento a cada item
  if (t < 20.7) return 1;
  if (t < 21.72) return 1.06;
  if (t < 22.52) return 1;
  if (t < 30.8) return 1.1; // "depois, na prática" (tela preta 25,8–30,8)
  if (t < 33.0) return 1;
  if (t < 37.56) return 1.1; // "entramos no mundo da" (tela preta 35,44–37,56)
  if (t < 41.46) return 1;
  // lista 2
  if (t < 43.32) return 1.06;
  if (t < 46.34) return 1;
  if (t < 47.8) return 1.06;
  if (t < 48.68) return 1;
  if (t < 53.44) return 1.1; // "se você perdeu a terceira aula"
  if (t < 56.26) return rampa(t, 53.44, 56.2, 1, 1.04);
  if (t < 63.38) return rampa(t, 59.42, 63.3, 1, 1.04);
  if (t < 66.1) return 1.1; // "ainda não entrou no grupo"
  if (t < 68.54) return 1; // pílula + seta
  if (t < T.cta) return 1.08; // "aproveita para assistir"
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
  selosDP: {y: number; h: number; afast: number; chipY?: number};
  mctLateral?: boolean; // quadrado: selo MCT ao lado do rosto, nome e chip na faixa de baixo
  chip3x: number; // "3º dia" fora da mão que mostra 3 dedos
  seta: {de: [number, number]; para: [number, number]; curva: number};
  cta: {top: number; duasLinhas: boolean; tam: [number, number]; chipY: number; chipTam: number};
  ocultaLegenda: [number, number][];
};

const VERTICAL: Geo = {
  W: 1080,
  H: 1920,
  camera: (zoom) => layoutCheio(MW, MH, ROSTO, zoom),
  k: 1,
  faixaY: 1195,
  legenda: {top: 1500, tamanho: 50},
  tipo: {escala: 1, centroY: 0.42},
  lista: {x: 80, y: 1195, tamanho: 58, umPorVez: false},
  selo: {x: 80, y: 1190, h: 260},
  selosDP: {y: 1190, h: 270, afast: 170, chipY: 1500},
  chip3x: 330,
  seta: {de: [540, 1430], para: [540, 1770], curva: 0},
  cta: {top: 1190, duasLinhas: true, tam: [80, 150], chipY: 1640, chipTam: 70},
  ocultaLegenda: [
    [T.selos[0], T.selos[1]],
    [T.lista1[0], T.lista1[1]],
    [T.lista2[0], T.lista2[1]],
  ],
};

// Quadrado: janela do master a partir de y 380 (rosto em y 120–760); chips e selos na faixa de baixo, legenda no rodapé.
const JANELA_Y = 380;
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
  selosDP: {y: 850, h: 200, afast: 125},
  mctLateral: true,
  chip3x: 300,
  seta: {de: [900, 870], para: [985, 1050], curva: 0},
  cta: {top: 870, duasLinhas: false, tam: [44, 62], chipY: 958, chipTam: 50},
  ocultaLegenda: [
    [0, 1.98],
    [T.selos[0], T.selos[1]],
  ],
};

// ---------- Peças deste vídeo ----------
const Chip: React.FC<{g: Geo; de: number; ate: number; texto: string; complemento?: string; tComplemento?: number; tamanho?: number; x?: number}> = ({
  g, de, ate, texto, complemento, tComplemento, tamanho = 84, x,
}) => (
  <Trecho de={de} ate={ate}>
    <ChipInclinado t0={de} t1={ate - 0.07} x={x ?? g.W / 2} y={g.faixaY} tamanho={tamanho * g.k} complemento={complemento} tComplemento={tComplemento}>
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

// Dupla DP-300 + DP-800 em "certificações Microsoft SQL Server": mesma altura visível, brilho lima pulsando.
const SelosDP: React.FC<{g: Geo; t300: number; t800: number; t1: number}> = ({g, t300, t800, t1}) => {
  const t = useT();
  const brilho = (desde: number) => (t >= desde ? 0.5 + 0.5 * Math.sin((t - desde) * Math.PI * 1.4) : 0);
  const {y, h, afast, chipY} = g.selosDP;
  return (
    <>
      <SeloPNG t0={t300} t1={t1} x={g.W / 2 - afast - larguraSelo(DP300, h) / 2} y={y} h={h} selo={DP300} brilho={brilho(t300)} />
      <SeloPNG t0={t800} t1={t1} x={g.W / 2 + afast - larguraSelo(DP800, h) / 2} y={y} h={h} selo={DP800} brilho={brilho(t800)} />
      {chipY !== undefined && (
        <ChipInclinado t0={t300 + 0.2} t1={t1} x={g.W / 2} y={chipY} tamanho={64 * g.k}>
          Microsoft SQL Server
        </ChipInclinado>
      )}
    </>
  );
};

const CTA: React.FC<{g: Geo}> = ({g}) => {
  const t = useT();
  const veu = interpolate(t, [T.cta, T.cta + 0.3], [0, 0.62], clamp);
  const a = useMola(T.cta); // "nos vemos na"
  const b = useMola(72.04); // "próxima"
  const c = useMola(72.76); // "aula"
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
      {/* "a última aula do nosso evento" */}
      <ChipInclinado t0={73.5} x={g.W / 2} y={g.cta.chipY} tamanho={g.cta.chipTam}>
        A última do evento
      </ChipInclinado>
    </AbsoluteFill>
  );
};

// ---------- Efeitos sonoros (tabela do plano) ----------
const s = (som: Som, ...ts: number[]) => ts.map((t) => ({t, som}));
const EFEITOS = [
  ...s('whoosh', 1.78, 10.86, 25.6, 35.24, 56.06, 70.16),
  ...s('impacto', 3.18, 57.84),
  ...s('pop', 0.1, 5.0, 6.76, 8.12, 9.84, 14.62, 16.64, 22.52, 24.04, 31.48, 33.42, 37.56, 39.36, 49.72, 51.6, 53.78, 59.66, 61.24, 62.58, 63.94, 67.0, 69.24, 73.5),
  ...s('check', ...[...ITENS1, ...ITENS2].map((i) => i.t + 0.07)),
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
  const lista = (itens: {t: number; texto: string}[], [l0, l1]: readonly [number, number]) =>
    g.lista.umPorVez ? (
      itens.map((it, i) => {
        const ate = itens[i + 1]?.t ?? l1;
        return (
          <Trecho key={it.texto} de={it.t} ate={ate}>
            <Checklist t1={ate - 0.07} x={g.lista.x} y={g.lista.y} tamanho={g.lista.tamanho} itens={[it]} />
          </Trecho>
        );
      })
    ) : (
      <Trecho de={l0} ate={l1}>
        <Checklist t1={l1 - 0.07} x={g.lista.x} y={g.lista.y} tamanho={g.lista.tamanho} itens={itens} />
      </Trecho>
    );
  return (
    <AbsoluteFill style={{background: LIMA.fundo, fontFamily: FONTE_LIMA}}>
      {/* câmera: UMA instância contínua do master, com o áudio original */}
      <CameraCard layout={g.camera(zoomCamera(t))} sombra={false}>
        <OffthreadVideo src={MASTER} style={{width: MW, height: MH}} />
      </CameraCard>

      {/* 1 · abertura com MCT */}
      <Trecho de={0} ate={T.tipo1[0]}>
        <AberturaMCT g={g} t0={0.08} t1={T.tipo1[0] - 0.07} />
      </Trecho>

      {/* 2–3 · a semana das certificações + selos DP-300/DP-800 */}
      {tela(T.tipo1[0], T.tipo1[1], [
        {t: 1.98, texto: 'SEMANA DAS', tamanho: 110},
        {t: 2.48, texto: 'CERTIFICAÇÕES', cor: 'lima', tamanho: 150},
      ])}
      <Trecho de={T.selos[0]} ate={T.selos[1]}>
        <SelosDP g={g} t300={3.18} t800={3.3} t1={T.selos[1] - 0.07} />
      </Trecho>

      {/* 4–6 · terceiro dia, aula recheada */}
      <Chip g={g} de={5.0} ate={6.76} texto="Já chegamos no" />
      <Chip g={g} de={6.76} ate={8.12} texto="3º dia" tamanho={110} x={g.chip3x} />
      <Chip g={g} de={8.12} ate={9.84} texto="Mais uma aula" />
      <Chip g={g} de={9.84} ate={T.tipo2[0]} texto="Recheada!" tamanho={100} />
      {tela(T.tipo2[0], T.tipo2[1], [
        {t: 11.22, texto: 'CONTEÚDO', tamanho: 130},
        {t: 11.68, texto: 'TÉCNICO', cor: 'lima', tamanho: 160},
        {t: 12.86, texto: '+ DEMONSTRAÇÕES PRÁTICAS', tamanho: 50, espacado: true},
      ])}

      {/* 7–8 · Azure SQL Database */}
      <Chip g={g} de={14.62} ate={16.64} texto="Começamos com" />
      <Chip g={g} de={16.64} ate={T.lista1[0]} texto="Azure SQL Database" tamanho={76} />
      {lista(ITENS1, T.lista1)}

      {/* 9–11 · backup, restore e réplicas */}
      <Chip g={g} de={22.52} ate={24.04} texto="Depois," />
      <Chip g={g} de={24.04} ate={T.tipo3[0]} texto="Na prática" tamanho={100} />
      {tela(T.tipo3[0], T.tipo3[1], [
        {t: 25.96, texto: 'RECURSOS DE', tamanho: 60, espacado: true},
        {t: 26.68, texto: 'BACKUP', tamanho: 150},
        {t: 27.74, texto: 'RESTORE', tamanho: 150},
        {t: 28.82, texto: 'RÉPLICAS DE LEITURA', cor: 'lima', tamanho: 90},
      ])}
      <Chip g={g} de={31.48} ate={33.0} texto="No Azure SQL Database" tamanho={70} />

      {/* 12–14 · inteligência artificial */}
      <Chip g={g} de={33.42} ate={T.tipo4[0]} texto="E também entramos" complemento="no mundo da" tComplemento={34.8} tamanho={76} />
      {tela(T.tipo4[0], T.tipo4[1], [
        {t: 35.94, texto: 'INTELIGÊNCIA', tamanho: 130},
        {t: 36.92, texto: 'ARTIFICIAL', cor: 'lima', tamanho: 150},
      ])}
      <Chip g={g} de={37.56} ate={T.lista2[0]} texto="Associada ao" complemento="Microsoft SQL Server" tComplemento={39.36} />

      {/* 15 · Foundry, modelos de IA, Transact-SQL */}
      {lista(ITENS2, T.lista2)}

      {/* 16–18 · gravação até domingo */}
      <Chip g={g} de={49.72} ate={51.6} texto="Perdeu a 3ª aula?" tamanho={80} />
      <Chip g={g} de={51.6} ate={53.44} texto="Ou quer rever" complemento="as demonstrações?" tComplemento={52.5} />
      <Chip g={g} de={53.78} ate={T.data[0]} texto="A gravação" complemento="já está disponível" tComplemento={54.4} />
      {tela(
        T.data[0],
        T.data[1],
        [
          {t: 56.26, texto: 'DISPONÍVEL ATÉ', tamanho: 70},
          {t: 56.6, texto: 'DOMINGO', tamanho: 130},
          {t: 57.84, texto: '6', tamanho: 340},
          {t: 58.8, texto: 'DEZEMBRO', tamanho: 110, espacado: true},
        ],
        'lima',
      )}

      {/* 19–21 · grupo do WhatsApp */}
      <Chip g={g} de={59.66} ate={61.24} texto="O link está" complemento="na descrição" tComplemento={60.14} />
      <Chip g={g} de={61.24} ate={62.58} texto="Do grupo oficial" tamanho={80} />
      <Chip g={g} de={62.58} ate={63.38} texto="No WhatsApp" />
      <Chip g={g} de={63.94} ate={66.46} texto="Ainda não entrou" complemento="no grupo?" tComplemento={65.14} />
      <Trecho de={T.pilula[0]} ate={T.pilula[1]}>
        <PilulaAlerta t0={T.pilula[0]} t1={T.pilula[1] - 0.07} x={g.W / 2} y={g.faixaY} tamanho={60 * g.k}>
          Link aqui embaixo
        </PilulaAlerta>
      </Trecho>
      {/* seta para o link ("aqui embaixo"); sai quando entra o fecho */}
      <Trecho de={T.seta} ate={T.cta}>
        <SetaDesenhada t0={T.seta} de={g.seta.de} para={g.seta.para} curva={g.seta.curva} largura={11 * g.k} />
      </Trecho>

      {/* 22–23 · assista e nos vemos na última aula */}
      <Chip g={g} de={69.24} ate={T.cta} texto="Assista" complemento="a gravação" tComplemento={69.64} />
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
export const ENv023: React.FC = () => <Video g={VERTICAL} />;

export const WQ = QUADRADO.W;
export const HQ = QUADRADO.H;
export const ENv023Quadrado: React.FC = () => <Video g={QUADRADO} />;
