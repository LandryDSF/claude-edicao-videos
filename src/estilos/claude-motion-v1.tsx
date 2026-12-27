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
export const TelaImagem: React.FC<{src: string; de: number; ate: number; luz?: {t: number; de: number; ate: number}; veu?: number; escala: number; y: number; dy?: number; sobre?: React.ReactNode; linhas: {t: number; texto: string; tamanho: number; mono?: boolean; destaque?: boolean}[]}> = ({src, de, ate, luz, veu = 0.72, escala, y, dy = 0, sobre, linhas}) => {
  const t = useT();
  const {width, height} = useVideoConfig();
  const z = interpolate(t, [de, ate], [1.03, 1.12], clamp);
  const brilho = luz ? interpolate(t, [luz.t, luz.t + 0.35], [luz.de, luz.ate], {...clamp, easing: suave}) : 1;
  let topo = y;
  return (
    <AbsoluteFill style={{background: CLAUDE.tinta, overflow: 'hidden'}}>
      {/* dy desce a imagem dentro do quadro (no quadrado, abre espaço para o título); sobre = desenho em coordenadas 1080×1920 da imagem */}
      <div style={{position: 'absolute', left: 0, top: (height - (width * 16) / 9) / 2 + dy, width, height: (width * 16) / 9, transform: `scale(${z})`}}>
        <Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover', filter: `brightness(${brilho})`}} />
        {sobre}
      </div>
      <AbsoluteFill style={{background: `linear-gradient(rgba(20,20,19,${veu}), rgba(20,20,19,${veu * 0.95}) 32%, rgba(20,20,19,.3) 58%, rgba(20,20,19,.15))`}} />
      {linhas.map((l) => {
        const y0 = topo;
        topo += l.tamanho * escala * 1.12 + 14 * escala;
        return <TextoClaude key={l.texto} t0={l.t} y={y0} tamanho={l.tamanho * escala} mono={l.mono} cor={l.destaque ? CLAUDE.coral : CLAUDE.creme}>{l.texto}</TextoClaude>;
      })}
    </AbsoluteFill>
  );
};

// "em minutos": o ponteiro dá uma volta rápida e o relógio fecha com um check
export const Relogio: React.FC<{f: Faixa; t0: number; t1: number; tCheck: number}> = ({f, t0, t1, tCheck}) => {
  const t = useT();
  const m = useMola(t0, t1);
  if (!m.ativo) return null;
  const p = interpolate(t, [t0 + 0.1, tCheck], [0, 1], {...clamp, easing: suave});
  const check = interpolate(t, [tCheck, tCheck + 0.25], [0, 1], {...clamp, easing: suave});
  const ponteiro = 1 - check;
  return (
    <svg viewBox="0 0 220 220" style={{position: 'absolute', left: f.x - 120 * f.s, top: f.y - 40 * f.s, width: 240 * f.s, height: 240 * f.s, overflow: 'visible', opacity: m.op, transform: `scale(${0.7 + 0.3 * m.s})`, filter: 'drop-shadow(0 10px 24px rgba(0,0,0,.55))'}} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <circle cx={110} cy={110} r={100} fill="rgba(20,20,19,.9)" stroke="rgba(250,249,245,.25)" strokeWidth={13} />
      <circle cx={110} cy={110} r={100} stroke={CLAUDE.coral} strokeWidth={13} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} transform="rotate(-90 110 110)" />
      {[0, 90, 180, 270].map((a) => <path key={a} d="M110,30 V42" stroke={CLAUDE.creme} strokeWidth={8} opacity={ponteiro} transform={`rotate(${a} 110 110)`} />)}
      <path d="M110,110 V48" stroke={CLAUDE.creme} strokeWidth={11} opacity={ponteiro} transform={`rotate(${360 * p} 110 110)`} />
      <circle cx={110} cy={110} r={9} fill={CLAUDE.creme} opacity={ponteiro} />
      {check > 0 && <path d="M66,114 L98,146 L156,82" stroke={CLAUDE.creme} strokeWidth={18} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - check} />}
    </svg>
  );
};

