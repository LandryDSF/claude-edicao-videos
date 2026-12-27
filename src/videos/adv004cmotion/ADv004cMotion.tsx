import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, interpolate, staticFile, useVideoConfig} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {CameraCard, type LayoutCamera, type Retangulo, layoutCard, layoutCheio, misturarLayouts} from '../../_shared/split-vertical';
import {Efeitos, type RecorteSelo, SeloPNG, Trecho, clamp, larguraSelo, montarBlocos, suave, useMola, useT} from '../../estilos/lima-black';
import {
  BRollClaude, CLAUDE, ChipClaude, FONTE, ItemCheck, LegendaClaude, type LinhaClaude, MONO, PilulaClaude, SetaBaixo, TelaClaude, TextoClaude, VOLUME_CLAUDE,
} from '../../estilos/claude-v01';
import {PALAVRAS} from '../adv004c/palavras';
import {BarraConhecimento, CurvaMonitor, DiagnosticoExecucao, DiasRiscados, Escudo, type Faixa, FolhasCalendario, LinhaDoTempo, PrintClaude, type RecortePrint, TelaImagem} from '../../estilos/claude-motion-v1';

// 009.ADv004cEd07, versão motion (híbrida): a mesma gravação do 004c, com mais animação nos pontos-chave.
// Estilo Claude Motion V1 (primeiro vídeo). Roteiro: projetos/009.ADv004cEd07/plano-v2-hibrido.md. A versão já entregue fica em src/videos/adv004c.
// As animações ficam em src/estilos/claude-motion-v1.tsx.
// Termina com o clipe final padrão do lançamento (Método W), inteiro e sem nada por cima.

export const FPS = 60;
export const MASTER_Q = 5598; // 93,300 s
export const FINAL_Q = 610; // 10,167 s
export const DURACAO = MASTER_Q + FINAL_Q;

const PASTA = '009.ADv004cEd07';
const arq = (nome: string) => staticFile(`${PASTA}/${nome}`);
const MASTER = arq('video/ADv 004c Profissão de DBA vai acabar Ed07.mp4');
const FINAL = arq('telas/ADv Final Ed7 09-16.mp4');
const MCT: RecorteSelo = {src: arq('prints/MCT.png'), lado: 378, x0: 49, y0: 38, x1: 325, y1: 343};

// Conferida em projetos/009.ADv004cEd07/frames/sheet_rosto.jpg (1 quadro por segundo, vídeo inteiro).
const MW = 1080;
const MH = 1920;
const ROSTO: ZonaRosto = {x0: 215, y0: 420, x1: 885, y1: 1100};
const BLOCOS = montarBlocos(PALAVRAS);

// Imagens geradas (roteiro, "Imagens a gerar"). Com null, o trecho usa a tela de tipografia já aprovada.
const IMG: Record<'nuvem' | 'vazia' | 'renovada', string | null> = {nuvem: 'prints/img1-nuvem.png', vazia: 'prints/img2-sala-vazia.png', renovada: 'prints/img3-sala-renovada.png'};

// Print real do Claude (1618×1020): só a conversa; barra de título e menu ficam fora.
const PRINT = arq('prints/claude-diagnostico-v2.png');
const RECORTES: RecortePrint[] = [
  {x: 366, y: 158, w: 599, h: 54, t: 70.3, fundo: '#F3F3F3'},
  {x: 84, y: 456, w: 828, h: 52, t: 70.533, fundo: '#fff', marca: {x0: 380, x1: 896, y: 461, h: 42, t: 70.9}},
  {x: 105, y: 692, w: 846, h: 96, t: 71.4, fundo: '#fff'},
];
const TROCA = 72.713; // o print dá lugar ao SSMS, em "execução"

// Trechos com SSMS (câmera em card): [início, fim]
const SRV = [38.633, 47.683] as const;
const IA = [69.953, 76.783] as const; // print do Claude até TROCA, depois SSMS
const CTA = 85.833;
const LIMPA = 92.113; // "Espero você lá"

