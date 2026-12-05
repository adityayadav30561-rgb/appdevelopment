import React from 'react';
import Svg, { Circle, ClipPath, Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';
import type { Glyph, MedalDef } from '@/data/content';
import { FacetStar, Laurel, METALS, Metal, useSvgId } from './svgParts';

const desaturate = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const gray = 0.3 * r + 0.59 * g + 0.11 * b;
  const v = Math.round(Math.min(255, gray * 0.45 + 215 * 0.55)).toString(16).padStart(2, '0');
  return `#${v}${v}${v}`;
};

/** Glyphs drawn on a 24-unit grid, struck into the medal's centre. */
function GlyphShape({ glyph, fill, stroke }: { glyph: Glyph; fill: string; stroke: string }) {
  switch (glyph) {
    case 'one':
      return <Path d="M8 4h8v2.4h-2.2v11.2H16V20H8v-2.4h2.2V6.4H8z" fill={fill} />;
    case 'chevrons':
      return (
        <G fill={fill}>
          <Path d="M3 9.5 12 4l9 5.5v3L12 7 3 12.5z" />
          <Path d="M3 14.5 12 9l9 5.5v3L12 12 3 17.5z" />
          <Path d="M3 19.5 12 14l9 5.5v3L12 17 3 22.5z" />
        </G>
      );
    case 'reticle':
      return (
        <G stroke={fill} strokeWidth={2.2} fill="none">
          <Circle cx={12} cy={12} r={7} />
          <Path d="M12 2v6M12 16v6M2 12h6M16 12h6" strokeLinecap="round" />
          <Circle cx={12} cy={12} r={1.6} fill={fill} stroke="none" />
        </G>
      );
    case 'bolt':
      return <Path d="M13.5 2 5 13.5h6L9.8 22 19 9.8h-6.2z" fill={fill} />;
    case 'moon':
      return (
        <G fill={fill}>
          <Path d="M15.5 3.2a9 9 0 1 0 5.3 14.3A7.2 7.2 0 0 1 15.5 3.2z" />
          <Path d="m18 3 .7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2z" />
        </G>
      );
    case 'flame':
      return <Path d="M12.5 2c.6 3.6 6.5 6 6.5 12.2A7 7 0 0 1 5 14.5c0-3 1.7-5 3-6.8.2 2 1 3.2 2.3 3.6-.4-3.4.3-6.4 2.2-9.3z" fill={fill} />;
    case 'book':
      return (
        <G fill={fill}>
          <Path d="M2.5 5.5C6 4.3 9 4.6 11.2 6.3v13.6C9 18.4 6 18.1 2.5 19.2z" />
          <Path d="M21.5 5.5c-3.5-1.2-6.5-.9-8.7.8v13.6c2.2-1.5 5.2-1.8 8.7-.7z" />
        </G>
      );
    case 'quill':
      return (
        <G>
          <Path d="M20.5 2.5C13.6 3.6 8.2 9 6.4 16.2l-1.9 5.3 1.9-1.2c1-1.9 2.1-3.2 3.4-4.1 5.4-1.2 9.6-6.6 10.7-13.7z" fill={fill} />
          <Path d="M17.5 5.5 6.2 20" stroke={stroke} strokeWidth={0.9} />
        </G>
      );
    case 'pips':
      return (
        <G>
          <Path d="m6.5 7 1.6 3.4 3.7.4-2.8 2.5.8 3.6-3.3-1.9-3.2 1.9.8-3.6-2.8-2.5 3.7-.4z" fill={fill} />
          <Path d="m17.5 7 1.6 3.4 3.7.4-2.8 2.5.8 3.6-3.3-1.9-3.2 1.9.8-3.6-2.8-2.5 3.7-.4z" fill={fill} />
        </G>
      );
    case 'crest':
      return (
        <G>
          <Path d="m12 4.5 2.1 4.6 5 .5-3.8 3.4 1.1 4.9L12 15.3l-4.4 2.6 1.1-4.9-3.8-3.4 5-.5z" fill={fill} />
          <Path d="M4 13c0 4.5 3.6 8 8 8s8-3.5 8-8" stroke={fill} strokeWidth={1.8} fill="none" strokeLinecap="round" />
        </G>
      );
    case 'laurel':
      return (
        <SvgText x={12} y={18.5} fontSize={17} fontWeight="800" textAnchor="middle" fill={fill} fontFamily="BarlowCondensed_800ExtraBold, Barlow Condensed, serif">
          C
        </SvgText>
      );
    case 'shield':
      return (
        <G>
          <Path d="M12 2.5 20 5.5v6.2c0 5-3.4 8.6-8 10.3-4.6-1.7-8-5.3-8-10.3V5.5z" fill={fill} />
          <Path d="m8 12 3 3 5.5-6" stroke={stroke} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </G>
      );
  }
}

