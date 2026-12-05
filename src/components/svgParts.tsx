import React from 'react';
import { Ellipse, G, Path, Polygon } from 'react-native-svg';

/** SVG ids must be safe in url(#…) references on the web. */
export function useSvgId(prefix: string) {
  const raw = React.useId();
  return `${prefix}${raw.replace(/[^a-zA-Z0-9]/g, '')}`;
}

export type Metal = { light: string; mid: string; dark: string; edge: string };

export const METALS: Record<'brass' | 'bronze' | 'silver' | 'gold' | 'locked', Metal> = {
  brass: { light: '#F6DD86', mid: '#D7AE45', dark: '#A27A22', edge: '#6B4C10' },
  bronze: { light: '#EDC092', mid: '#C27F45', dark: '#82502A', edge: '#55331A' },
  silver: { light: '#FAFBFC', mid: '#C9CED4', dark: '#858E97', edge: '#59616A' },
  gold: { light: '#FCE9A6', mid: '#E2B94C', dark: '#A27821', edge: '#6E4E10' },
  locked: { light: '#EEEBE2', mid: '#D3CFC2', dark: '#AAA698', edge: '#8A8677' },
};

const pt = (cx: number, cy: number, r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
};

/**
 * A cut-metal star: every point is split into a lit and a shaded facet, the way a
 * stamped brass pip catches light. `points` 5 for rank pips, 8 for medal stars.
 */
export function FacetStar({ cx, cy, r, inner = 0.42, points = 5, metal, rotate = -90, strokeWidth = 0.6 }: {
  cx: number; cy: number; r: number; inner?: number; points?: number; metal: Metal; rotate?: number; strokeWidth?: number;
}) {
  const step = 360 / points;
  const facets: React.ReactNode[] = [];
  const outline: string[] = [];
  for (let k = 0; k < points; k++) {
    const a = rotate + k * step;
    const [ox, oy] = pt(cx, cy, r, a);
    const [ix1, iy1] = pt(cx, cy, r * inner, a - step / 2);
    const [ix2, iy2] = pt(cx, cy, r * inner, a + step / 2);
    // Light falls from the upper left: facets facing it are lit.
    const leftLit = Math.cos(((a - step / 4 + 135) * Math.PI) / 180) > 0;
    facets.push(
      <Polygon key={`a${k}`} points={`${cx},${cy} ${ix1},${iy1} ${ox},${oy}`} fill={leftLit ? metal.light : metal.mid} />,
      <Polygon key={`b${k}`} points={`${cx},${cy} ${ox},${oy} ${ix2},${iy2}`} fill={leftLit ? metal.mid : metal.dark} />,
    );
    outline.push(`${ix1},${iy1}`, `${ox},${oy}`);
  }
  return (
    <G>
      {facets}
      <Polygon points={outline.join(' ')} fill="none" stroke={metal.edge} strokeWidth={strokeWidth} strokeLinejoin="round" />
    </G>
  );
}

/** Laurel wreath of paired leaves, open at the top, tied at the bottom. */
export function Laurel({ cx, cy, r, metal, leaves = 7, leaf = 1 }: { cx: number; cy: number; r: number; metal: Metal; leaves?: number; leaf?: number }) {
  const out: React.ReactNode[] = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < leaves; i++) {
      const deg = 90 + side * (22 + i * (128 / leaves)); // from bottom round to the top
      const [x, y] = pt(cx, cy, r, deg);
      const tangent = deg + side * 90 + side * -28;
      out.push(
        <Ellipse key={`${side}-${i}`} cx={x} cy={y} rx={3.1 * leaf} ry={1.35 * leaf} fill={i % 2 ? metal.mid : metal.light}
          stroke={metal.edge} strokeWidth={0.4} transform={`rotate(${tangent} ${x} ${y})`} />,
      );
    }
  }
  const [bx, by] = pt(cx, cy, r, 90);
  out.push(<Path key="tie" d={`M${bx - 3.5} ${by + 1.5} L${bx} ${by - 1} L${bx + 3.5} ${by + 1.5}`} stroke={metal.dark} strokeWidth={1.2} fill="none" strokeLinecap="round" />);
  return <G>{out}</G>;
}