const rampa = (t: number, a: number, b: number, z0: number, z1: number) => interpolate(t, [a, b], [z0, z1], {...clamp, easing: suave});
const zoomCamera = (t: number) => {
  if (t < 4.7) return rampa(t, 0, 4.65, 1, 1.05);
  if (t < 6.18) return 1.12; // "dias contados"
  if (t < 8.5) return rampa(t, 6.18, 8.45, 1, 1.04); // "por causa da inteligência artificial"
  if (t < 9.995) return 1.12; // "Será mesmo?"
  if (t < 13.953) return 1; // selo MCT + 25 anos
  if (t < 17.313) return 1.12;
  if (t < 22.173) return 1.04;
  if (t < 28.113) return rampa(t, 24.913, 28.033, 1, 1.09);
  if (t < 36.413) return 1;
  if (t < SRV[0]) return 1.12; // "não será diferente"
  if (t < 51.453) return 1;
  if (t < 55.733) return 1.12; // "capaz de potencializar"
  if (t < 59.433) return rampa(t, 55.733, 59.433, 1, 1.08);
  if (t < 65.593) return 1.06;
  if (t < 76.833) return 1;
  if (t < 79.893) return 1.12; // "com segurança"
  if (t < 83.313) return 1;
  if (t < CTA) return 1.08;
  return rampa(t, CTA, 93.233, 1, 1.05);
};

type Rect = {x: number; y: number; w: number; h: number};
type Split = {painel: {x: number; y: number; w: number}; rect: Rect; card: Retangulo};
type Geo = {
  W: number; H: number; k: number;
  camera: (zoom: number) => LayoutCamera;
  zoom: (z: number) => number;
  faixaY: number;
  legenda: {top: number; tamanho: number};
  tipo: {escala: number; centroY: number};
  selo: {x: number; y: number; h: number};
  srv: Split & {itens: {x: number; x2: number; y: number; dy: number; tam: number}};
  ia: Split & {chipY: number; chipTam: number};
  volume: {w: number; h: number; x: number; y: number};
  maos: {w: number; h: number; x: number; y: number; textoY: number};
  cta: {y: number; tam: [number, number, number]; linha: boolean; seta: {x: number; y0: number; y1: number; largura: number}};
  finalY: number;
  faixa: Faixa;
  escudo: Faixa;
  print: {x: number; y: number; w: number; h: number; card: Retangulo; rotulo: {y: number; tam: number}};
  curva: {x: number; y: number; w: number; h: number};
  imgY: number;
};

// SSMS em corte fixo: área de valores da janela de propriedades (sem o menu lateral, para ficar legível) e query rente à aba (até a grade de resultados).
const RECT_SRV: Rect = {x: 330, y: 440, w: 750, h: 760};
const RECT_IA: Rect = {x: 76, y: 312, w: 960, h: 1005};

const VERTICAL: Geo = {
  W: 1080, H: 1920, k: 1,
  camera: (zoom) => layoutCheio(MW, MH, ROSTO, zoom),
  zoom: (z) => z,
  faixaY: 222,
  legenda: {top: 1190, tamanho: 54},
  tipo: {escala: 1, centroY: 0.44},
  selo: {x: 26, y: 520, h: 186},
  srv: {painel: {x: 40, y: 70, w: 1000}, rect: RECT_SRV, card: {x: 110, y: 1275, w: 860, h: 595, r: 30}, itens: {x: 80, x2: 574, y: 1112, dy: 76, tam: 50}},
  ia: {painel: {x: 40, y: 70, w: 1000}, rect: RECT_IA, card: {x: 110, y: 1275, w: 860, h: 595, r: 30}, chipY: 1138, chipTam: 74},
  volume: {w: 1080, h: 2049, x: 0, y: -60},
  maos: {w: 1080, h: 1920, x: 0, y: 0, textoY: 1090},
  cta: {y: 1180, tam: [66, 170, 46], linha: false, seta: {x: 540, y0: 1560, y1: 1780, largura: 16}},
  finalY: 0,
  faixa: {x: 540, y: 1330, s: 1},
  escudo: {x: 540, y: 1330, s: 1},
  print: {x: 40, y: 300, w: 1000, h: 640, card: {x: 110, y: 1275, w: 860, h: 595, r: 30}, rotulo: {y: 1080, tam: 56}},
  curva: {x: 60, y: 1000, w: 960, h: 260},
  imgY: 330,
};

