import React from 'react';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Pattern, Polygon, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';
import type { RankId } from '@/data/ranks';
import { FacetStar, Laurel, METALS, useSvgId } from './svgParts';

const B = METALS.brass;

type Spec = { chevrons?: number; stars?: number; strip?: boolean; crest?: boolean; sword?: boolean; piping?: 'none' | 'brass' | 'senior' };

const SPEC: Record<RankId, Spec> = {
  ct: {},
  sct: { chevrons: 1 },
  hc: { chevrons: 3 },
  asi: { stars: 1, strip: true },
  si: { stars: 2, strip: true },
  insp: { stars: 3, strip: true },
  ac: { stars: 3, piping: 'brass' },
  dc: { crest: true, piping: 'brass' },
  tic: { crest: true, stars: 1, piping: 'brass' },
  comdt: { crest: true, stars: 2, piping: 'brass' },
  dig: { crest: true, stars: 3, piping: 'senior' },
  ig: { stars: 1, sword: true, piping: 'senior' },
  dg: { crest: true, stars: 1, sword: true, piping: 'senior' },
};

// Shoulder board: a pointed end towards the collar, square at the sleeve.
const BOARD = 'M14 158 V46 C14 33 30 17 50 8 C70 17 86 33 86 46 V158 Q86 163 81 163 H19 Q14 163 14 158 Z';
const INNER = 'M19.5 156 V47.5 C19.5 36.5 33 22.5 50 14.6 C67 22.5 80.5 36.5 80.5 47.5 V156 Z';

function Chevron({ y }: { y: number }) {
  const t = 6.5;
  return (
    <G>
      <Polygon points={`24,${y} 50,${y + 14} 76,${y} 76,${y + t} 50,${y + 14 + t} 24,${y + t}`} fill={B.mid} stroke={B.edge} strokeWidth={0.7} strokeLinejoin="round" />
      {/* gold-lace weave */}
      <Polygon points={`26,${y + 1.6} 50,${y + 14.6} 74,${y + 1.6}`} fill="none" stroke={B.light} strokeWidth={1.1} strokeLinejoin="round" />
      <Polygon points={`26,${y + t - 1.4} 50,${y + 14 + t - 1.4} 74,${y + t - 1.4}`} fill="none" stroke={B.dark} strokeWidth={0.8} strokeLinejoin="round" />
    </G>
  );
}

function SwordBaton({ cx, cy }: { cx: number; cy: number }) {
  return (
    <G>
      {/* baton */}
      <G transform={`rotate(-38 ${cx} ${cy})`}>
        <Rect x={cx - 2.6} y={cy - 19} width={5.2} height={38} rx={2.6} fill={B.mid} stroke={B.edge} strokeWidth={0.6} />
        <Rect x={cx - 3.4} y={cy - 19} width={6.8} height={4} rx={1.4} fill={B.light} stroke={B.edge} strokeWidth={0.5} />
        <Rect x={cx - 3.4} y={cy + 15} width={6.8} height={4} rx={1.4} fill={B.dark} stroke={B.edge} strokeWidth={0.5} />
      </G>
      {/* sword */}
      <G transform={`rotate(38 ${cx} ${cy})`}>
        <Path d={`M${cx - 1.6} ${cy - 13} L${cx} ${cy - 21} L${cx + 1.6} ${cy - 13} V${cy + 11} H${cx - 1.6} Z`} fill={B.light} stroke={B.edge} strokeWidth={0.6} />
        <Line x1={cx} y1={cy - 19} x2={cx} y2={cy + 10} stroke={B.dark} strokeWidth={0.5} />
        <Rect x={cx - 6} y={cy + 10.5} width={12} height={2.6} rx={1.2} fill={B.mid} stroke={B.edge} strokeWidth={0.5} />
        <Rect x={cx - 1.4} y={cy + 13} width={2.8} height={6} fill={B.dark} stroke={B.edge} strokeWidth={0.4} />
        <Circle cx={cx} cy={cy + 20.5} r={1.9} fill={B.mid} stroke={B.edge} strokeWidth={0.5} />
      </G>
    </G>
  );
}

function Crest({ cx, cy }: { cx: number; cy: number }) {
  return (
    <G>
      <Laurel cx={cx} cy={cy} r={14.5} metal={B} leaves={6} leaf={1.1} />
      <FacetStar cx={cx} cy={cy} r={9} metal={B} />
      <Circle cx={cx} cy={cy} r={1.2} fill={B.edge} />
    </G>
  );
}

