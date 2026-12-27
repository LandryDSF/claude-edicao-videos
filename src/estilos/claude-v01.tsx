import React from 'react';
import {AbsoluteFill, OffthreadVideo, interpolate, spring, useVideoConfig} from 'remotion';
import {loadFont as carregarInter} from '@remotion/google-fonts/Inter';
import {loadFont as carregarMono} from '@remotion/google-fonts/JetBrainsMono';
import {type BlocoLegenda, type Som, clamp, suave, useMola, useQuadro, useT} from './lima-black';

// Peças do estilo Claude V01 (ficha: estilos/claude-v01.md).
// Estrutura do Lima Black com a identidade da página do workshop: grafite quente, creme e coral do Claude.
// Todas as peças recebem tempos em segundos do master (vindos do palavras.json).

export const {fontFamily: FONTE} = carregarInter('normal', {weights: ['600', '800', '900'], subsets: ['latin', 'latin-ext']});
export const {fontFamily: MONO} = carregarMono('normal', {weights: ['600', '700'], subsets: ['latin', 'latin-ext']});

export const CLAUDE = {
  tinta: '#141413',
  creme: '#FAF9F5',
  coral: '#D97757',
  coralClaro: '#E59472',
  terracota: '#B4532E', // coral para texto sobre creme e para a pílula com letra creme
  apagado: 'rgba(250,249,245,.42)',
};
const SOMBRA = '0 12px 28px rgba(0,0,0,.42)';

// Volumes do estilo: cada efeito fica ao menos 18 dB abaixo da voz (medido no 009); nos vídeos 008, altos demais, eram 1 a 9 dB.
export const VOLUME_CLAUDE: Record<Exclude<Som, 'riser'>, number> = {whoosh: 0.03, impacto: 0.017, pop: 0.024, check: 0.027, swish: 0.034};

// Largura aproximada de um texto em caixa alta (Inter 900 / JetBrains Mono).
const larguraTexto = (texto: string, tam: number, mono = false) => texto.length * tam * (mono ? 0.62 : 0.7);
const caber = (texto: string, tam: number, max: number, mono = false) => Math.min(tam, (tam * max) / larguraTexto(texto, tam, mono));

// ---------- Chip ----------
export const ChipClaude: React.FC<{
  t0: number; t1?: number; x: number; y: number; tamanho?: number; max?: number;
  complemento?: string; tComplemento?: number; tamComplemento?: number; rot?: number; children: string;
}> = ({t0, t1, x, y, tamanho = 80, max = 940, complemento, tComplemento, tamComplemento, rot = -2, children}) => {
  const m = useMola(t0, t1);
  const c = useMola(tComplemento ?? t0 + 0.1, t1);
  if (!m.ativo) return null;
  const tam = caber(children, tamanho, max);
  const tc = complemento ? caber(complemento, tamComplemento ?? tamanho * 0.42, max, true) : 0;
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, transform: `translateX(-50%) rotate(${rot}deg) scale(${0.7 + 0.3 * m.s})`, transformOrigin: 'center top',
        opacity: m.op, display: 'flex', flexDirection: 'column', alignItems: 'center',
      }}
    >
      <div
        style={{
          background: CLAUDE.coral, color: CLAUDE.tinta, fontFamily: FONTE, fontWeight: 900, fontSize: tam, lineHeight: 1, letterSpacing: '-.035em',
          padding: `${tam * 0.2}px ${tam * 0.32}px`, borderRadius: 14, whiteSpace: 'nowrap', boxShadow: SOMBRA, textTransform: 'uppercase',
        }}
      >
        {children}
      </div>
      {complemento && c.ativo && (
        <div
          style={{
            marginTop: -tc * 0.18, background: CLAUDE.tinta, color: CLAUDE.creme, fontFamily: MONO, fontWeight: 700, fontSize: tc, lineHeight: 1,
            padding: `${tc * 0.34}px ${tc * 0.5}px`, borderRadius: 10, whiteSpace: 'nowrap', boxShadow: SOMBRA, opacity: c.op, transform: `scale(${0.7 + 0.3 * c.s})`,
          }}
        >
          {complemento}
        </div>
      )}
    </div>
  );
};

// ---------- Tela tipográfica ----------
export type LinhaClaude = {t: number; texto: string; destaque?: boolean; tamanho?: number; mono?: boolean};

