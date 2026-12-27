import React from 'react';
import {AbsoluteFill, Img, interpolate, useVideoConfig} from 'remotion';
import {clamp, suave, useMola, useT} from './lima-black';
import {CLAUDE, FONTE, MONO, TextoClaude} from './claude-v01';

// Claude Motion V1: animações do estilo (ficha em estilos/claude-motion-v1.md). Tempos em segundos do master.
// Cores, chips, legenda e volumes vêm do claude-v01.tsx. Uso completo: src/videos/adv004cmotion/ADv004cMotion.tsx.

// ---------- Faixa de apoio: espaço fixo abaixo do queixo, onde entram as animações sobre a câmera ----------
export const FAIXA_W = 960;
export const FAIXA_H = 150;
export type Faixa = {x: number; y: number; s: number}; // x = centro, y = topo, s = escala

export const NaFaixa: React.FC<{f: Faixa; t0: number; t1: number; fundo?: boolean; children: React.ReactNode}> = ({f, t0, t1, fundo = true, children}) => {
  const m = useMola(t0, t1);
  if (!m.ativo) return null;
  return (
    <div style={{position: 'absolute', left: f.x - FAIXA_W / 2, top: f.y, width: FAIXA_W, height: FAIXA_H, transformOrigin: 'center top', transform: `scale(${f.s}) translateY(${(1 - m.s) * 26}px)`, opacity: m.op}}>
      {fundo && <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: 'rgba(20,20,19,.86)', boxShadow: '0 0 0 2px rgba(217,119,87,.4), 0 16px 40px rgba(0,0,0,.45)'}} />}
      {children}
    </div>
  );
};

// "os dias contados": sete dias riscados um a um
export const DiasRiscados: React.FC<{f: Faixa; t0: number; t1: number; passo?: number}> = ({f, t0, t1, passo = 0.15}) => {
  const t = useT();
  return (
    <NaFaixa f={f} t0={t0} t1={t1}>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16}}>
        {['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((d, i) => {
          const a = t0 + 0.12 + i * passo;
          const p = (atraso: number) => interpolate(t, [a + atraso, a + atraso + 0.1], [0, 1], clamp);
          return (
            <div key={i} style={{position: 'relative', width: 110, height: 110, borderRadius: 16, background: CLAUDE.creme, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTE, fontWeight: 900, fontSize: 60, color: CLAUDE.tinta}}>
              <span style={{opacity: 1 - 0.6 * p(0)}}>{d}</span>
              <svg viewBox="0 0 110 110" style={{position: 'absolute', inset: 0}} fill="none" stroke={CLAUDE.terracota} strokeWidth={12} strokeLinecap="round">
                {p(0) > 0 && <path d={`M22,22 L${22 + 66 * p(0)},${22 + 66 * p(0)}`} />}
                {p(0.07) > 0 && <path d={`M88,22 L${88 - 66 * p(0.07)},${22 + 66 * p(0.07)}`} />}
              </svg>
            </div>
          );
        })}
      </div>
    </NaFaixa>
  );
};

