import React from 'react';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Pattern, Polygon, Rect, Stop, Text as SvgText } from 'react-native-svg';
import type { RankId } from '@/data/ranks';
import { forceById, type ForceId } from '@/data/forces';
import { useGame } from '@/store/game';
import { FacetStar, METALS, useSvgId, type Metal } from './svgParts';

/** White-metal devices, as worn on CAPF shoulder boards. */
const S: Metal = { light: '#FFFFFF', mid: '#D5D9DD', dark: '#8E979F', edge: '#4A5258' };

type Device = 'emblem' | 'star' | 'stars2' | 'sword';
type Spec = { kind: 'board' | 'sleeve'; devices?: Device[]; strip?: boolean; chevrons?: number };

/** Follows the CAPF pattern: gazetted officers and SOs on shoulder boards, HC and below on the sleeve. */
const SPEC: Record<RankId, Spec> = {
  ct: { kind: 'sleeve', chevrons: 0 },
  sct: { kind: 'sleeve', chevrons: 2 },
  hc: { kind: 'sleeve', chevrons: 3 },
  asi: { kind: 'board', devices: ['star'], strip: true },
  si: { kind: 'board', devices: ['star', 'star'], strip: true },
  insp: { kind: 'board', devices: ['star', 'star', 'star'], strip: true },
  ac: { kind: 'board', devices: ['star', 'star', 'star'] },
  dc: { kind: 'board', devices: ['emblem'] },
  tic: { kind: 'board', devices: ['emblem', 'star'] },
  comdt: { kind: 'board', devices: ['emblem', 'star', 'star'] },
  dig: { kind: 'board', devices: ['emblem', 'star', 'stars2'] },
  ig: { kind: 'board', devices: ['star', 'sword'] },
  dg: { kind: 'board', devices: ['emblem', 'sword'] },
};

// Height each device takes on the board, and the scale it is drawn at.
const H: Record<Device, number> = { emblem: 46, star: 29, stars2: 27, sword: 36 };
const SCALE: Record<Device, number> = { emblem: 1.32, star: 1, stars2: 1, sword: 1.16 };

// Shoulder board: straight sides and a gabled point towards the collar.
const BOARD = 'M12 44 L50 8 L88 44 V164 H12 Z';
const PATCH = 'M10 34 H90 V150 H10 Z';

/**
 * A stylised lion capital (three lions over a wheeled abacus), standing in for the
 * State Emblem. Swap this component if the client licenses the official artwork.
 */
function Emblem({ cx, cy }: { cx: number; cy: number }) {
  const mane = (x: number, y: number, r: number, n = 14) => {
    const pts: string[] = [];
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2;
      const rr = i % 2 ? r : r * 0.8;
      pts.push(`${x + rr * Math.cos(a)},${y + rr * Math.sin(a)}`);
    }
    return pts.join(' ');
  };
  const top = cy - 17.5;
  return (
    <G>
      {/* side lions, facing out */}
      <Polygon points={mane(cx - 8.5, top + 9, 6.2)} fill={S.mid} stroke={S.edge} strokeWidth={0.5} />
      <Polygon points={mane(cx + 8.5, top + 9, 6.2)} fill={S.dark} stroke={S.edge} strokeWidth={0.5} />
      <Path d={`M${cx - 12} ${top + 9} q-3 1 -4 4 l3 1 z`} fill={S.light} stroke={S.edge} strokeWidth={0.4} />
      <Path d={`M${cx + 12} ${top + 9} q3 1 4 4 l-3 1 z`} fill={S.mid} stroke={S.edge} strokeWidth={0.4} />
      {/* lion bodies */}
      <Path d={`M${cx - 14} ${top + 23} Q${cx - 14} ${top + 13} ${cx - 7} ${top + 12} H${cx + 7} Q${cx + 14} ${top + 13} ${cx + 14} ${top + 23} Z`} fill={S.mid} stroke={S.edge} strokeWidth={0.5} />
      <Line x1={cx - 9} y1={top + 15} x2={cx - 9} y2={top + 23} stroke={S.dark} strokeWidth={0.8} />
      <Line x1={cx + 9} y1={top + 15} x2={cx + 9} y2={top + 23} stroke={S.dark} strokeWidth={0.8} />
      {/* centre lion, facing front */}
      <Polygon points={mane(cx, top + 7, 7.4, 16)} fill={S.light} stroke={S.edge} strokeWidth={0.55} />
      <Circle cx={cx} cy={top + 7.6} r={3.6} fill={S.mid} stroke={S.edge} strokeWidth={0.4} />
      <Circle cx={cx - 1.3} cy={top + 6.8} r={0.55} fill={S.edge} />
      <Circle cx={cx + 1.3} cy={top + 6.8} r={0.55} fill={S.edge} />
      <Path d={`M${cx - 1.2} ${top + 9.4} Q${cx} ${top + 10.6} ${cx + 1.2} ${top + 9.4}`} stroke={S.edge} strokeWidth={0.45} fill="none" />
      <Path d={`M${cx - 4} ${top + 13} Q${cx} ${top + 17} ${cx + 4} ${top + 13} V${top + 23} H${cx - 4} Z`} fill={S.light} stroke={S.edge} strokeWidth={0.45} />
      {/* abacus with the wheel */}
      <Rect x={cx - 15} y={top + 23} width={30} height={6.5} rx={1} fill={S.mid} stroke={S.edge} strokeWidth={0.55} />
      <Circle cx={cx} cy={top + 26.25} r={2.4} fill={S.light} stroke={S.edge} strokeWidth={0.45} />
      <Circle cx={cx} cy={top + 26.25} r={0.6} fill={S.edge} />
      <Path d={`M${cx - 12} ${top + 25} l3 0 l-1 2.5 z M${cx + 12} ${top + 25} l-3 0 l1 2.5 z`} fill={S.dark} />
      {/* bell-shaped lotus base */}
      <Path d={`M${cx - 11} ${top + 29.5} Q${cx} ${top + 35} ${cx + 11} ${top + 29.5} Z`} fill={S.dark} stroke={S.edge} strokeWidth={0.45} />
    </G>
  );
}