/** Original shoulder-board insignia, drawn in vector so it stays crisp at every size. */
export function Insignia({ rank, size = 64, dim = false }: { rank: RankId; size?: number; dim?: boolean }) {
  const id = useSvgId('ins');
  const s = SPEC[rank];
  const gazetted = s.piping && s.piping !== 'none';

  // Stack the devices from the button down to the strip.
  const items: { kind: 'crest' | 'star' | 'sword'; h: number }[] = [];
  if (s.crest) items.push({ kind: 'crest', h: 33 });
  for (let i = 0; i < (s.stars ?? 0); i++) items.push({ kind: 'star', h: s.crest || s.sword ? 21 : 24 });
  if (s.sword) items.push({ kind: 'sword', h: 40 });
  const top = 42;
  const bottom = s.strip ? 124 : 134;
  const used = items.reduce((a, b) => a + b.h, 0);
  let y = top + Math.max(0, (bottom - top - used) / 2);
  const placed = items.map((it) => {
    const cy = y + it.h / 2;
    y += it.h;
    return { ...it, cy };
  });

  const chevCount = s.chevrons ?? 0;
  const chevTop = 80 - (chevCount - 1) * 8;

  return (
    <Svg width={size} height={size * 1.7} viewBox="0 0 100 170" style={dim ? { opacity: 0.38 } : undefined}>
      <Defs>
        <LinearGradient id={`${id}cloth`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={gazetted ? '#5C6E40' : '#617344'} />
          <Stop offset="0.55" stopColor={gazetted ? '#46552F' : '#4C5C33'} />
          <Stop offset="1" stopColor={gazetted ? '#34401F' : '#3A4727'} />
        </LinearGradient>
        <Pattern id={`${id}twill`} width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <Line x1="0" y1="0" x2="0" y2="3.2" stroke="#000" strokeOpacity="0.09" strokeWidth="1.2" />
        </Pattern>
        <RadialGradient id={`${id}btn`} cx="0.38" cy="0.32" r="0.75">
          <Stop offset="0" stopColor={B.light} />
          <Stop offset="0.6" stopColor={B.mid} />
          <Stop offset="1" stopColor={B.dark} />
        </RadialGradient>
        <LinearGradient id={`${id}sheen`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
          <Stop offset="0.3" stopColor="#FFFFFF" stopOpacity="0.10" />
          <Stop offset="0.55" stopColor="#FFFFFF" stopOpacity="0" />
        </LinearGradient>
      </Defs>

      {/* drop shadow */}
      <Path d={BOARD} fill="#000" opacity={0.18} transform="translate(0 3)" />
      <Path d={BOARD} fill={`url(#${id}cloth)`} stroke="#1E2613" strokeWidth={1.2} />
      <Path d={BOARD} fill={`url(#${id}twill)`} />
      {s.piping === 'senior' && <Path d={BOARD} fill="none" stroke="#B3362B" strokeWidth={5} transform="translate(50 85) scale(0.93) translate(-50 -85)" />}
      {gazetted && <Path d={BOARD} fill="none" stroke={B.mid} strokeWidth={2.4} transform="translate(50 85) scale(0.965) translate(-50 -85)" />}
      <Path d={INNER} fill="none" stroke="#1A2110" strokeOpacity={0.55} strokeWidth={0.9} strokeDasharray="2.4 1.8" />
      <Path d={BOARD} fill={`url(#${id}sheen)`} />

      {/* button */}
      <Circle cx={50} cy={29} r={7} fill={`url(#${id}btn)`} stroke={B.edge} strokeWidth={0.8} />
      <Circle cx={50} cy={29} r={4.4} fill="none" stroke={B.dark} strokeWidth={0.7} />
      <Circle cx={48} cy={27} r={1.3} fill="#FFF8DC" opacity={0.85} />

      {Array.from({ length: chevCount }).map((_, i) => (
        <Chevron key={i} y={chevTop + i * 16} />
      ))}

      {placed.map((it, i) =>
        it.kind === 'crest' ? <Crest key={i} cx={50} cy={it.cy} /> :
        it.kind === 'star' ? <FacetStar key={i} cx={50} cy={it.cy} r={10.5} metal={B} /> :
        <SwordBaton key={i} cx={50} cy={it.cy} />,
      )}

      {s.strip && (
        <G>
          <Rect x={20} y={130} width={60} height={4.5} fill="#B3362B" />
          <Rect x={20} y={134.5} width={60} height={4.5} fill="#1E3560" />
          <Rect x={20} y={130} width={60} height={9} fill="none" stroke="#141A0C" strokeWidth={0.6} />
        </G>
      )}

      {/* shoulder title */}
      <SvgText x={50} y={154} fill={B.mid} stroke={B.edge} strokeWidth={0.25} fontSize={10} fontWeight="700" letterSpacing={2.2} textAnchor="middle" fontFamily="BarlowCondensed_700Bold, Barlow Condensed, sans-serif">
        VARDI
      </SvgText>
    </Svg>
  );
}
