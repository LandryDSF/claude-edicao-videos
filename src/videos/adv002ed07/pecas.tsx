import React from 'react';
import {interpolate} from 'remotion';
import {CLAUDE, FONTE, MONO} from '../../estilos/claude-v01';
import {type Caixa, FAIXA_H, FAIXA_W, type Faixa, NaFaixa, Painel} from '../../estilos/claude-motion-v1';
import {clamp, suave, useT} from '../../estilos/lima-black';

// Animações novas do 011.ADv002Ed07 (Claude Motion V1). Tempos em segundos da parte.
const entra = (t: number, t0: number, dur = 0.22) => interpolate(t, [t0, t0 + dur], [0, 1], {...clamp, easing: suave});

// Check que se desenha e, se houver tX, se desfaz e vira X. Centro em (0, 0), raio ~50.
const Marca: React.FC<{t: number; tCheck: number; tX?: number; soX?: boolean}> = ({t, tCheck, tX, soX}) => {
  const c = soX ? 0 : entra(t, tCheck);
  const x = soX ? entra(t, tCheck) : tX ? entra(t, tX) : 0;
  if (c <= 0 && x <= 0) return null;
  return (
    <g fill="none" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round">
      <circle r={50} fill={x > 0 ? CLAUDE.terracota : CLAUDE.coral} opacity={Math.max(c, x)} />
      {c > 0 && x < 0.5 && <path d="M-24,2 L-7,19 L25,-17" stroke={CLAUDE.creme} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - c} opacity={1 - x * 2} />}
      {x > 0 && <path d={`M-19,-19 L${-19 + 38 * x},${-19 + 38 * x} M19,-19 L${19 - 38 * x},${-19 + 38 * x}`} stroke={CLAUDE.creme} />}
    </g>
  );
};

// Agenda do evento: dois cartões; o dia citado acende e o dia concluído ganha o check
export const AgendaDias: React.FC<{f: Faixa; t0: number; t1: number; dias: {titulo: string; texto: string; t: number; tTexto: number; tCheck?: number}[]}> = ({f, t0, t1, dias}) => {
  const t = useT();
  return (
    <NaFaixa f={f} t0={t0} t1={t1}>
      {dias.map((d, i) => {
        const p = entra(t, d.t);
        const feito = d.tCheck ? entra(t, d.tCheck) : 0;
        return (
          <div key={d.titulo} style={{position: 'absolute', left: 16 + i * 470, top: 14, width: 458, height: FAIXA_H - 28, borderRadius: 18, overflow: 'hidden', background: 'rgba(250,249,245,.1)'}}>
            <div style={{position: 'absolute', inset: 0, background: i ? CLAUDE.coral : CLAUDE.creme, opacity: p * (1 - 0.35 * feito)}} />
            <div style={{position: 'absolute', left: 26, top: 16, fontFamily: FONTE, fontWeight: 900, fontSize: 50, lineHeight: 1, letterSpacing: '-.03em', color: p > 0.5 ? CLAUDE.tinta : 'rgba(250,249,245,.5)'}}>{d.titulo}</div>
            <div style={{position: 'absolute', left: 26, bottom: 15, fontFamily: MONO, fontWeight: 700, fontSize: 36, lineHeight: 1, color: CLAUDE.tinta, opacity: entra(t, d.tTexto)}}>{d.texto}</div>
            <svg viewBox="-60 -60 120 120" style={{position: 'absolute', right: 20, top: 21, width: 80, height: 80}}>{d.tCheck && <Marca t={t} tCheck={d.tCheck} />}</svg>
          </div>
        );
      })}
    </NaFaixa>
  );
};