/** Crossed sword and baton. */
function SwordBaton({ cx, cy }: { cx: number; cy: number }) {
  return (
    <G>
      <G transform={`rotate(-24 ${cx} ${cy})`}>
        <Rect x={cx - 26} y={cy - 2.4} width={50} height={4.8} rx={2.4} fill={S.mid} stroke={S.edge} strokeWidth={0.55} />
        <Rect x={cx - 26} y={cy - 2.4} width={50} height={1.6} rx={0.8} fill={S.light} />
        <Rect x={cx - 28} y={cy - 3.2} width={5} height={6.4} rx={1.6} fill={S.light} stroke={S.edge} strokeWidth={0.5} />
        <Rect x={cx + 22} y={cy - 3.2} width={5} height={6.4} rx={1.6} fill={S.dark} stroke={S.edge} strokeWidth={0.5} />
      </G>
      <G transform={`rotate(24 ${cx} ${cy})`}>
        <Path d={`M${cx - 30} ${cy} L${cx - 24} ${cy - 1.8} H${cx + 14} V${cy + 1.8} H${cx - 24} Z`} fill={S.light} stroke={S.edge} strokeWidth={0.55} />
        <Line x1={cx - 24} y1={cy} x2={cx + 13} y2={cy} stroke={S.dark} strokeWidth={0.45} />
        <Path d={`M${cx + 14} ${cy - 5.5} Q${cx + 16} ${cy} ${cx + 14} ${cy + 5.5} L${cx + 16} ${cy + 5.5} Q${cx + 18} ${cy} ${cx + 16} ${cy - 5.5} Z`} fill={S.mid} stroke={S.edge} strokeWidth={0.5} />
        <Rect x={cx + 16} y={cy - 1.6} width={9} height={3.2} rx={1.2} fill={S.dark} stroke={S.edge} strokeWidth={0.45} />
        <Path d={`M${cx + 16} ${cy + 3.5} Q${cx + 22} ${cy + 7} ${cx + 26} ${cy + 1.6}`} stroke={S.mid} strokeWidth={1.1} fill="none" />
        <Circle cx={cx + 26.5} cy={cy} r={1.9} fill={S.mid} stroke={S.edge} strokeWidth={0.45} />
      </G>
    </G>
  );
}

/** Red worsted chevron, point up, as on CAPF sleeves. */
function Chevron({ y }: { y: number }) {
  const w = 33, h = 15, t = 8;
  return (
    <G>
      <Polygon points={`${50 - w},${y + h} 50,${y} ${50 + w},${y + h} ${50 + w},${y + h + t} 50,${y + t} ${50 - w},${y + h + t}`} fill="#D42A22" stroke="#8E1610" strokeWidth={0.6} strokeLinejoin="round" />
      <ChevronLace y={y} w={w} h={h} />
    </G>
  );
}
function ChevronLace({ y, w, h }: { y: number; w: number; h: number }) {
  return <Path d={`M${50 - w + 2} ${y + h + 0.6} L50 ${y + 1.4} L${50 + w - 2} ${y + h + 0.6}`} stroke="#F06A5B" strokeWidth={0.9} fill="none" strokeLinejoin="round" />;
}

