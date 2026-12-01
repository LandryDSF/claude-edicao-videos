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

// 007.ENv024 — "Quarto dia": encerramento da Semana Certificações (DP-300/DP-800): última aula, ofertas Black Friday,
// gravação e ofertas até 6/12, grupo do WhatsApp. Estilo Lima Black + efeitos sonoros, irmão do ENv021/022.
// Plano: projetos/007.ENv024/plano.md. Cenário novo (estante): cabeça mais baixa, chips e selos descem para y ~1175.

export const FPS = 60;
export const DURACAO = 5394; // quadros do master (89,90 s)

const PASTA = '007.ENv024';
const MASTER = staticFile(`${PASTA}/video/ENv 024 Quarto dia.mp4`);

// Mesmos arquivos (md5) dos vídeos anteriores: recorte pela área visível já medido.
const MCT: RecorteSelo = {src: staticFile(`${PASTA}/prints/MCT.png`), lado: 378, x0: 49, y0: 38, x1: 325, y1: 343};
const DP300: RecorteSelo = {src: staticFile(`${PASTA}/prints/Dp-300.png`), lado: 525, x0: 18, y0: 9, x1: 510, y1: 516};
const DP800: RecorteSelo = {src: staticFile(`${PASTA}/prints/DP-800.png`), lado: 525, x0: 9, y0: 17, x1: 508, y1: 507};

// Zona do rosto medida em projetos/007.ENv024/frames/sheet_rosto.jpg (1 quadro/s, vídeo inteiro).
const MW = 1080;
const MH = 1920;
const ROSTO: ZonaRosto = {x0: 200, y0: 400, x1: 960, y1: 1120};

const BLOCOS = montarBlocos(PALAVRAS);

const T = {
  tipo1: [2.19, 5.57],
  selos1: [14.73, 17.45],
  tipo2: [17.45, 20.03],
  lista1: [20.79, 27.45],
  tipo3: [28.85, 34.95],
  lista2: [35.03, 42.73],
  lista3: [46.03, 53.51],
  bf: [56.91, 60.39],
  selos2: [62.69, 64.81],
  data: [68.59, 72.77],
  pilula1: [79.71, 81.63],
  pilula2: [86.69, 88.03],
  seta: 87.13,
  cta: 88.03,
} as const;

const LISTA1 = [
  {t: 20.79, texto: 'Concorrência'},
  {t: 22.45, texto: 'Blocking'},
  {t: 23.67, texto: 'Deadlocks'},
];
const LISTA2 = [
  {t: 35.03, texto: 'Presencial ou online'},
  {t: 37.63, texto: 'Tipos de questão'},
  {t: 39.23, texto: 'Pontuação'},
  {t: 40.37, texto: 'Dicas para a prova'},
];
const LISTA3 = [
  {t: 46.77, texto: 'Conteúdo programático'},
  {t: 48.81, texto: 'Laboratórios práticos'},
  {t: 50.79, texto: 'Simulados'},
];

const rampa = (t: number, a: number, b: number, z0: number, z1: number) => interpolate(t, [a, b], [z0, z1], {...clamp, easing: suave});

// Degraus de enquadramento: [até (s), zoom]. Troca a cada ~1,5–3 s.
const DEGRAUS: [number, number][] = [
  [5.57, 1.03],
  [7.97, 1.1], // "quatro noites"
  [9.81, 1],
  [11.93, 1.06], // demonstrações práticas
  [13.45, 1],
  [14.73, 1.08],
  [20.03, 1], // selos + tela preta
  [20.79, 1.08], // "exploramos"
  [22.45, 1],
  [23.67, 1.08],
  [25.19, 1],
  [27.45, 1.06],
  [28.85, 1.1], // "cai nas duas provas"
  [35.03, 1], // tela preta
  [37.63, 1],
  [39.23, 1.08],
  [40.37, 1],
  [42.73, 1.08],
  [46.03, 1.1], // "como organizar seus estudos"
  [48.81, 1],
  [50.79, 1.08],
  [52.23, 1],
  [53.51, 1.06],
  [56.91, 1.08], // "e pra encerrar"
  [60.39, 1], // tela Black Friday
  [62.69, 1.06],
  [64.81, 1], // selos
  [67.13, 1.1], // "condições exclusivas"
  [68.59, 1.04],
  [72.77, 1], // tela de data
  [75.55, 1.1], // "perdeu a última aula?"
  [77.53, 1],
  [79.71, 1.06],
  [81.63, 1.1], // "só até domingo"
];

const zoomCamera = (t: number) => {
  if (t < 2.19) return rampa(t, 0, 2.19, 1, 1.03);
  for (const [ate, z] of DEGRAUS) if (t < ate) return z;
  if (t < 84.75) return rampa(t, 81.63, 84.7, 1, 1.04);
  if (t < 86.69) return 1.1; // "ainda não entrou"
  if (t < T.cta) return 1;
  return 1.05;
};