// Linha do tempo das evoluções: cada ponto acende quando o item é dito
export const LinhaDoTempo: React.FC<{f: Faixa; t0: number; t1: number; itens: {t: number; texto: string}[]}> = ({f, t0, t1, itens}) => {
  const t = useT();
  const x = (i: number) => 170 + i * (620 / Math.max(1, itens.length - 1)); // pensada para 3 itens
  const y = 50;
  const alvo = [x(0) - 90, ...itens.map((_, i) => x(i))];
  let fim = interpolate(t, [t0, t0 + 0.5], [alvo[0], alvo[0] + 1], clamp);
  itens.forEach((it, i) => {
    fim += interpolate(t, [it.t - 0.25, it.t + 0.1], [0, alvo[i + 1] - alvo[i]], {...clamp, easing: suave});
  });
  const base = interpolate(t, [t0, t0 + 0.5], [0, FAIXA_W - 160], {...clamp, easing: suave});
  return (
    <NaFaixa f={f} t0={t0} t1={t1}>
      <svg viewBox={`0 0 ${FAIXA_W} ${FAIXA_H}`} style={{position: 'absolute', inset: 0}}>
        <path d={`M80,${y} H${80 + base}`} stroke="rgba(250,249,245,.28)" strokeWidth={8} strokeLinecap="round" />
        <path d={`M80,${y} H${Math.max(80, fim)}`} stroke={CLAUDE.coral} strokeWidth={8} strokeLinecap="round" />
        {itens.map((it, i) => {
          const aceso = interpolate(t, [it.t, it.t + 0.15], [0, 1], clamp);
          const onda = interpolate(t, [it.t, it.t + 0.6], [0, 1], clamp);
          return (
            <g key={it.texto} opacity={interpolate(t, [t0 + 0.12 + i * 0.12, t0 + 0.3 + i * 0.12], [0, 1], clamp)}>
              {aceso > 0 && onda < 1 && <circle cx={x(i)} cy={y} r={20 + 26 * onda} fill="none" stroke={CLAUDE.coral} strokeWidth={4} opacity={1 - onda} />}
              <circle cx={x(i)} cy={y} r={18 + 5 * aceso} fill={aceso > 0.5 ? CLAUDE.coral : CLAUDE.tinta} stroke={aceso > 0.5 ? CLAUDE.creme : 'rgba(250,249,245,.55)'} strokeWidth={5} />
            </g>
          );
        })}
      </svg>
      {itens.map((it, i) => (
        <div key={it.texto} style={{position: 'absolute', left: x(i) - 170, width: 340, top: 90, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 40, lineHeight: 1, color: CLAUDE.creme, opacity: interpolate(t, [it.t, it.t + 0.15], [0, 1], clamp)}}>{it.texto}</div>
      ))}
    </NaFaixa>
  );
};

// "potencializar todo esse conhecimento": barra que cresce, sem número
export const BarraConhecimento: React.FC<{f: Faixa; t0: number; t1: number; tTexto: number; tCheia: number; texto?: string}> = ({f, t0, t1, tTexto, tCheia, texto = 'o seu conhecimento'}) => {
  const t = useT();
  const p = interpolate(t, [t0 + 0.1, tCheia], [0.3, 1], {...clamp, easing: suave});
  const brilho = interpolate(t, [tCheia, tCheia + 0.15, tCheia + 0.6], [0, 1, 0.35], clamp);
  return (
    <NaFaixa f={f} t0={t0} t1={t1}>
      <div style={{position: 'absolute', left: 40, top: 24, fontFamily: MONO, fontWeight: 700, fontSize: 40, lineHeight: 1, color: CLAUDE.creme, opacity: interpolate(t, [tTexto, tTexto + 0.15], [0, 1], clamp)}}>{texto}</div>
      <div style={{position: 'absolute', left: 40, right: 40, bottom: 24, height: 44, borderRadius: 22, background: 'rgba(250,249,245,.18)'}}>
        <div style={{width: `${p * 100}%`, height: '100%', borderRadius: 22, background: `linear-gradient(90deg, ${CLAUDE.terracota}, ${CLAUDE.coral} 60%, ${CLAUDE.coralClaro})`, boxShadow: `0 0 ${40 * brilho}px rgba(229,148,114,.9)`}} />
      </div>
    </NaFaixa>
  );
};