const JANELA_Y = 262; // janela quadrada do master: rosto em y 158–838
const QUADRADO: Geo = {
  W: 1080, H: 1080, k: 0.72,
  camera: (zoom) => {
    const cx = (ROSTO.x0 + ROSTO.x1) / 2;
    const cy = (ROSTO.y0 + ROSTO.y1) / 2;
    const x = Math.min(0, Math.max(1080 - MW * zoom, cx - cx * zoom));
    const y = Math.min(0, Math.max(1080 - MH * zoom, cy - JANELA_Y - cy * zoom));
    return {card: {x: 0, y: 0, w: 1080, h: 1080, r: 0}, video: {x, y, scale: zoom}};
  },
  zoom: (z) => 1 + (z - 1) * 0.4,
  faixaY: 26,
  legenda: {top: 892, tamanho: 44},
  tipo: {escala: 0.8, centroY: 0.48},
  selo: {x: 26, y: 300, h: 180},
  srv: {painel: {x: 24, y: 90, w: 690}, rect: RECT_SRV, card: {x: 734, y: 90, w: 322, h: 860, r: 26}, itens: {x: 30, x2: 384, y: 825, dy: 74, tam: 37}},
  ia: {painel: {x: 24, y: 80, w: 690}, rect: RECT_IA, card: {x: 734, y: 80, w: 322, h: 722, r: 26}, chipY: 850, chipTam: 80},
  volume: {w: 1080, h: 2049, x: 0, y: -620},
  maos: {w: 1080, h: 1920, x: 0, y: -330, textoY: 740},
  cta: {y: 900, tam: [72, 72, 40], linha: true, seta: {x: 1006, y0: 850, y1: 1010, largura: 13}},
  finalY: -430, // janela do clipe final: todo o texto (y 650–1290) aparece em tamanho original
  faixa: {x: 540, y: 962, s: 0.62},
  escudo: {x: 112, y: 332, s: 0.8}, // no quadrado, ao lado do rosto (mesmo lugar do selo MCT)
  print: {x: 40, y: 24, w: 1000, h: 500, card: {x: 220, y: 640, w: 640, h: 416, r: 26}, rotulo: {y: 545, tam: 54}},
  curva: {x: 60, y: 610, w: 960, h: 170},
  imgY: 170,
};

// ---------- Câmera: cheia ↔ card ----------
const progresso = (t: number, [a, b]: readonly [number, number]) =>
  Math.min(interpolate(t, [a, a + 0.4], [0, 1], {...clamp, easing: suave}), interpolate(t, [b - 0.4, b], [1, 0], {...clamp, easing: suave}));

const cameraLayout = (g: Geo, t: number): LayoutCamera => {
  const cheio = g.camera(g.zoom(zoomCamera(t)));
  for (const [janela, s] of [[SRV, g.srv], [IA, g.ia]] as const) {
    const p = progresso(t, janela);
    if (p > 0) {
      const card = janela === IA
        ? misturarLayouts(layoutCard(g.print.card, ROSTO, MW, MH), layoutCard(s.card, ROSTO, MW, MH), interpolate(t, [TROCA - 0.2, TROCA + 0.2], [0, 1], {...clamp, easing: suave}))
        : layoutCard(s.card, ROSTO, MW, MH);
      return misturarLayouts(cheio, card, p);
    }
  }
  return cheio;
};