type Geo = {
  W: number;
  H: number;
  camera: (zoom: number) => LayoutCamera;
  k: number;
  faixaY: number; // chips e pílulas
  legenda: {top: number; tamanho: number};
  tipo: {escala: number; centroY: number};
  lista: {x: number; y: number; tamanho: number; umPorVez: boolean};
  selo: {x: number; y: number; h: number};
  selosDP: {y: number; h: number; afast: number};
  seta: {de: [number, number]; para: [number, number]; curva: number};
  cta: {top: number; duasLinhas: boolean; tam: [number, number]};
  ocultaLegenda: [number, number][];
};

const VERTICAL: Geo = {
  W: 1080,
  H: 1920,
  camera: (zoom) => layoutCheio(MW, MH, ROSTO, zoom),
  k: 1,
  faixaY: 1175,
  legenda: {top: 1500, tamanho: 50},
  tipo: {escala: 1, centroY: 0.42},
  lista: {x: 80, y: 1175, tamanho: 58, umPorVez: false},
  selo: {x: 80, y: 1170, h: 250},
  selosDP: {y: 1170, h: 260, afast: 165},
  seta: {de: [540, 1400], para: [540, 1720], curva: 0},
  cta: {top: 1165, duasLinhas: true, tam: [150, 64]},
  ocultaLegenda: [],
};

// Quadrado: janela do master a partir de y 300 (rosto em y 100–820). Tudo na faixa de baixo (860–1060):
// o rosto ocupa quase toda a largura neste cenário, então não há espaço lateral para os selos.
const JANELA_Y = 300;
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
  faixaY: 870,
  legenda: {top: 1008, tamanho: 38},
  tipo: {escala: 0.78, centroY: 0.47},
  lista: {x: 60, y: 885, tamanho: 46, umPorVez: true},
  selo: {x: 60, y: 868, h: 180},
  selosDP: {y: 868, h: 185, afast: 130},
  seta: {de: [900, 870], para: [985, 1050], curva: 0},
  cta: {top: 885, duasLinhas: false, tam: [92, 40]},
  ocultaLegenda: [
    [0, 1.38],
    [T.selos1[0], T.selos1[1]],
    [T.selos2[0], T.selos2[1]],
  ],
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

const Pilula: React.FC<{g: Geo; de: number; ate: number; texto: string}> = ({g, de, ate, texto}) => (
  <Trecho de={de} ate={ate}>
    <PilulaAlerta t0={de} t1={ate - 0.07} x={g.W / 2} y={g.faixaY} tamanho={60 * g.k}>
      {texto}
    </PilulaAlerta>
  </Trecho>
);

// Abertura: selo MCT + nome + chip, só como identificação (nunca no fecho).
const AberturaMCT: React.FC<{g: Geo; t0: number; t1: number}> = ({g, t0, t1}) => {
  const xTexto = g.selo.x + larguraSelo(MCT, g.selo.h) + 30 * g.k;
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
  const {y, h, afast} = g.selosDP;
  return (
    <>
      <SeloPNG t0={t300} t1={t1} x={g.W / 2 - afast - larguraSelo(DP300, h) / 2} y={y} h={h} selo={DP300} brilho={brilho(t300)} />
      <SeloPNG t0={t800} t1={t1} x={g.W / 2 + afast - larguraSelo(DP800, h) / 2} y={y} h={h} selo={DP800} brilho={brilho(t800)} />
    </>
  );
};

const Lista: React.FC<{g: Geo; itens: {t: number; texto: string}[]; de: number; ate: number}> = ({g, itens, de, ate}) =>
  g.lista.umPorVez ? (
    <>
      {itens.map((it, i) => {
        const fim = itens[i + 1]?.t ?? ate;
        return (
          <Trecho key={it.texto} de={it.t} ate={fim}>
            <Checklist t1={fim - 0.07} x={g.lista.x} y={g.lista.y} tamanho={g.lista.tamanho} itens={[it]} />
          </Trecho>
        );
      })}
    </>
  ) : (
    <Trecho de={de} ate={ate}>
      <Checklist t1={ate - 0.07} x={g.lista.x} y={g.lista.y} tamanho={g.lista.tamanho} itens={itens} />
    </Trecho>
  );

