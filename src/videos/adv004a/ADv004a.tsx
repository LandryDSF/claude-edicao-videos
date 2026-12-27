import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, interpolate, staticFile, useVideoConfig} from 'remotion';
import type {ZonaRosto} from '../../_shared/enquadramento';
import {CameraCard, type LayoutCamera, type Retangulo, layoutCard, layoutCheio, misturarLayouts} from '../../_shared/split-vertical';
import {Efeitos, type RecorteSelo, SeloPNG, Trecho, clamp, larguraSelo, montarBlocos, suave, useMola, useT} from '../../estilos/lima-black';
import {
  BRollClaude, CLAUDE, ChipClaude, FONTE, ItemCheck, LegendaClaude, type LinhaClaude, MONO, PilulaClaude, SetaBaixo, TelaClaude, TextoClaude, VOLUME_CLAUDE,
} from '../../estilos/claude-v01';
import {PALAVRAS} from './palavras';

// 009.ADv004aEd07 — "A IA vai acabar com a profissão de DBA. Será?": venda de ingressos do Workshop SQL Server Expert, 7ª edição.
// Estilo Claude V01. Plano aprovado: projetos/009.ADv004aEd07/plano.md.
// De 9,2 s em diante é a mesma gravação do 004b (src/videos/adv004b), com +1,20 s em todos os tempos; só a abertura é nova.
// Termina com o clipe final padrão do lançamento (Método W), inteiro e sem nada por cima.

export const FPS = 60;
export const MASTER_Q = 5548; // 92,467 s
export const FINAL_Q = 610; // 10,167 s
export const DURACAO = MASTER_Q + FINAL_Q;

const PASTA = '009.ADv004aEd07';
const arq = (nome: string) => staticFile(`${PASTA}/${nome}`);
const MASTER = arq('video/ADv 004a Profissão de DBA vai acabar Ed07.mp4');
const FINAL = arq('telas/ADv Final Ed7 09-16.mp4');
const MCT: RecorteSelo = {src: arq('prints/MCT.png'), lado: 378, x0: 49, y0: 38, x1: 325, y1: 343};

// Conferida em projetos/009.ADv004aEd07/frames/sheet_rosto.jpg (92 quadros, 1 por segundo).
const MW = 1080;
const MH = 1920;
const ROSTO: ZonaRosto = {x0: 215, y0: 420, x1: 885, y1: 1100};
const BLOCOS = montarBlocos(PALAVRAS);

// Trechos com SSMS (câmera em card): [início, fim]
const SRV = [37.8, 46.85] as const;
const IA = [71.68, 75.95] as const;
const CTA = 85;
const LIMPA = 91.28; // "Espero você lá"

const rampa = (t: number, a: number, b: number, z0: number, z1: number) => interpolate(t, [a, b], [z0, z1], {...clamp, easing: suave});
const zoomCamera = (t: number) => {
  if (t < 4.6) return rampa(t, 0, 4.55, 1, 1.04);
  if (t < 6.18) return 1.12; // "Será?"
  if (t < 9.167) return rampa(t, 6.18, 9.1, 1, 1.04); // "a minha opinião"
  if (t < 13.12) return 1; // selo MCT + 25 anos
  if (t < 16.48) return 1.12;
  if (t < 21.34) return 1.04;
  if (t < 27.28) return rampa(t, 24.08, 27.2, 1, 1.09);
  if (t < 35.58) return 1;
  if (t < SRV[0]) return 1.12; // "não será diferente"
  if (t < 50.62) return 1;
  if (t < 54.9) return 1.12; // "capaz de potencializar"
  if (t < 58.6) return rampa(t, 54.9, 58.6, 1, 1.08);
  if (t < 64.76) return 1.06;
  if (t < 76) return 1;
  if (t < 79.06) return 1.12; // "com segurança"
  if (t < 82.48) return 1;
  if (t < CTA) return 1.08;
  return rampa(t, CTA, 92.4, 1, 1.05);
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
  legenda: {top: 930, tamanho: 44},
  tipo: {escala: 0.8, centroY: 0.48},
  selo: {x: 26, y: 300, h: 180},
  srv: {painel: {x: 24, y: 90, w: 690}, rect: RECT_SRV, card: {x: 734, y: 90, w: 322, h: 860, r: 26}, itens: {x: 30, x2: 384, y: 825, dy: 74, tam: 37}},
  ia: {painel: {x: 24, y: 80, w: 690}, rect: RECT_IA, card: {x: 734, y: 80, w: 322, h: 722, r: 26}, chipY: 850, chipTam: 80},
  volume: {w: 1080, h: 2049, x: 0, y: -620},
  maos: {w: 1080, h: 1920, x: 0, y: -330, textoY: 740},
  cta: {y: 900, tam: [72, 72, 40], linha: true, seta: {x: 1006, y0: 850, y1: 1010, largura: 13}},
  finalY: -430, // janela do clipe final: todo o texto (y 650–1290) aparece em tamanho original
};