const MOLDURA = '0 0 0 3px rgba(217,119,87,.75), 0 24px 70px rgba(0,0,0,.55)';

const PainelSSMS: React.FC<{g: Geo; s: Split; janela: readonly [number, number]; src: string; inicio: number; vel: number; t0?: number}> = ({g, s, janela, src, inicio, vel, t0}) => {
  const t = useT();
  const {fps} = useVideoConfig();
  const esc = s.painel.w / s.rect.w;
  const ent = interpolate(progresso(t, janela), [0.7, 1], [0, 1], clamp) * (t0 ? interpolate(t, [t0 + 0.1, t0 + 0.3], [0, 1], clamp) : 1);
  return (
    <div style={{position: 'absolute', left: s.painel.x, top: s.painel.y, width: s.painel.w, height: s.rect.h * esc, overflow: 'hidden', borderRadius: 20 * g.k, boxShadow: MOLDURA, opacity: ent, transform: `translateY(${(1 - ent) * -30}px)`}}>
      <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `scale(${esc}) translate(${-s.rect.x}px, ${-s.rect.y}px)`}}>
        <OffthreadVideo src={src} muted trimBefore={Math.round(inicio * fps)} playbackRate={vel} style={{width: 1080, height: 1920, maxWidth: 'none'}} />
      </div>
    </div>
  );
};

const ContornoCard: React.FC<{c: Retangulo; janela: readonly [number, number]}> = ({c, janela}) => {
  const t = useT();
  return <div style={{position: 'absolute', left: c.x, top: c.y, width: c.w, height: c.h, borderRadius: c.r, boxShadow: MOLDURA, opacity: interpolate(progresso(t, janela), [0.85, 1], [0, 1], clamp)}} />;
};

// ---------- Peças deste vídeo ----------
const MaisAnos: React.FC<{g: Geo; de: number; ate: number}> = ({g, de, ate}) => {
  const n = Math.round(interpolate(useT(), [de, 11.833], [10, 25], clamp));
  return <Chip g={g} de={de} ate={ate} texto={`+${n} anos`} tamanho={110} complemento="de SQL Server" tC={13.093} tamC={46} />;
};

const Chip: React.FC<{g: Geo; de: number; ate: number; texto: string; complemento?: string; tC?: number; tamC?: number; tamanho?: number; y?: number}> = ({g, de, ate, texto, complemento, tC, tamC, tamanho = 80, y}) => (
  <Trecho de={de} ate={ate}>
    <ChipClaude t0={de} t1={ate - 0.07} x={g.W / 2} y={y ?? g.faixaY} tamanho={tamanho * g.k} complemento={complemento} tComplemento={tC} tamComplemento={tamC ? tamC * g.k : undefined}>
      {texto}
    </ChipClaude>
  </Trecho>
);

// O rótulo acompanha a troca de layout (print em cima → SSMS)
const Ligacao: React.FC<{g: Geo}> = ({g}) => {
  const t = useT();
  const salta = g.W === g.H; // no quadrado a câmera cruza o caminho do rótulo: ele some e reaparece no lugar novo
  const p = salta ? Number(t >= TROCA) : interpolate(t, [TROCA - 0.2, TROCA + 0.2], [0, 1], {...clamp, easing: suave});
  const op = salta ? interpolate(t, [TROCA - 0.26, TROCA - 0.16, TROCA + 0.16, TROCA + 0.26], [1, 0, 0, 1], clamp) : 1;
  return (
    <AbsoluteFill style={{opacity: op}}>
      <DiagnosticoExecucao y={g.print.rotulo.y + (g.ia.chipY - g.print.rotulo.y) * p} tam={g.print.rotulo.tam} tA={70.533} tSeta={71.913} tB={72.813} t1={74.22} />
    </AbsoluteFill>
  );
};