const CTA: React.FC<{g: Geo}> = ({g}) => {
  const t = useT();
  const veu = interpolate(t, [T.cta, T.cta + 0.3], [0, 0.62], clamp);
  const a = useMola(T.cta); // "aproveita"
  const b = useMola(88.83); // "até mais"
  const [tGrande, tMenor] = g.cta.tam;
  const brilhoLima = '0 0 50px rgba(207,253,58,.35)';
  return (
    <AbsoluteFill style={{fontFamily: FONTE_LIMA}}>
      <AbsoluteFill style={{background: `rgba(0,0,0,${veu})`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: g.cta.top, display: 'flex', flexDirection: g.cta.duasLinhas ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: g.cta.duasLinhas ? 0 : 26, paddingRight: g.cta.duasLinhas ? 0 : 170, whiteSpace: 'nowrap'}}>
        <div style={{color: LIMA.lima, fontWeight: 900, fontSize: tGrande, lineHeight: 1.02, letterSpacing: -3, opacity: a.op, transform: `scale(${0.6 + 0.4 * a.s})`, textShadow: brilhoLima}}>APROVEITA!</div>
        <div style={{color: LIMA.branco, fontWeight: 900, fontSize: tMenor, lineHeight: 1.1, opacity: b.op, transform: `scale(${0.7 + 0.3 * b.s})`}}>ATÉ MAIS!</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Efeitos sonoros (tabela do plano) ----------
const s = (som: Som, ...ts: number[]) => ts.map((t) => ({t, som}));
const EFEITOS = [
  ...s('whoosh', 1.99, 17.25, 28.65, 56.71, 68.39, 87.83),
  ...s('impacto', 14.73, 16.39, 58.01, 62.69, 64.13, 71.61),
  ...s('pop', 0.1, 1.31, 6.09, 7.97, 9.81, 11.93, 20.03, 27.45, 42.73, 45.33, 53.51, 55.41, 60.39, 65.13, 67.13, 74.03, 75.55, 77.81, 79.71, 81.89, 83.55, 84.05, 84.95, 86.69),
  ...s('check', ...[...LISTA1, ...LISTA2, ...LISTA3].map((i) => i.t + 0.07)),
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
  return (
    <AbsoluteFill style={{background: LIMA.fundo, fontFamily: FONTE_LIMA}}>
      {/* câmera: UMA instância contínua do master, com o áudio original */}
      <CameraCard layout={g.camera(zoomCamera(t))} sombra={false}>
        <OffthreadVideo src={MASTER} style={{width: MW, height: MH}} />
      </CameraCard>

      {/* 1 · abertura com MCT, depois "encerramos ontem" */}
      <Trecho de={0} ate={1.38}>
        <AberturaMCT g={g} t0={0.08} t1={1.31} />
      </Trecho>
      <Chip g={g} de={1.31} ate={T.tipo1[0]} texto="Encerramos" complemento="ontem" tComplemento={1.5} />

      {/* 2 · a semana */}
      {tela(T.tipo1[0], T.tipo1[1], [
        {t: 2.19, texto: 'SEMANA', tamanho: 130},
        {t: 2.99, texto: 'CERTIFICAÇÕES', cor: 'lima', tamanho: 150},
        {t: 3.83, texto: 'MICROSOFT SQL SERVER', tamanho: 60, espacado: true},
      ])}

      {/* 3–5 · 4 noites, demos, preparação, DP-300/DP-800 */}
      <Chip g={g} de={6.09} ate={9.81} texto="4 noites" complemento="de muito conteúdo técnico" tComplemento={7.97} tamanho={96} />
      <Chip g={g} de={9.81} ate={11.93} texto="Demos práticas" />
      <Chip g={g} de={11.93} ate={T.selos1[0]} texto="+ Preparação" complemento="para as certificações" tComplemento={13.45} />
      <Trecho de={T.selos1[0]} ate={T.selos1[1]}>
        <SelosDP g={g} t300={14.73} t800={16.39} t1={T.selos1[1] - 0.07} />
      </Trecho>

      {/* 6–7 · última aula: concorrência */}
      {tela(T.tipo2[0], T.tipo2[1], [
        {t: 17.77, texto: 'E O QUE TEVE', tamanho: 90},
        {t: 18.45, texto: 'NA NOSSA', tamanho: 90},
        {t: 18.93, texto: 'ÚLTIMA AULA?', cor: 'lima', tamanho: 150},
      ])}
      <Chip g={g} de={20.03} ate={T.lista1[0]} texto="Exploramos" />
      <Lista g={g} itens={LISTA1} de={T.lista1[0]} ate={T.lista1[1]} />
      <Chip g={g} de={27.45} ate={T.tipo3[0]} texto="Cai nas duas provas" tamanho={78} />

      {/* 8–9 · como funcionam os exames */}
      {tela(T.tipo3[0], T.tipo3[1], [
        {t: 28.85, texto: 'DEPOIS', tamanho: 80, espacado: true},
        {t: 30.31, texto: 'COMO FUNCIONAM', tamanho: 110},
        {t: 31.47, texto: 'OS EXAMES', cor: 'lima', tamanho: 170},
        {t: 33.85, texto: 'E O AGENDAMENTO', tamanho: 64, espacado: true},
      ])}
      <Lista g={g} itens={LISTA2} de={T.lista2[0]} ate={T.lista2[1]} />

      {/* 10–11 · organizar os estudos */}
      <Chip g={g} de={42.73} ate={T.lista3[0]} texto="Como organizar" complemento="seus estudos" tComplemento={45.33} />
      <Lista g={g} itens={LISTA3} de={T.lista3[0]} ate={T.lista3[1]} />

      {/* 12–14 · ofertas Black Friday */}
      <Chip g={g} de={53.51} ate={T.bf[0]} texto="E pra encerrar" complemento="a noite" tComplemento={55.41} />
      {tela(T.bf[0], T.bf[1], [
        {t: 56.91, texto: 'OFERTAS ESPECIAIS', tamanho: 90},
        {t: 58.01, texto: 'BLACK', cor: 'lima', tamanho: 220},
        {t: 58.29, texto: 'FRIDAY', cor: 'lima', tamanho: 220},
        {t: 59.47, texto: 'FORMAÇÕES COMPLETAS', tamanho: 60, espacado: true},
      ])}
      <Chip g={g} de={60.39} ate={T.selos2[0]} texto="Para as" complemento="certificações" tComplemento={62.09} />
      <Trecho de={T.selos2[0]} ate={T.selos2[1]}>
        <SelosDP g={g} t300={62.69} t800={64.13} t1={T.selos2[1] - 0.07} />
      </Trecho>

      {/* 15–16 · condições exclusivas até 6/12 */}
      <Chip g={g} de={65.13} ate={T.data[0]} texto="Condições exclusivas" complemento="para quem participou" tComplemento={67.13} tamanho={76} />
      {tela(
        T.data[0],
        T.data[1],
        [
          {t: 68.59, texto: 'DISPONÍVEL', tamanho: 70},
          {t: 69.29, texto: 'SÓ ATÉ DOMINGO', tamanho: 110},
          {t: 71.61, texto: '6', tamanho: 340},
          {t: 72.25, texto: 'DEZEMBRO', tamanho: 110, espacado: true},
        ],
        'lima',
      )}

      {/* 17–18 · gravação */}
      <Chip g={g} de={74.03} ate={75.55} texto="Perdeu a última aula?" tamanho={72} />
      <Chip g={g} de={75.55} ate={77.53} texto="Ou quer ver" complemento="as ofertas?" tComplemento={76.71} />
      <Chip g={g} de={77.81} ate={T.pilula1[0]} texto="A gravação" complemento="está disponível" tComplemento={78.79} />
      <Pilula g={g} de={T.pilula1[0]} ate={T.pilula1[1]} texto="Só até domingo" />

      {/* 19–20 · grupo do WhatsApp */}
      <Chip g={g} de={81.89} ate={83.55} texto="O link está" complemento="na descrição" tComplemento={82.53} />
      <Chip g={g} de={83.55} ate={84.05} texto="Do nosso grupo" tamanho={80} />
      <Chip g={g} de={84.05} ate={84.75} texto="No WhatsApp" />
      <Chip g={g} de={84.95} ate={T.pilula2[0]} texto="Ainda não entrou?" tamanho={80} />
      <Pilula g={g} de={T.pilula2[0]} ate={T.pilula2[1]} texto="Link aqui embaixo" />
      {/* seta para o link ("aqui embaixo"): fica até o fim, abaixo do "APROVEITA!" */}
      <Trecho de={T.seta}>
        <SetaDesenhada t0={T.seta} de={g.seta.de} para={g.seta.para} curva={g.seta.curva} largura={11 * g.k} />
      </Trecho>

      {/* 21 · fecho */}
      <Trecho de={T.cta}>
        <CTA g={g} />
      </Trecho>

      <LegendaKaraoke
        blocos={BLOCOS}
        top={g.legenda.top}
        tamanho={g.legenda.tamanho}
        largura={g.W}
        oculta={[
          [T.lista1[0], T.lista1[1]],
          [T.lista2[0], T.lista2[1]],
          [T.lista3[0], T.lista3[1]],
          [T.data[0], T.data[1]],
          [T.pilula2[0], 999],
          ...g.ocultaLegenda,
        ]}
      />

      <Efeitos lista={EFEITOS} />
    </AbsoluteFill>
  );
};

export const W = VERTICAL.W;
export const H = VERTICAL.H;
export const ENv024: React.FC = () => <Video g={VERTICAL} />;

export const WQ = QUADRADO.W;
export const HQ = QUADRADO.H;
export const ENv024Quadrado: React.FC = () => <Video g={QUADRADO} />;