// "dois dias": duas folhas de calendário que viram
export const FolhasCalendario: React.FC<{f: Faixa; t1: number; folhas: {t: number; dia: string; numero: string}[]}> = ({f, t1, folhas}) => {
  const t = useT();
  return (
    <NaFaixa f={f} t0={folhas[0].t} t1={t1} fundo={false}>
      <div style={{position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', gap: 30, perspective: 900}}>
        {folhas.map((d) => {
          const p = interpolate(t, [d.t, d.t + 0.3], [0, 1], {...clamp, easing: suave});
          return (
            <div key={d.dia} style={{display: 'flex', width: 350, height: FAIXA_H, borderRadius: 22, overflow: 'hidden', boxShadow: '0 14px 34px rgba(0,0,0,.5)', transformOrigin: 'center top', transform: `rotateX(${(1 - p) * -88}deg)`, opacity: Math.min(1, p * 3)}}>
              <div style={{width: 150, background: CLAUDE.coral, color: CLAUDE.tinta, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTE, fontWeight: 900, fontSize: 60, letterSpacing: '-.03em'}}>{d.dia}</div>
              <div style={{flex: 1, background: CLAUDE.creme, color: CLAUDE.tinta, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTE, fontWeight: 900, fontSize: 118, letterSpacing: '-.05em'}}>{d.numero}</div>
            </div>
          );
        })}
      </div>
    </NaFaixa>
  );
};

// "com segurança": escudo que se fecha, com check
export const Escudo: React.FC<{f: Faixa; t0: number; t1: number}> = ({f, t0, t1}) => {
  const t = useT();
  const m = useMola(t0, t1);
  if (!m.ativo) return null;
  const contorno = interpolate(t, [t0, t0 + 0.5], [0, 1], {...clamp, easing: suave});
  const check = interpolate(t, [t0 + 0.4, t0 + 0.65], [0, 1], {...clamp, easing: suave});
  const forma = 'M100,8 L184,38 V104 C184,158 148,196 100,214 C52,196 16,158 16,104 V38 Z';
  return (
    <svg viewBox="0 0 200 222" style={{position: 'absolute', left: f.x - 120 * f.s, top: f.y - 40 * f.s, width: 240 * f.s, height: 266 * f.s, overflow: 'visible', opacity: m.op, filter: 'drop-shadow(0 10px 24px rgba(0,0,0,.55))'}} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={forma} fill={`rgba(20,20,19,${0.86 * contorno})`} />
      <path d={forma} stroke={CLAUDE.coral} strokeWidth={13} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - contorno} />
      {check > 0 && <path d="M62,112 L92,142 L142,84" stroke={CLAUDE.creme} strokeWidth={17} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - check} />}
    </svg>
  );
};

// Curva de monitoramento sobre os números
const PONTOS = [0.55, 0.48, 0.6, 0.42, 0.5, 0.36, 0.46, 0.4, 0.86, 0.95, 0.62, 0.44, 0.38, 0.5, 0.34, 0.4];
export const CurvaMonitor: React.FC<{t0: number; t1: number; x: number; y: number; w: number; h: number}> = ({t0, t1, x, y, w, h}) => {
  const t = useT();
  const p = interpolate(t, [t0, t1], [0, 1], clamp);
  if (p <= 0) return null;
  const pts = PONTOS.map((v, i) => [(i / (PONTOS.length - 1)) * w, h * (1 - v)] as const);
  const n = p * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(n));
  const ponta = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * (n - i), pts[i][1] + (pts[i + 1][1] - pts[i][1]) * (n - i)];
  const linha = [...pts.slice(0, i + 1), ponta].map((q) => q.join(',')).join(' ');
  return (
    <svg style={{position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'visible'}}>
      <polygon points={`0,${h} ${linha} ${ponta[0]},${h}`} fill="rgba(217,119,87,.2)" />
      <polyline points={linha} fill="none" stroke={CLAUDE.coral} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={ponta[0]} cy={ponta[1]} r={13} fill={CLAUDE.creme} stroke={CLAUDE.coral} strokeWidth={6} />
    </svg>
  );
};

// "do diagnóstico até a execução": a seta liga as duas palavras, cada uma no seu tempo
export const DiagnosticoExecucao: React.FC<{y: number; tam: number; tA: number; tSeta: number; tB: number; t1: number; textoA?: string; textoB?: string}> = ({y, tam, tA, tSeta, tB, t1, textoA = 'DIAGNÓSTICO', textoB = 'EXECUÇÃO'}) => {
  const t = useT();
  const a = useMola(tA, t1);
  const b = useMola(tB, t1);
  if (!a.ativo) return null;
  const p = interpolate(t, [tSeta, tSeta + 0.5], [0, 1], {...clamp, easing: suave});
  const caixa = (cheio: boolean): React.CSSProperties => ({
    fontFamily: FONTE, fontWeight: 900, fontSize: tam, lineHeight: 1, letterSpacing: '-.035em', padding: `${tam * 0.22}px ${tam * 0.3}px`, borderRadius: 14, whiteSpace: 'nowrap',
    background: cheio ? CLAUDE.coral : CLAUDE.creme, color: CLAUDE.tinta, boxShadow: '0 12px 28px rgba(0,0,0,.42)',
  });
  const L = tam * 1.9;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: tam * 0.4}}>
      <div style={{...caixa(false), opacity: a.op, transform: `scale(${0.7 + 0.3 * a.s})`}}>{textoA}</div>
      <svg width={L} height={tam} style={{overflow: 'visible', opacity: a.op}} fill="none" stroke={CLAUDE.coral} strokeWidth={tam * 0.15} strokeLinecap="round" strokeLinejoin="round">
        {p > 0 && <path d={`M4,${tam / 2} H${4 + (L - 8) * p}`} />}
        {p > 0.15 && <polyline points={`${4 + (L - 8) * p - tam * 0.32},${tam * 0.18} ${4 + (L - 8) * p},${tam / 2} ${4 + (L - 8) * p - tam * 0.32},${tam * 0.82}`} />}
      </svg>
      <div style={{...caixa(true), opacity: b.op, transform: `scale(${0.7 + 0.3 * b.s})`}}>{textoB}</div>
    </div>
  );
};