// Etiquetas que se somam, cada uma na sua palavra ("DBA, desenvolvedor ou dados"; "ao vivo, online")
export const Etiquetas: React.FC<{f: Faixa; t1: number; tamanho?: number; itens: {t: number; texto: string; aoVivo?: boolean}[]}> = ({f, t1, tamanho = 50, itens}) => {
  const t = useT();
  return (
    <NaFaixa f={f} t0={itens[0].t} t1={t1} fundo={false}>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20}}>
        {itens.map((it) => {
          const p = interpolate(t, [it.t, it.t + 0.18], [0, 1], {...clamp, easing: suave});
          return (
            <div key={it.texto} style={{display: 'flex', alignItems: 'center', gap: tamanho * 0.35, background: it.aoVivo ? CLAUDE.tinta : CLAUDE.creme, color: it.aoVivo ? CLAUDE.creme : CLAUDE.tinta, fontFamily: FONTE, fontWeight: 900, fontSize: tamanho, lineHeight: 1, letterSpacing: '-.035em', padding: `${tamanho * 0.42}px ${tamanho * 0.5}px`, borderRadius: 18, whiteSpace: 'nowrap', boxShadow: '0 12px 28px rgba(0,0,0,.45)', opacity: p, transform: `translateY(${(1 - p) * 26}px)`}}>
              {it.aoVivo && <span style={{width: tamanho * 0.5, height: tamanho * 0.5, borderRadius: '50%', background: CLAUDE.coral, boxShadow: `0 0 0 ${tamanho * 0.16 * (0.5 + 0.5 * Math.sin((t - it.t) * Math.PI * 2.4))}px rgba(217,119,87,.4)`}} />}
              {it.texto}
            </div>
          );
        })}
      </div>
    </NaFaixa>
  );
};