// "antes de conectar": a linha sai de A e para num cadeado; B fica apagado
export const ConexaoTravada: React.FC<{f: Faixa; t0: number; t1: number; tA: number; tB: number; a: string; b: string}> = ({f, t0, t1, tA, tB, a, b}) => {
  const t = useT();
  const L = 330;
  const y = FAIXA_H / 2;
  const meio = FAIXA_W / 2;
  const linha = entra(t, tA + 0.2, tB - tA - 0.2);
  const cad = entra(t, tB - 0.1);
  const ponta = (texto: string, x: number, p: number, cor: string) => (
    <div style={{position: 'absolute', left: x, top: 20, width: L, height: FAIXA_H - 40, borderRadius: 20, boxSizing: 'border-box', border: `4px dashed rgba(250,249,245,${0.4 * (1 - p)})`}}>
      <div style={{position: 'absolute', inset: -4, borderRadius: 20, background: cor, color: CLAUDE.tinta, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', fontFamily: FONTE, fontWeight: 900, fontSize: 50, letterSpacing: '-.035em', opacity: p}}>{texto}</div>
    </div>
  );
  return (
    <NaFaixa f={f} t0={t0} t1={t1}>
      {ponta(a, 24, entra(t, tA), CLAUDE.creme)}
      {ponta(b, FAIXA_W - 24 - L, entra(t, tB), 'rgba(250,249,245,.6)')}
      <svg viewBox={`0 0 ${FAIXA_W} ${FAIXA_H}`} style={{position: 'absolute', inset: 0, overflow: 'visible'}} fill="none" strokeLinecap="round">
        <path d={`M${40 + L},${y} H${FAIXA_W - 40 - L}`} stroke="rgba(250,249,245,.28)" strokeWidth={8} strokeDasharray="2 20" />
        {linha > 0 && <path d={`M${24 + L},${y} H${24 + L + (meio - 48 - 24 - L) * linha}`} stroke={CLAUDE.coral} strokeWidth={12} />}
        <g transform={`translate(${meio} ${y + 4}) scale(${0.6 + 0.4 * cad})`} opacity={cad}>
          <circle cy={-4} r={64} fill={CLAUDE.tinta} stroke={CLAUDE.coral} strokeWidth={6} />
          <path d="M-20,-10 V-24 A20,20 0 0 1 20,-24 V-10" stroke={CLAUDE.creme} strokeWidth={9} />
          <rect x={-31} y={-12} width={62} height={46} rx={9} fill={CLAUDE.creme} />
        </g>
      </svg>
    </NaFaixa>
  );
};

// "o que pode ou não pode": permissões da IA. Ilustração, sem aparência de conversa
export const PodeNaoPode: React.FC<Caixa & {itens: {t: number; tMarca: number; texto: string; pode: boolean}[]}> = ({itens, ...c}) => {
  const t = useT();
  return (
    <Painel {...c}>
      {itens.map((it, i) => {
        const y = 60 + i * 195;
        const p = entra(t, it.tMarca);
        return (
          <g key={it.texto} opacity={entra(t, it.t)}>
            <rect x={60} y={y} width={880} height={155} rx={26} fill={`rgba(250,249,245,${0.07 + 0.06 * p})`} />
            <text x={110} y={y + 97} fontSize={58} textAnchor="start" fill={CLAUDE.creme} letterSpacing={-1.5} opacity={it.pode ? 1 : 1 - 0.35 * p}>{it.texto}</text>
            <g transform={`translate(860 ${y + 77.5})`}><Marca t={t} tCheck={it.tMarca} soX={!it.pode} /></g>
          </g>
        );
      })}
    </Painel>
  );
};

// "parece correta, mas não é": a consulta ganha um check que vira X, com o motivo
export const PareceCorreta: React.FC<Caixa & {tDica: number; tCheck: number; tX: number}> = ({tDica, tCheck, tX, ...c}) => {
  const t = useT();
  const x = entra(t, tX);
  return (
    <Painel {...c}>
      <text x={60} y={110} fontSize={42} textAnchor="start" fill={CLAUDE.coralClaro} fontFamily={MONO} fontWeight={700}>sugestão para o bloqueio</text>
      <rect x={60} y={155} width={880} height={330} rx={26} fill={CLAUDE.creme} />
      <g fontFamily={MONO} fontWeight={700} fontSize={54} textAnchor="start" fill={CLAUDE.tinta}>
        <text x={105} y={245}>SELECT *</text>
        <text x={105} y={325}>FROM dbo.Pedido</text>
        <rect x={92} y={352} width={452} height={74} rx={10} fill={CLAUDE.coral} opacity={0.5 * entra(t, tDica)} />
        <text x={105} y={407} opacity={entra(t, tDica)}>WITH (NOLOCK)</text>
      </g>
      <g transform="translate(830 320) scale(1.45)"><Marca t={t} tCheck={tCheck} tX={tX} /></g>
      <g transform="translate(500 640)">
        <text fontSize={76} fill={CLAUDE.creme} letterSpacing={-2.5} opacity={entra(t, tCheck) * (1 - x)}>Parece correta</text>
        <text y={-15} fontSize={76} fill={CLAUDE.coral} letterSpacing={-2.5} opacity={x}>Mas não é</text>
        <text y={70} fontSize={42} fill={CLAUDE.creme} fontFamily={MONO} fontWeight={700} opacity={x}>pode ler dados não confirmados</text>
      </g>
    </Painel>
  );
};

// Placa de identificação na faixa de apoio
export const PlacaNome: React.FC<{f: Faixa; t0: number; t1: number; nome: string; cargo: string}> = ({f, t0, t1, nome, cargo}) => {
  const p = entra(useT(), t0, 0.35);
  return (
    <NaFaixa f={f} t0={t0} t1={t1}>
      <div style={{position: 'absolute', left: 36, top: 24, bottom: 24, width: 12, borderRadius: 6, background: CLAUDE.coral, transform: `scaleY(${p})`}} />
      <div style={{position: 'absolute', left: 76, top: 22, fontFamily: FONTE, fontWeight: 900, fontSize: 66, lineHeight: 1, letterSpacing: '-.035em', color: CLAUDE.creme}}>{nome}</div>
      <div style={{position: 'absolute', left: 78, bottom: 22, fontFamily: MONO, fontWeight: 700, fontSize: 34, lineHeight: 1, color: CLAUDE.coralClaro, opacity: p}}>{cargo}</div>
    </NaFaixa>
  );
};