/**
 * CAPF rank insignia in vector, so it stays crisp at every size. Officers and SOs wear
 * shoulder boards; HC, Sr Ct and Ct wear sleeve patches. The force's shoulder title
 * (BSF, ITBP, CRPF, SSB or CISF) sits at the foot. `force` defaults to the user's force.
 */
export function Insignia({ rank, size = 64, dim = false, force }: { rank: RankId; size?: number; dim?: boolean; force?: ForceId }) {
  const mine = useGame((s) => s.force);
  const id = useSvgId('ins');
  const s = SPEC[rank];
  const title = forceById(force ?? mine).abbr;

  const devices = s.devices ?? [];
  const top = 36;
  const bottom = s.strip ? 134 : 142;
  const gap = 3;
  const used = devices.reduce((a, d) => a + H[d], 0) + gap * Math.max(0, devices.length - 1);
  // Crowded boards (DIG) shrink their devices to fit, as the real ones are spaced tighter.
  const k = Math.min(1, (bottom - top) / used);
  let y = top + Math.max(0, (bottom - top - used * k) / 2);
  const placed = devices.map((d) => {
    const cy = y + (H[d] * k) / 2;
    y += (H[d] + gap) * k;
    return { d, cy, k: k * SCALE[d] };
  });

  const chev = s.chevrons ?? 0;
  const chevTop = 84 - (chev * 19) / 2;
  const textY = s.kind === 'sleeve' ? 141 : s.strip ? 144 : 157;

  return (
    <Svg width={size} height={size * 1.7} viewBox="0 0 100 170" style={dim ? { opacity: 0.38 } : undefined}>
      <Defs>
        <LinearGradient id={`${id}cloth`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#66784A" />
          <Stop offset="0.55" stopColor="#4F5F36" />
          <Stop offset="1" stopColor="#3B4828" />
        </LinearGradient>
        <Pattern id={`${id}twill`} width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <Line x1="0" y1="0" x2="0" y2="3.2" stroke="#000" strokeOpacity="0.08" strokeWidth="1.2" />
        </Pattern>
        <LinearGradient id={`${id}sheen`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
          <Stop offset="0.3" stopColor="#FFFFFF" stopOpacity="0.09" />
          <Stop offset="0.55" stopColor="#FFFFFF" stopOpacity="0" />
        </LinearGradient>
      </Defs>

      {(() => {
        const shape = s.kind === 'sleeve' ? PATCH : BOARD;
        return (
          <G>
            <Path d={shape} fill="#000" opacity={0.18} transform="translate(0 3)" />
            <Path d={shape} fill={`url(#${id}cloth)`} stroke="#222B16" strokeWidth={1.1} strokeLinejoin="round" />
            <Path d={shape} fill={`url(#${id}twill)`} />
            <Path d={shape} fill="none" stroke="#1A2110" strokeOpacity={0.45} strokeWidth={0.8} strokeDasharray="2.4 1.8" transform="translate(50 86) scale(0.92) translate(-50 -86)" />
            <Path d={shape} fill={`url(#${id}sheen)`} />
          </G>
        );
      })()}

      {Array.from({ length: chev }).map((_, i) => (
        <Chevron key={i} y={chevTop + i * 19} />
      ))}

      {placed.map(({ d, cy, k: sc }, i) => (
        <G key={i} transform={`translate(50 ${cy}) scale(${sc}) translate(-50 ${-cy})`}>
          {d === 'emblem' ? <Emblem cx={50} cy={cy} /> :
            d === 'star' ? <FacetStar cx={50} cy={cy} r={14} metal={S} strokeWidth={0.7} /> :
            d === 'stars2' ? (
              <G>
                <FacetStar cx={34} cy={cy} r={13} metal={S} strokeWidth={0.7} />
                <FacetStar cx={66} cy={cy} r={13} metal={S} strokeWidth={0.7} />
              </G>
            ) : <SwordBaton cx={50} cy={cy} />}
        </G>
      ))}

      {s.strip && (
        <G>
          <Rect x={12} y={149} width={76} height={7.5} fill="#C0272D" />
          <Rect x={12} y={156.5} width={76} height={7.5} fill="#24307A" />
        </G>
      )}

      <SvgText x={50} y={textY} fill={S.mid} stroke={S.edge} strokeWidth={0.3} fontSize={title.length > 3 ? 10.5 : 12} fontWeight="700" letterSpacing={1.6} textAnchor="middle" fontFamily="BarlowCondensed_700Bold, Barlow Condensed, sans-serif">
        {title}
      </SvgText>
    </Svg>
  );
}