// Print real do Claude: trechos íntegros do mesmo print, ampliados (pergunta, diagnóstico e comando)
export type RecortePrint = {x: number; y: number; w: number; h: number; t: number; fundo: string; marca?: {x0: number; x1: number; y: number; h: number; t: number}};
export const PrintClaude: React.FC<{src: string; larguraPrint: number; recortes: RecortePrint[]; x: number; y: number; w: number; h: number; t1: number}> = ({src, larguraPrint, recortes, x, y, w, h, t1}) => {
  const t = useT();
  const op = interpolate(t, [recortes[0].t, recortes[0].t + 0.15, t1 - 0.12, t1], [0, 1, 1, 0], clamp);
  const m = w * 0.028;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: w * 0.022, background: '#FFFFFF', opacity: op, display: 'flex', flexDirection: 'column', justifyContent: 'space-evenly', alignItems: 'center', boxShadow: '0 0 0 3px rgba(217,119,87,.75), 0 24px 70px rgba(0,0,0,.55)'}}>
      {recortes.map((r, i) => {
        const e = (w - 2 * m) / r.w;
        const p = interpolate(t, [r.t, r.t + 0.22], [0, 1], {...clamp, easing: suave});
        return (
          <div key={i} style={{position: 'relative', width: r.w * e, height: r.h * e, overflow: 'hidden', borderRadius: 18, background: r.fundo, opacity: p, transform: `translateY(${(1 - p) * 22}px)`}}>
            <Img src={src} style={{position: 'absolute', left: -r.x * e, top: -r.y * e, width: larguraPrint * e, maxWidth: 'none'}} />
            {r.marca && (
              <div style={{position: 'absolute', left: (r.marca.x0 - r.x) * e, top: (r.marca.y - r.y) * e, height: r.marca.h * e, width: (r.marca.x1 - r.marca.x0) * e * interpolate(t, [r.marca.t, r.marca.t + 0.45], [0, 1], {...clamp, easing: suave}), background: 'rgba(217,119,87,.45)', mixBlendMode: 'multiply', borderRadius: 6}} />
            )}
          </div>
        );
      })}
    </div>
  );
};

// Imagem gerada em tela cheia, com luz que apaga ou acende em um instante da fala
export const TelaImagem: React.FC<{src: string; de: number; ate: number; luz?: {t: number; de: number; ate: number}; veu?: number; escala: number; y: number; linhas: {t: number; texto: string; tamanho: number; mono?: boolean; destaque?: boolean}[]}> = ({src, de, ate, luz, veu = 0.72, escala, y, linhas}) => {
  const t = useT();
  const {width, height} = useVideoConfig();
  const z = interpolate(t, [de, ate], [1.03, 1.12], clamp);
  const brilho = luz ? interpolate(t, [luz.t, luz.t + 0.35], [luz.de, luz.ate], {...clamp, easing: suave}) : 1;
  let topo = y;
  return (
    <AbsoluteFill style={{background: CLAUDE.tinta, overflow: 'hidden'}}>
      <Img src={src} style={{width, height, objectFit: 'cover', transform: `scale(${z})`, filter: `brightness(${brilho})`}} />
      <AbsoluteFill style={{background: `linear-gradient(rgba(20,20,19,${veu}), rgba(20,20,19,${veu * 0.95}) 32%, rgba(20,20,19,.3) 58%, rgba(20,20,19,.15))`}} />
      {linhas.map((l) => {
        const y0 = topo;
        topo += l.tamanho * escala * 1.12 + 14 * escala;
        return <TextoClaude key={l.texto} t0={l.t} y={y0} tamanho={l.tamanho * escala} mono={l.mono} cor={l.destaque ? CLAUDE.coral : CLAUDE.creme}>{l.texto}</TextoClaude>;
      })}
    </AbsoluteFill>
  );
};