// ---------- Câmera: cheia ↔ card ----------
const progresso = (t: number, [a, b]: readonly [number, number]) =>
  Math.min(interpolate(t, [a, a + 0.4], [0, 1], {...clamp, easing: suave}), interpolate(t, [b - 0.4, b], [1, 0], {...clamp, easing: suave}));

const cameraLayout = (g: Geo, t: number): LayoutCamera => {
  const cheio = g.camera(g.zoom(zoomCamera(t)));
  for (const [janela, s] of [[SRV, g.srv], [IA, g.ia]] as const) {
    const p = progresso(t, janela);
    if (p > 0) return misturarLayouts(cheio, layoutCard(s.card, ROSTO, MW, MH), p);
  }
  return cheio;
};

const MOLDURA = '0 0 0 3px rgba(217,119,87,.75), 0 24px 70px rgba(0,0,0,.55)';

const PainelSSMS: React.FC<{g: Geo; s: Split; janela: readonly [number, number]; src: string; inicio: number; vel: number}> = ({g, s, janela, src, inicio, vel}) => {
  const t = useT();
  const {fps} = useVideoConfig();
  const esc = s.painel.w / s.rect.w;
  const ent = interpolate(progresso(t, janela), [0.7, 1], [0, 1], clamp);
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
const Chip: React.FC<{g: Geo; de: number; ate: number; texto: string; complemento?: string; tC?: number; tamC?: number; tamanho?: number; y?: number}> = ({g, de, ate, texto, complemento, tC, tamC, tamanho = 80, y}) => (
  <Trecho de={de} ate={ate}>
    <ChipClaude t0={de} t1={ate - 0.07} x={g.W / 2} y={y ?? g.faixaY} tamanho={tamanho * g.k} complemento={complemento} tComplemento={tC} tamComplemento={tamC ? tamC * g.k : undefined}>
      {texto}
    </ChipClaude>
  </Trecho>
);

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
  const a = useMola(87.9, LIMPA);
  const b = useMola(89.02, LIMPA);
  const c = useMola(89.54, LIMPA);
  const [t1, t2, t3] = g.cta.tam;
  const sombra = '0 4px 20px rgba(0,0,0,.8), 0 2px 4px rgba(0,0,0,.7)';
  if (t < 87.9) return null;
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
  ...ef('whoosh', 16.28, 21.14, 30.38, 37.6, 46.45, 64.56, 71.48, 82.28),
  ...ef('impacto', 28.6, 58.6),
  ...ef('check', 41.26, 42.46, 44.02, 45.48),
  ...ef('pop', 0.08, 4.9, 10.52, 62.18, CTA, 89.02),
  ...ef('swish', 86.04),
];