const NomeMCT: React.FC<{g: Geo; t0: number; t1: number}> = ({g, t0, t1}) => {
  const m = useMola(t0 + 0.12, t1);
  if (!m.ativo) return null;
  const w = larguraSelo(MCT, g.selo.h);
  return (
    <div style={{position: 'absolute', left: g.selo.x, width: w, top: g.selo.y + g.selo.h + 12, textAlign: 'center', fontFamily: FONTE, fontWeight: 800, fontSize: 34, lineHeight: 1.05, letterSpacing: '-.02em', color: CLAUDE.creme, opacity: m.op, textShadow: '0 2px 10px rgba(0,0,0,.95), 0 0 4px rgba(0,0,0,.8)'}}>
      Landry
      <br />
      Duailibe
    </div>
  );
};

const Chamada: React.FC<{g: Geo}> = ({g}) => {
  const t = useT();
  const a = useMola(88.733, LIMPA);
  const b = useMola(89.853, LIMPA);
  const c = useMola(90.373, LIMPA);
  const [t1, t2, t3] = g.cta.tam;
  const sombra = '0 4px 20px rgba(0,0,0,.8), 0 2px 4px rgba(0,0,0,.7)';
  if (t < 88.733) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: g.cta.y, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 * g.k, whiteSpace: 'nowrap', fontFamily: FONTE, fontWeight: 900, letterSpacing: '-.04em', lineHeight: 1}}>
      <div style={{display: 'flex', flexDirection: g.cta.linha ? 'row' : 'column', alignItems: 'center', gap: g.cta.linha ? 18 : 2}}>
        <div style={{fontSize: t1, color: CLAUDE.creme, opacity: a.op, transform: `scale(${0.82 + 0.18 * a.s})`, textShadow: sombra}}>GARANTA SUA</div>
        <div style={{fontSize: t2, color: CLAUDE.coral, opacity: b.op, transform: `scale(${0.82 + 0.18 * b.s})`, textShadow: sombra}}>VAGA</div>
      </div>
      <div style={{fontFamily: MONO, fontWeight: 700, letterSpacing: 0, fontSize: t3, color: CLAUDE.creme, background: CLAUDE.tinta, padding: `${t3 * 0.3}px ${t3 * 0.5}px`, borderRadius: 10, opacity: c.op}}>antes da virada de lote</div>
    </div>
  );
};

const Veu: React.FC = () => <AbsoluteFill style={{background: `rgba(20,20,19,${interpolate(useT(), [CTA, CTA + 0.3], [0, 0.32], clamp)})`}} />;

// ---------- Efeitos: poucos e baixos (o whoosh começa em silêncio, 0,2 s antes do corte). Nada sobre o final padrão. ----------
const ef = (som: keyof typeof VOLUME_CLAUDE, ...ts: number[]) => ts.map((t) => ({t, som, volume: VOLUME_CLAUDE[som]}));
const EFEITOS = [
  ...ef('whoosh', 17.113, 21.973, 31.213, 38.433, 47.283, 65.393, 69.753, 83.113),
  ...ef('impacto', 29.433, 59.433),
  ...ef('check', 42.093, 43.293, 44.853, 46.313),
  ...ef('pop', 4.81, 8.57, 11.353, 63.013, CTA, 89.853),
  ...ef('swish', 86.873),
];