function Body({ shape, m, id }: { shape: MedalDef['shape']; m: Metal; id: string }) {
  const cx = 50, cy = 112;
  const beads = Array.from({ length: 28 }).map((_, i) => {
    const a = (i / 28) * Math.PI * 2;
    return <Circle key={i} cx={cx + 30.5 * Math.cos(a)} cy={cy + 30.5 * Math.sin(a)} r={0.95} fill={m.light} opacity={0.9} />;
  });
  switch (shape) {
    case 'disc':
      return (
        <G>
          <Circle cx={cx} cy={cy + 2} r={35} fill="#000" opacity={0.18} />
          <Circle cx={cx} cy={cy} r={35} fill={`url(#${id}metal)`} stroke={m.edge} strokeWidth={1} />
          <Circle cx={cx} cy={cy} r={33} fill="none" stroke={m.light} strokeWidth={0.8} opacity={0.7} />
          {beads}
          <Circle cx={cx} cy={cy} r={27} fill={`url(#${id}field)`} stroke={m.edge} strokeWidth={0.8} />
        </G>
      );
    case 'star':
      return (
        <G>
          <G opacity={0.18} transform="translate(0 2)">
            <FacetStar cx={cx} cy={cy} r={40} inner={0.62} points={8} metal={{ light: '#000', mid: '#000', dark: '#000', edge: '#000' }} rotate={-90} />
          </G>
          <FacetStar cx={cx} cy={cy} r={40} inner={0.62} points={8} metal={m} rotate={-90} strokeWidth={0.9} />
          <Circle cx={cx} cy={cy} r={20} fill={`url(#${id}metal)`} stroke={m.edge} strokeWidth={0.9} />
          <Circle cx={cx} cy={cy} r={17} fill={`url(#${id}field)`} stroke={m.edge} strokeWidth={0.6} />
        </G>
      );
    case 'cross': {
      // Cross pattée: four flared arms.
      const arm = 'M-7 -14 L-14 -36 Q0 -40 14 -36 L7 -14 Z';
      return (
        <G>
          <G transform={`translate(${cx} ${cy + 2})`} opacity={0.18}>
            {[0, 90, 180, 270].map((r) => <Path key={r} d={arm} fill="#000" transform={`rotate(${r})`} />)}
          </G>
          <G transform={`translate(${cx} ${cy})`}>
            {[0, 90, 180, 270].map((r) => (
              <G key={r} transform={`rotate(${r})`}>
                <Path d={arm} fill={r === 0 || r === 270 ? m.light : m.mid} stroke={m.edge} strokeWidth={0.9} strokeLinejoin="round" />
                <Path d="M0 -15 L0 -37" stroke={m.dark} strokeWidth={0.6} opacity={0.6} />
              </G>
            ))}
            <Circle r={18} fill={`url(#${id}metal)`} stroke={m.edge} strokeWidth={0.9} />
            <Circle r={15} fill={`url(#${id}field)`} stroke={m.edge} strokeWidth={0.6} />
          </G>
        </G>
      );
    }
    case 'shield': {
      const d = 'M50 76 L82 86 V112 C82 132 68 145 50 152 C32 145 18 132 18 112 V86 Z';
      const di = 'M50 83 L76 91 V112 C76 128 65 139 50 145 C35 139 24 128 24 112 V91 Z';
      return (
        <G>
          <Path d={d} fill="#000" opacity={0.18} transform="translate(0 2)" />
          <Path d={d} fill={`url(#${id}metal)`} stroke={m.edge} strokeWidth={1} strokeLinejoin="round" />
          <Path d={di} fill={`url(#${id}field)`} stroke={m.edge} strokeWidth={0.8} strokeLinejoin="round" />
        </G>
      );
    }
  }
}