const TELAS: {de: number; ate: number; tema: 'escura' | 'clara'; linhas: LinhaClaude[]}[] = [
  {de: 21.34, ate: 24.08, tema: 'escura', linhas: [
    {t: 21.34, texto: '03 / BANCOS DE DADOS', tamanho: 58, mono: true},
    {t: 22.34, texto: 'GERENCIADOS', tamanho: 140},
    {t: 23.26, texto: 'NA NUVEM', tamanho: 200, destaque: true},
  ]},
  {de: 27.28, ate: 29.7, tema: 'escura', linhas: [
    {t: 27.28, texto: 'DBA VAI', tamanho: 170},
    {t: 28.02, texto: 'DEIXAR DE', tamanho: 170},
    {t: 28.6, texto: 'EXISTIR', tamanho: 250, destaque: true},
  ]},
  {de: 30.58, ate: 32.7, tema: 'clara', linhas: [
    {t: 30.58, texto: 'A PROFISSÃO', tamanho: 150},
    {t: 31.38, texto: 'EVOLUIU.', tamanho: 230, destaque: true},
  ]},
  {de: 58.6, ate: 61.92, tema: 'clara', linhas: [
    {t: 58.6, texto: '7ª EDIÇÃO', tamanho: 220, destaque: true},
    {t: 60.06, texto: 'WORKSHOP', tamanho: 160},
    {t: 60.48, texto: 'SQL Server Expert', tamanho: 74, mono: true},
  ]},
  {de: 82.48, ate: 84.22, tema: 'clara', linhas: [
    {t: 82.48, texto: 'APRENDA A', tamanho: 150},
    {t: 83.2, texto: 'USAR.', tamanho: 270, destaque: true},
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
        <Trecho de={IA[0]} ate={IA[1]}>
          <PainelSSMS g={g} s={g.ia} janela={IA} src={arq('telas/SSMS IA.mp4')} inicio={11.8} vel={1.5} />
        </Trecho>

        {/* câmera: UMA instância contínua do master, com o áudio original */}
        <CameraCard layout={cameraLayout(g, t)} sombra={false}>
          <OffthreadVideo src={MASTER} style={{width: MW, height: MH, maxWidth: 'none'}} />
        </CameraCard>
        <Trecho de={SRV[0]} ate={SRV[1]}><ContornoCard c={g.srv.card} janela={SRV} /></Trecho>
        <Trecho de={IA[0]} ate={IA[1]}><ContornoCard c={g.ia.card} janela={IA} /></Trecho>

        {/* abertura (só deste vídeo) */}
        <Chip g={g} de={0.08} ate={1.06} texto="Atenção" tamanho={110} />
        <Chip g={g} de={1.06} ate={2.08} texto="Inteligência artificial" />
        <Chip g={g} de={2.08} ate={4.6} texto="Vai acabar" tamanho={92} complemento="com a profissão de DBA" tC={3.26} tamC={42} />
        <Chip g={g} de={4.9} ate={6.18} texto="Será?" tamanho={124} />
        <Chip g={g} de={7.48} ate={9.16} texto="Minha opinião" tamanho={96} />

        {/* autoridade (MCT só aqui) */}
        <Trecho de={9.88} ate={13.12}>
          <SeloPNG t0={9.88} t1={13.05} x={g.selo.x} y={g.selo.y} h={g.selo.h} selo={MCT} />
          <NomeMCT g={g} t0={9.88} t1={13.05} />
        </Trecho>
        <Chip g={g} de={10.52} ate={13.12} texto="+25 anos" tamanho={110} complemento="de SQL Server" tC={12.26} tamC={46} />
        <Chip g={g} de={14.7} ate={16.46} texto="Várias evoluções" complemento="tecnológicas" tC={15.38} tamC={42} />

        {/* já disseram isso antes */}
        <Trecho de={16.48} ate={19.36}>
          <BRollClaude src={arq('telas/Cena Volume de Dados.mp4')} de={16.48} ate={19.36} veu={0.68} {...g.volume}>
            <TextoClaude t0={17.1} y={g.H * 0.4} tamanho={58 * g.k} mono cor={CLAUDE.coral}>01 / FERRAMENTAS DE</TextoClaude>
            <TextoClaude t0={18.2} y={g.H * 0.4 + 82 * g.k} tamanho={118 * Math.min(1, g.k * 1.25)}>MONITORAMENTO</TextoClaude>
          </BRollClaude>
        </Trecho>
        <Chip g={g} de={20.34} ate={21.34} texto="02 / Automação" />
        <Chip g={g} de={24.5} ate={27.28} texto="A cada mudança" complemento="alguém dizia:" tC={25.96} tamC={46} />

        {/* virada */}
        <Chip g={g} de={34.18} ate={36.44} texto="Com a IA" tamanho={100} />
        <Chip g={g} de={36.44} ate={37.8} texto="Não será diferente" />

        {/* o que continua valendo */}
        <Trecho de={41.26} ate={SRV[1]}>
          {([['PERFORMANCE', 41.26], ['SEGURANÇA', 42.46], ['ARQUITETURA', 44.02], ['RECUPERAÇÃO', 45.48]] as const).map(([texto, t0], i) => {
            const c = g.srv.itens;
            return <ItemCheck key={texto} t0={t0} t1={SRV[1] - 0.4} x={i % 2 ? c.x2 : c.x} y={c.y + Math.floor(i / 2) * c.dy} tamanho={c.tam}>{texto}</ItemCheck>;
          })}
        </Trecho>

        {/* a ferramenta nova */}
        <Chip g={g} de={47.14} ate={49.58} texto="A diferença" />
        <Chip g={g} de={49.58} ate={51.4} texto="Uma ferramenta" />
        <Chip g={g} de={51.4} ate={54.3} texto="Potencializa" tamanho={96} complemento="o seu conhecimento" tC={53.38} tamC={44} />
        <Chip g={g} de={56.96} ate={58.58} texto="Nessa evolução" />

        {/* workshop */}
        <Chip g={g} de={62.18} ate={64.76} texto="2 dias" tamanho={96} complemento="23 e 24 de janeiro · ao vivo" tC={62.64} tamC={50} />
        <Trecho de={64.76} ate={69.1}>
          <BRollClaude src={arq('telas/Cena Notebook maos.mp4')} de={64.76} ate={69.1} inicio={3} veu={0.22} {...g.maos}>
            <TextoClaude t0={65.02} y={g.maos.textoY} tamanho={190 * Math.min(1, g.k * 1.15)} cor={CLAUDE.coral}>Claude AI</TextoClaude>
            <TextoClaude t0={66.56} y={g.maos.textoY + 210 * g.k} tamanho={52 * g.k * 1.05} mono>no dia a dia do DBA</TextoClaude>
          </BRollClaude>
        </Trecho>
        <Chip g={g} de={69.7} ate={IA[0]} texto="Do diagnóstico" complemento="de problemas" tC={70.66} tamC={44} />
        <Chip g={g} de={71.98} ate={73.46} y={g.ia.chipY} tamanho={g.ia.chipTam} texto="À execução" />
        <Chip g={g} de={73.46} ate={IA[1] - 0.3} y={g.ia.chipY} tamanho={g.ia.chipTam} texto="Direto no SQL Server" />
        <Chip g={g} de={77.18} ate={79.06} texto="Com segurança" tamanho={96} />
        <Chip g={g} de={79.74} ate={82.48} texto="Não tenha medo" complemento="da evolução" tC={80.84} tamC={46} />

        {/* chamada */}
        <Trecho de={CTA}>
          <Veu />
          <PilulaClaude t0={CTA} x={g.W / 2} y={g.faixaY} tamanho={74 * g.k}>Clique no link</PilulaClaude>
          <TextoClaude t0={87.12} t1={LIMPA} y={g.faixaY + 146 * g.k} tamanho={44 * g.k} mono>ou no perfil</TextoClaude>
          <Chamada g={g} />
          <SetaBaixo t0={86.04} {...g.cta.seta} />
        </Trecho>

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
          oculta={[[16.48, 19.36], [SRV[0], SRV[1]], [64.76, 69.1], [IA[0], IA[1]], [86.04, LIMPA], ...TELAS.map((l): [number, number] => [l.de, l.ate])]}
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

export const ADv004aEd07: React.FC = () => <Video g={VERTICAL} />;
export const ADv004aEd07Quadrado: React.FC = () => <Video g={QUADRADO} />;