const TELAS: {de: number; ate: number; tema: 'escura' | 'clara'; linhas: LinhaClaude[]}[] = [
  {de: 22.173, ate: 24.913, tema: 'escura', linhas: [
    {t: 22.173, texto: '03 / BANCOS DE DADOS', tamanho: 58, mono: true},
    {t: 23.173, texto: 'GERENCIADOS', tamanho: 140},
    {t: 24.093, texto: 'NA NUVEM', tamanho: 200, destaque: true},
  ]},
  {de: 28.113, ate: 30.533, tema: 'escura', linhas: [
    {t: 28.113, texto: 'DBA VAI', tamanho: 170},
    {t: 28.853, texto: 'DEIXAR DE', tamanho: 170},
    {t: 29.433, texto: 'EXISTIR', tamanho: 250, destaque: true},
  ]},
  {de: 31.413, ate: 33.533, tema: 'clara', linhas: [
    {t: 31.413, texto: 'A PROFISSÃO', tamanho: 150},
    {t: 32.213, texto: 'EVOLUIU.', tamanho: 230, destaque: true},
  ]},
  {de: 59.433, ate: 62.753, tema: 'clara', linhas: [
    {t: 59.433, texto: '7ª EDIÇÃO', tamanho: 220, destaque: true},
    {t: 60.893, texto: 'WORKSHOP', tamanho: 160},
    {t: 61.313, texto: 'SQL Server Expert', tamanho: 74, mono: true},
  ]},
  {de: 83.313, ate: 85.053, tema: 'clara', linhas: [
    {t: 83.313, texto: 'APRENDA A', tamanho: 150},
    {t: 84.033, texto: 'USAR.', tamanho: 270, destaque: true},
  ]},
];