// Entra com uma cortina curta (0,2 s) subindo, com fio coral na borda. 'clara' = virada e solução; 'escura' = tensão.
export const TelaClaude: React.FC<{de: number; ate: number; linhas: LinhaClaude[]; largura: number; altura: number; tema?: 'escura' | 'clara'; escala?: number; centroY?: number}> = ({
  de, ate, linhas, largura, altura, tema = 'escura', escala = 1, centroY = 0.44,
}) => {
  const t = useT();
  const frame = useQuadro();
  const {fps} = useVideoConfig();
  if (t < de || t >= ate) return null;
  const clara = tema === 'clara';
  const p = interpolate(t, [de, de + 0.2], [0, 1], {...clamp, easing: suave});
  const passo = 60 * escala;
  const grade = `linear-gradient(rgba(20,20,19,.055) 1px, transparent 1px) 0 0/${passo}px ${passo}px, linear-gradient(90deg, rgba(20,20,19,.055) 1px, transparent 1px) 0 0/${passo}px ${passo}px`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{clipPath: `inset(${(1 - p) * 100}% 0 0 0)`, backgroundColor: clara ? CLAUDE.creme : CLAUDE.tinta}}>
        <AbsoluteFill style={{background: clara ? grade : `radial-gradient(circle at 50% ${centroY * 100}%, rgba(217,119,87,.2), transparent 58%)`}} />
        <div
          style={{
            position: 'absolute', left: 0, right: 0, top: altura * centroY, transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column',
            alignItems: 'center', gap: 18 * escala,
          }}
        >
          {linhas.map((l) => {
            // as linhas ainda não ditas guardam o lugar (invisíveis), para o bloco não pular
            const visivel = t >= l.t;
            const s = spring({frame: frame - l.t * fps, fps, config: {damping: 16, stiffness: 210}});
            const tam = caber(l.texto, (l.tamanho ?? 140) * escala, largura - 130, l.mono);
            return (
              <div
                key={l.texto + l.t}
                style={{
                  fontFamily: l.mono ? MONO : FONTE, fontWeight: l.mono ? 700 : 900, fontSize: tam, lineHeight: 1.06, whiteSpace: 'nowrap',
                  letterSpacing: l.mono ? 0 : '-.04em', opacity: visivel ? Math.min(1, s * 1.6) : 0, transform: `scale(${0.82 + 0.18 * s})`,
                  color: l.destaque ? (clara ? CLAUDE.terracota : CLAUDE.coral) : clara ? CLAUDE.tinta : CLAUDE.creme,
                }}
              >
                {l.texto}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      {p < 1 && <div style={{position: 'absolute', left: 0, right: 0, top: (1 - p) * altura - 5, height: 10, background: CLAUDE.coral}} />}
    </AbsoluteFill>
  );
};

// ---------- B-roll com véu grafite quente ----------
export const BRollClaude: React.FC<{src: string; de: number; ate: number; inicio?: number; w: number; h: number; x?: number; y?: number; veu?: number; children?: React.ReactNode}> = ({
  src, de, ate, inicio = 0, w, h, x = 0, y = 0, veu = 0.4, children,
}) => {
  const t = useT();
  const {fps} = useVideoConfig();
  const z = interpolate(t, [de, ate], [1.02, 1.09], clamp);
  return (
    <AbsoluteFill style={{background: CLAUDE.tinta, overflow: 'hidden'}}>
      <OffthreadVideo src={src} muted trimBefore={Math.round(inicio * fps)} style={{position: 'absolute', left: x, top: y, width: w, height: h, maxWidth: 'none', transform: `scale(${z})`}} />
      <AbsoluteFill style={{background: 'rgba(217,119,87,.16)', mixBlendMode: 'color'}} />
      <AbsoluteFill style={{background: `rgba(20,20,19,${veu})`}} />
      {children}
    </AbsoluteFill>
  );
};

// ---------- Texto solto (sobre B-roll ou câmera) ----------
export const TextoClaude: React.FC<{t0: number; t1?: number; y: number; tamanho: number; mono?: boolean; cor?: string; children: string}> = ({t0, t1, y, tamanho, mono, cor = CLAUDE.creme, children}) => {
  const m = useMola(t0, t1);
  if (!m.ativo) return null;
  return (
    <div
      style={{
        position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: mono ? MONO : FONTE, fontWeight: mono ? 700 : 900,
        fontSize: tamanho, lineHeight: 1.05, letterSpacing: mono ? 0 : '-.04em', color: cor, opacity: m.op, transform: `scale(${0.82 + 0.18 * m.s})`,
        textShadow: '0 4px 20px rgba(0,0,0,.75), 0 2px 4px rgba(0,0,0,.6)',
      }}
    >
      {children}
    </div>
  );
};

// ---------- Item com check ----------
export const ItemCheck: React.FC<{t0: number; t1?: number; x: number; y: number; tamanho: number; children: string}> = ({t0, t1, x, y, tamanho, children}) => {
  const t = useT();
  const m = useMola(t0, t1);
  if (!m.ativo) return null;
  const marcado = interpolate(t, [t0 + 4 / 60, t0 + 0.3], [0, 1], {...clamp, easing: suave});
  const lado = tamanho * 0.95;
  return (
    <div style={{position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: tamanho * 0.32, opacity: m.op, transform: `translateX(${(1 - m.s) * -30}px)`}}>
      <div style={{width: lado, height: lado, borderRadius: lado * 0.24, background: CLAUDE.coral, flex: 'none'}}>
        <svg viewBox="0 0 24 24" style={{display: 'block', padding: lado * 0.12, boxSizing: 'border-box', width: lado, height: lado}}>
          <path d="M4 12.5 L9.5 18 L20 6.5" fill="none" stroke={CLAUDE.tinta} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - marcado} />
        </svg>
      </div>
      <div style={{fontFamily: FONTE, fontWeight: 900, fontSize: tamanho, lineHeight: 1, letterSpacing: '-.03em', color: CLAUDE.creme, whiteSpace: 'nowrap'}}>{children}</div>
    </div>
  );
};

// ---------- Pílula de CTA (uso único) ----------
export const PilulaClaude: React.FC<{t0: number; t1?: number; x: number; y: number; tamanho: number; children: string}> = ({t0, t1, x, y, tamanho, children}) => {
  const t = useT();
  const m = useMola(t0, t1);
  if (!m.ativo) return null;
  const pulso = 1 + 0.018 * Math.sin((t - t0) * Math.PI * 1.6);
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${(0.7 + 0.3 * m.s) * pulso})`, opacity: m.op, background: CLAUDE.terracota,
        border: `${Math.max(3, tamanho * 0.06)}px solid ${CLAUDE.coralClaro}`, color: CLAUDE.creme, fontFamily: FONTE, fontWeight: 900, fontSize: tamanho, lineHeight: 1,
        letterSpacing: '-.03em', padding: `${tamanho * 0.34}px ${tamanho * 0.62}px`, borderRadius: 999, whiteSpace: 'nowrap', textTransform: 'uppercase',
        boxShadow: '0 0 34px rgba(217,119,87,.45), 0 12px 28px rgba(0,0,0,.45)',
      }}
    >
      {children}
    </div>
  );
};

// ---------- Seta para baixo ----------
export const SetaBaixo: React.FC<{t0: number; x: number; y0: number; y1: number; largura: number}> = ({t0, x, y0, y1, largura}) => {
  const t = useT();
  const p = interpolate(t, [t0, t0 + 0.45], [0, 1], {...clamp, easing: suave});
  if (p <= 0) return null;
  const balanco = p >= 1 ? 10 * Math.sin((t - t0 - 0.45) * Math.PI * 2) : 0;
  const asa = largura * 3.4;
  const yp = y0 + (y1 - y0) * p;
  return (
    <svg style={{position: 'absolute', inset: 0, overflow: 'visible', filter: 'drop-shadow(0 4px 10px rgba(0,0,0,.6))'}} width="100%" height="100%">
      <g transform={`translate(0 ${balanco})`} fill="none" stroke={CLAUDE.coral} strokeWidth={largura} strokeLinecap="round" strokeLinejoin="round">
        <path d={`M${x},${y0} L${x},${yp}`} />
        <polyline points={`${x - asa},${yp - asa} ${x},${yp} ${x + asa},${yp - asa}`} opacity={Math.min(1, p * 3)} />
      </g>
    </svg>
  );
};

// ---------- Legenda ----------
const PROPRIOS = /^(Claude|SQL|DBA|AI|Server|Expert)$/i;
const minuscula = (w: string, proprios: RegExp) => {
  const limpa = w.replace(/[.,!]$/, '');
  return proprios.test(limpa.replace('?', '')) ? limpa : limpa.toLowerCase();
};
export const LegendaClaude: React.FC<{blocos: BlocoLegenda[]; top: number; tamanho: number; largura: number; oculta?: [number, number][]; proprios?: RegExp}> = ({blocos, top, tamanho, largura, oculta = [], proprios = PROPRIOS}) => {
  const t = useT();
  if (oculta.some(([a, b]) => t >= a && t < b)) return null;
  const bloco = blocos.find((b) => t >= b.s && t < b.e);
  if (!bloco) return null;
  return (
    <div style={{position: 'absolute', left: 60, width: largura - 120, top, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `4px ${tamanho * 0.28}px`, fontFamily: FONTE, fontWeight: 800, fontSize: tamanho, lineHeight: 1.2, letterSpacing: '-.02em'}}>
      {bloco.palavras.map((w) => (
        <span key={w.s} style={{color: t >= w.s ? CLAUDE.creme : CLAUDE.apagado, textShadow: '0 3px 12px rgba(0,0,0,.9), 0 1px 3px rgba(0,0,0,.9)', whiteSpace: 'nowrap'}}>
          {minuscula(w.w, proprios)}
        </span>
      ))}
    </div>
  );
};
