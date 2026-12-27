import React from 'react';
import {interpolate} from 'remotion';
import {CLAUDE, FONTE} from '../../estilos/claude-v01';
import {FAIXA_H, FAIXA_W, type Faixa, NaFaixa} from '../../estilos/claude-motion-v1';
import {clamp, suave, useT} from '../../estilos/lima-black';

// "conectar A direto em B": cada ponta acende na palavra dita e a linha sai de A para encaixar em B
const LADO = 330;
const M = 24;
const Y = FAIXA_H / 2;

export const Conexao: React.FC<{f: Faixa; t0: number; t1: number; tA: number; tLinha: number; tB: number; a: string; b: string}> = ({f, t0, t1, tA, tLinha, tB, a, b}) => {
  const t = useT();
  const x0 = M + LADO;
  const x1 = FAIXA_W - M - LADO;
  const linha = interpolate(t, [tLinha, tB], [0, 1], {...clamp, easing: suave});
  const onda = interpolate(t, [tB, tB + 0.6], [0, 1], clamp);
  const ponta = (texto: string, x: number, tAcende: number, cor: string) => {
    const p = interpolate(t, [tAcende, tAcende + 0.18], [0, 1], {...clamp, easing: suave});
    return (
      <div style={{position: 'absolute', left: x, top: 20, width: LADO, height: FAIXA_H - 40, borderRadius: 20, border: `4px dashed rgba(250,249,245,${0.4 * (1 - p)})`, boxSizing: 'border-box'}}>
        <div style={{position: 'absolute', inset: -4, borderRadius: 20, background: cor, color: CLAUDE.tinta, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', fontFamily: FONTE, fontWeight: 900, fontSize: 54, letterSpacing: '-.035em', opacity: p, transform: `scale(${0.85 + 0.15 * p})`}}>{texto}</div>
      </div>
    );
  };
  return (
    <NaFaixa f={f} t0={t0} t1={t1}>
      {ponta(a, M, tA, CLAUDE.creme)}
      {ponta(b, FAIXA_W - M - LADO, tB, CLAUDE.coral)}
      <svg viewBox={`0 0 ${FAIXA_W} ${FAIXA_H}`} style={{position: 'absolute', inset: 0, overflow: 'visible'}} fill="none" strokeLinecap="round">
        <path d={`M${x0 + 16},${Y} H${x1 - 16}`} stroke="rgba(250,249,245,.28)" strokeWidth={8} strokeDasharray="2 20" />
        {linha > 0 && <path d={`M${x0},${Y} H${x0 + (x1 - x0) * linha}`} stroke={CLAUDE.coral} strokeWidth={12} />}
        {linha > 0 && linha < 1 && <circle cx={x0 + (x1 - x0) * linha} cy={Y} r={17} fill={CLAUDE.creme} />}
        {onda > 0 && onda < 1 && <rect x={x1 - 24 * onda} y={20 - 24 * onda} width={LADO + 48 * onda} height={FAIXA_H - 40 + 48 * onda} rx={20 + 24 * onda} stroke={CLAUDE.coral} strokeWidth={5} opacity={1 - onda} />}
      </svg>
    </NaFaixa>
  );
};