/** A struck service medal on its ribbon. Locked medals are shown unstruck in pewter grey. */
export function Medal({ def, size = 64, locked = false }: { def: MedalDef; size?: number; locked?: boolean }) {
  const id = useSvgId('med');
  const m = locked ? METALS.locked : METALS[def.tier];
  const stripes = locked ? def.ribbon.map(desaturate) : def.ribbon;
  const w = 36 / stripes.length;
  const glyphScale = def.shape === 'star' || def.shape === 'cross' ? 1.05 : 1.45;
  return (
    <Svg width={size} height={size * 1.6} viewBox="0 0 100 160">
      <Defs>
        <LinearGradient id={`${id}metal`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={m.light} />
          <Stop offset="0.5" stopColor={m.mid} />
          <Stop offset="1" stopColor={m.dark} />
        </LinearGradient>
        <RadialGradient id={`${id}field`} cx="0.4" cy="0.35" r="0.8">
          <Stop offset="0" stopColor={m.mid} />
          <Stop offset="1" stopColor={m.dark} />
        </RadialGradient>
        <LinearGradient id={`${id}fold`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#000" stopOpacity="0.28" />
          <Stop offset="0.35" stopColor="#FFF" stopOpacity="0.14" />
          <Stop offset="0.6" stopColor="#000" stopOpacity="0" />
          <Stop offset="1" stopColor="#000" stopOpacity="0.25" />
        </LinearGradient>
        <ClipPath id={`${id}rib`}>
          <Path d="M32 0 H68 V58 L50 66 L32 58 Z" />
        </ClipPath>
      </Defs>

      {/* ribbon */}
      <G clipPath={`url(#${id}rib)`}>
        {stripes.map((c, i) => <Rect key={i} x={32 + i * w} y={0} width={w + 0.3} height={70} fill={c} />)}
        <Rect x={32} y={0} width={36} height={70} fill={`url(#${id}fold)`} />
        {/* woven texture */}
        {Array.from({ length: 22 }).map((_, i) => <Rect key={i} x={32} y={i * 3} width={36} height={0.6} fill="#000" opacity={0.06} />)}
      </G>
      <Path d="M32 0 H68 V58 L50 66 L32 58 Z" fill="none" stroke="#000" strokeOpacity={0.25} strokeWidth={0.6} />

      {/* suspender and ring */}
      <Rect x={41} y={62} width={18} height={6} rx={2} fill={`url(#${id}metal)`} stroke={m.edge} strokeWidth={0.7} />
      <Circle cx={50} cy={73.5} r={4.6} fill="none" stroke={m.mid} strokeWidth={2.2} />
      <Circle cx={50} cy={73.5} r={4.6} fill="none" stroke={m.edge} strokeWidth={0.5} />

      <Body shape={def.shape} m={m} id={id} />

      {/* struck glyph: a dark recess, then the raised face */}
      <G transform={`translate(${50 - 12 * glyphScale} ${112 - 12 * glyphScale}) scale(${glyphScale})`}>
        <G transform="translate(0.5 0.7)" opacity={0.55}>
          <GlyphShape glyph={def.glyph} fill={m.edge} stroke={m.edge} />
        </G>
        <GlyphShape glyph={def.glyph} fill={m.light} stroke={m.dark} />
      </G>

      {def.glyph === 'laurel' && <Laurel cx={50} cy={112} r={21} metal={m} leaves={6} leaf={0.9} />}

      {locked && (
        <G>
          <Circle cx={76} cy={140} r={11} fill="#3D4236" stroke="#FFFFFF" strokeWidth={2} />
          <Rect x={71} y={139} width={10} height={7.5} rx={1.6} fill="#FFFFFF" />
          <Path d="M73.2 139v-2.4a2.8 2.8 0 0 1 5.6 0V139" stroke="#FFFFFF" strokeWidth={1.6} fill="none" />
        </G>
      )}
    </Svg>
  );
}

/** A ribbon bar for the profile's ribbon rack. */
export function RibbonBar({ def, width = 44, locked = false }: { def: MedalDef; width?: number; locked?: boolean }) {
  const h = width * 0.3;
  const stripes = locked ? def.ribbon.map(desaturate) : def.ribbon;
  const w = 100 / stripes.length;
  return (
    <Svg width={width} height={h} viewBox="0 0 100 30">
      {stripes.map((c, i) => <Rect key={i} x={i * w} y={0} width={w + 0.5} height={30} fill={c} />)}
      <Rect x={0} y={0} width={100} height={30} fill="none" stroke="#000" strokeOpacity={0.3} strokeWidth={2} />
      <Rect x={0} y={0} width={100} height={9} fill="#FFF" opacity={0.12} />
      {locked && <Rect x={0} y={0} width={100} height={30} fill="#F3F1EA" opacity={0.55} />}
    </Svg>
  );
}