// "a cada virada de lote o valor aumenta": degraus que sobem, sem preço
export const DegrausLote: React.FC<{f: Faixa; t0: number; t1: number; tempos: number[]}> = ({f, t0, t1, tempos}) => {
  const t = useT();
  return (
    <NaFaixa f={f} t0={t0} t1={t1}>
      <div style={{position: 'absolute', left: 40, right: 40, top: 16, bottom: 16, display: 'flex', alignItems: 'flex-end', gap: 14}}>
        {tempos.map((ti, i) => {
          const p = interpolate(t, [ti, ti + 0.3], [0, 1], {...clamp, easing: suave});
          const alvo = 58 + (60 / Math.max(1, tempos.length - 1)) * i;
          return (
            <div key={i} style={{flex: 1, height: alvo, position: 'relative', borderRadius: 12, background: 'rgba(250,249,245,.12)', overflow: 'hidden'}}>
              <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${100 * p}%`, background: i === tempos.length - 1 ? CLAUDE.coral : CLAUDE.terracota}} />
              <div style={{position: 'absolute', left: 0, right: 0, bottom: 9, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 42, lineHeight: 1, color: CLAUDE.creme, opacity: p}}>lote {i + 1}</div>
            </div>
          );
        })}
      </div>
    </NaFaixa>
  );
};

// ---------- Painéis de tema (tela dividida) ----------
export const Painel: React.FC<{x: number; y: number; w: number; h: number; t0: number; children: React.ReactNode}> = ({x, y, w, h, t0, children}) => {
  const p = interpolate(useT(), [t0, t0 + 0.18], [0, 1], {...clamp, easing: suave});
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: w * 0.022, background: '#1F1E1C', overflow: 'hidden', opacity: p, boxShadow: '0 0 0 3px rgba(217,119,87,.75), 0 24px 70px rgba(0,0,0,.55)'}}>
      <svg viewBox="0 0 1000 860" preserveAspectRatio="xMidYMid meet" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} fontFamily={FONTE} fontWeight={800} textAnchor="middle">{children}</svg>
    </div>
  );
};
export type Caixa = {x: number; y: number; w: number; h: number; t0: number};

// Query tuning: no plano de execução, o Index Scan vira Index Seek e o fluxo pesado afina
export const PlanoExecucao: React.FC<Caixa & {tVira: number}> = ({tVira, ...c}) => {
  const t = useT();
  const p = interpolate(t, [tVira, tVira + 0.4], [0, 1], {...clamp, easing: suave});
  const no = (x: number, y: number, texto: string, cor: string = CLAUDE.creme, tinta: string = CLAUDE.tinta) => (
    <g>
      <rect x={x} y={y} width={280} height={150} rx={22} fill={cor} />
      <text x={x + 140} y={y + 91} fontSize={46} fill={tinta} letterSpacing={-1.5}>{texto}</text>
    </g>
  );
  const seta = (d: string, larg: number, cor: string) => <path d={d} stroke={cor} strokeWidth={larg} fill="none" strokeLinejoin="round" />;
  const corrente = -((t - c.t0) * 90) % 40;
  const cinza = 'rgba(250,249,245,.5)';
  return (
    <Painel {...c}>
      {seta('M700,225 H640 Q600,225 600,270 V430', 58 - 48 * p, p > 0.5 ? cinza : CLAUDE.coral)}
      {seta('M700,635 H640 Q600,635 600,590 V430', 10, cinza)}
      {seta('M370,430 H310', 40 - 30 * p, p > 0.5 ? cinza : CLAUDE.coral)}
      <path d="M700,225 H640 Q600,225 600,270 V350" stroke={CLAUDE.tinta} strokeWidth={5} strokeDasharray="14 26" strokeDashoffset={corrente} fill="none" opacity={0.6} />
      {no(30, 355, 'SELECT')}
      {no(360, 355, 'JOIN')}
      {no(690, 150, p < 0.5 ? 'Index Scan' : 'Index Seek', CLAUDE.coral)}
      {no(690, 560, 'Index Seek')}
    </Painel>
  );
};

// Deadlock: duas sessões e duas tabelas fecham o ciclo; uma sessão é encerrada e a outra segue
export const Deadlock: React.FC<Caixa & {tCiclo: number; tSolta: number}> = ({tCiclo, tSolta, ...c}) => {
  const t = useT();
  const solta = interpolate(t, [tSolta, tSolta + 0.25], [0, 1], {...clamp, easing: suave});
  const arcos = ['M250,330 Q270,190 385,165', 'M615,165 Q730,190 750,330', 'M750,530 Q730,670 615,695', 'M385,695 Q270,670 250,530'];
  const pontas = [[385, 165, -12], [750, 330, 82], [615, 695, 168], [250, 530, -98]] as const;
  const passo = (tCiclo - c.t0) / 4;
  return (
    <Painel {...c}>
      {arcos.map((d, i) => {
        const p = interpolate(t, [c.t0 + 0.05 + i * passo, c.t0 + 0.05 + (i + 0.9) * passo], [0, 1], {...clamp, easing: suave});
        const [x, y, a] = pontas[i];
        const op = i === 1 || i === 2 ? 1 - 0.85 * solta : 1;
        return (
          <g key={d} fill="none" stroke={CLAUDE.coral} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" opacity={op}>
            {p > 0 && <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />}
            {p > 0.95 && <polyline points="-32,-26 0,0 -32,26" transform={`translate(${x} ${y}) rotate(${a})`} />}
          </g>
        );
      })}
      {([['Tabela A', 500, 165], ['Tabela B', 500, 695]] as const).map(([n, x, y]) => (
        <g key={n}>
          <rect x={x - 115} y={y - 60} width={230} height={120} rx={20} fill="none" stroke={CLAUDE.creme} strokeWidth={6} />
          <text x={x} y={y + 16} fontSize={46} fill={CLAUDE.creme} letterSpacing={-1}>{n}</text>
        </g>
      ))}
      <g>
        <rect x={90} y={350} width={320} height={160} rx={80} fill={CLAUDE.creme} />
        <text x={250} y={448} fontSize={52} fill={CLAUDE.tinta} letterSpacing={-1.5}>Sessão 1</text>
      </g>
      <g opacity={1 - 0.55 * solta}>
        <rect x={590} y={350} width={320} height={160} rx={80} fill={CLAUDE.creme} />
        <text x={750} y={448} fontSize={52} fill={CLAUDE.tinta} letterSpacing={-1.5}>Sessão 2</text>
      </g>
      {solta > 0 && (
        <g fill="none" stroke={CLAUDE.coral} strokeWidth={22} strokeLinecap="round">
          <path d={`M690,370 L${690 + 120 * solta},${370 + 120 * solta}`} />
          <path d={`M810,370 L${810 - 120 * solta},${370 + 120 * solta}`} />
        </g>
      )}
    </Painel>
  );
};

// Automação: as tarefas se ligam sozinhas, uma a uma
export const TarefasAutomaticas: React.FC<Caixa & {itens: {t: number; texto: string}[]}> = ({itens, ...c}) => {
  const t = useT();
  return (
    <Painel {...c}>
      {itens.map((it, i) => {
        const y = 60 + i * 195;
        const p = interpolate(t, [it.t, it.t + 0.22], [0, 1], {...clamp, easing: suave});
        return (
          <g key={it.texto}>
            <rect x={60} y={y} width={880} height={155} rx={26} fill={`rgba(250,249,245,${0.07 + 0.07 * p})`} />
            <text x={110} y={y + 97} fontSize={58} textAnchor="start" fill={CLAUDE.creme} letterSpacing={-1.5} opacity={0.55 + 0.45 * p}>{it.texto}</text>
            <rect x={740} y={y + 36} width={156} height={83} rx={42} fill={p > 0.5 ? CLAUDE.coral : 'rgba(250,249,245,.25)'} />
            <circle cx={782 + 72 * p} cy={y + 77.5} r={33} fill={CLAUDE.creme} />
          </g>
        );
      })}
    </Painel>
  );
};

// Cabeçalho do tema ("02 / QUERY TUNING") e barra de progresso em segmentos
export const TituloTema: React.FC<{t0: number; t1: number; n: string; x: number; y: number; w: number; tamanho: number; children: string}> = ({t0, t1, n, x, y, w, tamanho, children}) => {
  const m = useMola(t0, t1, 1 / 60);
  if (!m.ativo) return null;
  return (
    <div style={{position: 'absolute', left: x, width: w, top: y, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: tamanho * 0.3, whiteSpace: 'nowrap', opacity: m.op, transform: `translateY(${(1 - m.s) * 18}px)`}}>
      <span style={{fontFamily: MONO, fontWeight: 700, fontSize: tamanho * 0.72, color: CLAUDE.coral}}>{n} /</span>
      <span style={{fontFamily: FONTE, fontWeight: 900, fontSize: tamanho, lineHeight: 1, letterSpacing: '-.04em', color: CLAUDE.creme}}>{children}</span>
    </div>
  );
};
export const Segmentos: React.FC<{x: number; y: number; w: number; tempos: number[]}> = ({x, y, w, tempos}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, display: 'flex', gap: 14}}>
      {tempos.map((ti) => (
        <div key={ti} style={{flex: 1, height: 14, borderRadius: 7, background: 'rgba(250,249,245,.2)', overflow: 'hidden'}}>
          <div style={{width: `${100 * interpolate(t, [ti, ti + 0.25], [0, 1], {...clamp, easing: suave})}%`, height: '100%', background: CLAUDE.coral}} />
        </div>
      ))}
    </div>
  );
};

// "cinco camadas": contornos em arco que se fecham em sequência sobre a imagem camadas-seguranca.png (coordenadas 1080×1920)
const ARCOS = [[346, 737, 955], [282, 801, 865], [208, 872, 755], [170, 912, 690], [128, 953, 632]] as const;
export const CincoArcos: React.FC<{tempos: number[]}> = ({tempos}) => {
  const t = useT();
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}} fill="none" strokeLinecap="round">
      {ARCOS.map(([x0, x1, y], i) => {
        const p = interpolate(t, [tempos[i], tempos[i] + 0.3], [0, 1], {...clamp, easing: suave});
        const r = (x1 - x0) / 2;
        const op = interpolate(t, [tempos[i] + 0.3, tempos[i] + 0.8], [1, 0.75], clamp);
        return p > 0 && <path key={y} d={`M${x0},1470 V${y + r} A${r},${r} 0 0 1 ${x1},${y + r} V1470`} stroke={i === 4 ? CLAUDE.creme : CLAUDE.coralClaro} strokeWidth={9} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={op} style={{filter: 'drop-shadow(0 0 12px rgba(229,148,114,.9))'}} />;
      })}
    </svg>
  );
};