const Video: React.FC<{g: Geo}> = ({g}) => {
  const t = useT();
  const v = useVideoConfig();
  return (
    <AbsoluteFill style={{background: CLAUDE.tinta}}>
      <Sequence durationInFrames={MASTER_Q}>
        <AbsoluteFill style={{background: `radial-gradient(circle at 50% 30%, rgba(217,119,87,.2), transparent 65%), ${CLAUDE.tinta}`}} />
        <Trecho de={SRV[0]} ate={SRV[1]}>
          <PainelSSMS g={g} s={g.srv} janela={SRV} src={arq('telas/SSMS Servidor.mp4')} inicio={8} vel={2.5} />
        </Trecho>
        <Trecho de={72.513} ate={IA[1]}>
          <PainelSSMS g={g} s={g.ia} janela={IA} src={arq('telas/SSMS IA.mp4')} inicio={11.8} vel={1.5} t0={TROCA} />
        </Trecho>

        {/* câmera: UMA instância contínua do master, com o áudio original */}
        <CameraCard layout={cameraLayout(g, t)} sombra={false}>
          <OffthreadVideo src={MASTER} style={{width: MW, height: MH, maxWidth: 'none'}} />
        </CameraCard>
        <Trecho de={SRV[0]} ate={SRV[1]}><ContornoCard c={g.srv.card} janela={SRV} /></Trecho>
        <Trecho de={TROCA + 0.2} ate={IA[1]}><ContornoCard c={g.ia.card} janela={IA} /></Trecho>

        {/* abertura (só deste vídeo) */}
        <Chip g={g} de={0.81} ate={3.01} texto="Eu já ouvi" tamanho={100} complemento="algumas pessoas dizendo" tC={1.41} tamC={44} />
        <Chip g={g} de={3.01} ate={4.7} texto="A profissão de DBA" />
        <Chip g={g} de={4.81} ate={6.19} texto="Dias contados" tamanho={100} />
        <Trecho de={4.81} ate={6.19}><DiasRiscados f={g.faixa} t0={4.81} t1={6.12} /></Trecho>
        <Chip g={g} de={7.19} ate={8.5} texto="Inteligência artificial" />
        <Chip g={g} de={8.57} ate={9.98} texto="Será mesmo?" tamanho={112} />

        {/* autoridade (MCT só aqui) */}
        <Trecho de={10.713} ate={13.953}>
          <SeloPNG t0={10.713} t1={13.883} x={g.selo.x} y={g.selo.y} h={g.selo.h} selo={MCT} />
          <NomeMCT g={g} t0={10.713} t1={13.883} />
        </Trecho>
        <MaisAnos g={g} de={11.353} ate={13.953} />
        <Chip g={g} de={15.533} ate={17.293} texto="Várias evoluções" complemento="tecnológicas" tC={16.213} tamC={42} />

        {/* já disseram isso antes */}
        <Trecho de={17.313} ate={20.193}>
          <BRollClaude src={arq('telas/Cena Volume de Dados.mp4')} de={17.313} ate={20.193} veu={0.68} {...g.volume}>
            <TextoClaude t0={17.933} y={g.H * 0.4} tamanho={58 * g.k} mono cor={CLAUDE.coral}>01 / FERRAMENTAS DE</TextoClaude>
            <TextoClaude t0={19.033} y={g.H * 0.4 + 82 * g.k} tamanho={118 * Math.min(1, g.k * 1.25)}>MONITORAMENTO</TextoClaude>
            <CurvaMonitor t0={17.933} t1={19.95} {...g.curva} />
          </BRollClaude>
        </Trecho>
        <Chip g={g} de={21.173} ate={22.173} texto="02 / Automação" />
        <Chip g={g} de={25.333} ate={28.113} texto="A cada mudança" complemento="alguém dizia:" tC={26.793} tamC={46} />

        {/* virada */}
        <Chip g={g} de={35.013} ate={37.273} texto="Com a IA" tamanho={100} />
        <Chip g={g} de={37.273} ate={38.633} texto="Não será diferente" />

        {/* o que continua valendo */}
        <Trecho de={42.093} ate={SRV[1]}>
          {([['PERFORMANCE', 42.093], ['SEGURANÇA', 43.293], ['ARQUITETURA', 44.853], ['RECUPERAÇÃO', 46.313]] as const).map(([texto, t0], i) => {
            const c = g.srv.itens;
            return <ItemCheck key={texto} t0={t0} t1={SRV[1] - 0.4} x={i % 2 ? c.x2 : c.x} y={c.y + Math.floor(i / 2) * c.dy} tamanho={c.tam}>{texto}</ItemCheck>;
          })}
        </Trecho>

        {/* a ferramenta nova */}
        <Chip g={g} de={47.973} ate={50.413} texto="A diferença" />
        <Chip g={g} de={50.413} ate={52.233} texto="Uma ferramenta" />
        <Chip g={g} de={52.233} ate={55.733} texto="Potencializa" tamanho={96} />
        <Trecho de={52.233} ate={55.733}><BarraConhecimento f={g.faixa} t0={52.233} t1={55.66} tTexto={53.573} tCheia={55.05} /></Trecho>
        <Chip g={g} de={57.793} ate={59.413} texto="Nessa evolução" />

        {/* workshop */}
        <Chip g={g} de={63.013} ate={65.593} texto="2 dias" tamanho={96} complemento="janeiro · ao vivo" tC={63.473} tamC={50} />
        <Trecho de={63.013} ate={65.593}><FolhasCalendario f={g.faixa} t1={65.52} folhas={[{t: 63.193, dia: 'SÁB', numero: '23'}, {t: 63.533, dia: 'DOM', numero: '24'}]} /></Trecho>
        <Trecho de={65.593} ate={69.933}>
          <BRollClaude src={arq('telas/Cena Notebook maos.mp4')} de={65.593} ate={69.933} inicio={3} veu={0.22} {...g.maos}>
            <TextoClaude t0={65.853} y={g.maos.textoY} tamanho={190 * Math.min(1, g.k * 1.15)} cor={CLAUDE.coral}>Claude AI</TextoClaude>
            <TextoClaude t0={67.393} y={g.maos.textoY + 210 * g.k} tamanho={52 * g.k * 1.05} mono>no dia a dia do DBA</TextoClaude>
          </BRollClaude>
        </Trecho>
        <Trecho de={IA[0]} ate={TROCA}>
          <PrintClaude src={PRINT} larguraPrint={1618} recortes={RECORTES} x={g.print.x} y={g.print.y} w={g.print.w} h={g.print.h} t1={TROCA} />
        </Trecho>
        <Trecho de={70.533} ate={74.293}><Ligacao g={g} /></Trecho>

        <Chip g={g} de={74.293} ate={IA[1] - 0.3} y={g.ia.chipY} tamanho={g.ia.chipTam} texto="Direto no SQL Server" />
        <Chip g={g} de={78.013} ate={79.893} texto="Com segurança" tamanho={96} />
        <Trecho de={78.253} ate={79.893}><Escudo f={g.escudo} t0={78.253} t1={79.82} /></Trecho>
        <Chip g={g} de={80.573} ate={83.313} texto="Não tenha medo" complemento="da evolução" tC={81.673} tamC={46} />

        {/* chamada */}
        <Trecho de={CTA}>
          <Veu />
          <PilulaClaude t0={CTA} x={g.W / 2} y={g.faixaY} tamanho={74 * g.k}>Clique no link</PilulaClaude>
          <TextoClaude t0={87.953} t1={LIMPA} y={g.faixaY + 146 * g.k} tamanho={44 * g.k} mono>ou no perfil</TextoClaude>
          <Chamada g={g} />
          <SetaBaixo t0={86.873} {...g.cta.seta} />
        </Trecho>

        {IMG.nuvem && <Trecho de={22.173} ate={24.913}><TelaImagem src={arq(IMG.nuvem)} de={22.173} ate={24.913} escala={g.tipo.escala} y={g.imgY} linhas={TELAS[0].linhas.map((l) => ({...l, tamanho: Math.min(l.tamanho ?? 140, 180)}))} /></Trecho>}
        {IMG.vazia && <Trecho de={28.113} ate={30.533}><TelaImagem src={arq(IMG.vazia)} de={28.113} ate={30.533} luz={{t: 29.433, de: 1, ate: 0.3}} escala={g.tipo.escala} y={g.imgY} linhas={TELAS[1].linhas.map((l) => ({...l, tamanho: l.tamanho ?? 140}))} /></Trecho>}
        {IMG.renovada && <Trecho de={31.413} ate={33.533}><TelaImagem src={arq(IMG.renovada)} de={31.413} ate={33.533} luz={{t: 32.0, de: 0.35, ate: 1}} veu={0.86} escala={g.tipo.escala} y={g.imgY} linhas={TELAS[2].linhas.map((l) => ({...l, tamanho: Math.min(l.tamanho ?? 140, 205)}))} /></Trecho>}

        {TELAS.filter((_, i) => ![IMG.nuvem, IMG.vazia, IMG.renovada][i]).map((l) => (
          <Trecho key={l.de} de={l.de} ate={l.ate}>
            <TelaClaude {...l} largura={g.W} altura={g.H} escala={g.tipo.escala} centroY={g.tipo.centroY} />
          </Trecho>
        ))}

        {/* linha do tempo das evoluções: atravessa câmera, B-roll e tela da nuvem */}
        <Trecho de={16.213} ate={24.913}>
          <LinhaDoTempo f={g.faixa} t0={16.213} t1={24.84} itens={[{t: 19.033, texto: 'monitoramento'}, {t: 21.173, texto: 'automação'}, {t: 24.293, texto: 'nuvem'}]} />
        </Trecho>

        <LegendaClaude
          blocos={BLOCOS}
          top={g.legenda.top}
          tamanho={g.legenda.tamanho}
          largura={g.W}
          oculta={[[17.313, 20.193], [SRV[0], SRV[1]], [65.593, 69.933], [IA[0], IA[1]], [86.873, LIMPA], ...TELAS.map((l): [number, number] => [l.de, l.ate])]}
        />
        <Efeitos lista={EFEITOS} />
      </Sequence>

      {/* final padrão: clipe inteiro, sem edição, com o áudio dele */}
      <Sequence from={MASTER_Q} durationInFrames={FINAL_Q} premountFor={v.fps}>
        <OffthreadVideo src={FINAL} style={{position: 'absolute', left: 0, top: g.finalY, width: 1080, height: 1920, maxWidth: 'none'}} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const ADv004cEd07Motion: React.FC = () => <Video g={VERTICAL} />;
export const ADv004cEd07MotionQuadrado: React.FC = () => <Video g={QUADRADO} />;
