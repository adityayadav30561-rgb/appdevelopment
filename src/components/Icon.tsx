import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

export type IconName =
  | 'base' | 'academy' | 'duel' | 'ranks' | 'profile' | 'back' | 'close' | 'lock' | 'play' | 'check'
  | 'flame' | 'bolt' | 'clock' | 'star' | 'chevron' | 'users' | 'shield' | 'target' | 'x' | 'gear'
  | 'trophy' | 'book' | 'share' | 'signal' | 'drill' | 'video' | 'mock' | 'plus' | 'medal' | 'download' | 'pdf';

const P: Record<IconName, string> = {
  base: 'M4 20V10.5l8-6 8 6V20M9.5 20v-5.5h5V20M3 20h18',
  academy: 'M3 7.5 12 4l9 3.5-9 3.5-9-3.5Zm3.5 1.4v4.6c0 1.6 2.5 3 5.5 3s5.5-1.4 5.5-3V8.9M21 7.5v5',
  duel: 'M5 4l7.5 7.5M5 4v3.5M5 4h3.5M19 4l-7.5 7.5M19 4v3.5M19 4h-3.5M7 14.5l2.5 2.5M4.5 19.5 8 16M17 14.5l-2.5 2.5M19.5 19.5 16 16',
  ranks: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4.5a2.5 2.5 0 0 0 2.6 3.6M17 6h2.5a2.5 2.5 0 0 1-2.6 3.6',
  profile: 'M4 20c.8-3.6 4-5.5 8-5.5s7.2 1.9 8 5.5M12 11.5a3.75 3.75 0 1 0 0-7.5 3.75 3.75 0 0 0 0 7.5Z',
  back: 'M15 5l-7 7 7 7',
  close: 'M6 6l12 12M18 6 6 18',
  x: 'M6 6l12 12M18 6 6 18',
  lock: 'M6.5 10.5h11v9h-11zM8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5',
  play: 'M8 5.5v13l10.5-6.5z',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  flame: 'M12.5 3c.6 3.6 6 5.7 6 11.2a6.5 6.5 0 0 1-13 .3c0-2.9 1.6-4.8 2.8-6.5.2 1.9 1 3 2.2 3.4-.4-3.2.3-5.8 2-8.4Z',
  bolt: 'M13 3 5.5 13.5H11L10 21l8-10.5h-5.5z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3.5 2',
  star: 'm12 3.5 2.6 5.4 5.9.7-4.4 4 1.2 5.9-5.3-3-5.3 3 1.2-5.9-4.4-4 5.9-.7z',
  chevron: 'M9 5l7 7-7 7',
  users: 'M3 19.5c.6-2.8 3-4.5 6-4.5s5.4 1.7 6 4.5M9 12a3.25 3.25 0 1 0 0-6.5A3.25 3.25 0 0 0 9 12ZM15.5 5.6a3.25 3.25 0 0 1 0 6.3M17 15.2c2 .5 3.5 2 4 4.3',
  shield: 'M12 3 19.5 6v5.6c0 4.6-3.2 8-7.5 9.4-4.3-1.4-7.5-4.8-7.5-9.4V6z',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM12 12h.01',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.4 2.6a7 7 0 0 0-2 1.2l-2.5-1-2 3.4 2 1.6a7 7 0 0 0 0 2.4l-2 1.6 2 3.4 2.5-1a7 7 0 0 0 2 1.2L10 21h4l.4-2.6a7 7 0 0 0 2-1.2l2.5 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2Z',
  trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z',
  book: 'M4 5.5c2.8-1 5.6-.8 8 .8 2.4-1.6 5.2-1.8 8-.8V19c-2.8-1-5.6-.8-8 .8-2.4-1.6-5.2-1.8-8-.8V5.5ZM12 6.3v13.5',
  download: 'M12 3.5V15M7.5 10.5 12 15l4.5-4.5M5 19.5h14',
  pdf: 'M6 3.5h8l4 4V20.5H6ZM14 3.5v4h4M9 12.5h6M9 16h6',
  share: 'M12 15V3.5M7.5 8 12 3.5 16.5 8M5 12.5V20h14v-7.5',
  signal: 'M4 18h.01M8 18v-4M12 18V10M16 18V6M20 18V3',
  drill: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM8.5 12.5l2.5 2.5 4.5-5',
  video: 'M4 6.5h11v11H4zM15 10.5l5-3v9l-5-3',
  mock: 'M7 3.5h10v17H7zM10 8h4M10 12h4M10 16h2',
  plus: 'M12 5v14M5 12h14',
  medal: 'M8 3h8l-2 6h-4L8 3ZM12 21a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11Z',
};

const FILLED: Partial<Record<IconName, boolean>> = { play: true, flame: true, bolt: true, star: true };

export function Icon({ name, size = 22, color = '#1A1E15', strokeWidth = 2, filled }: { name: IconName; size?: number; color?: string; strokeWidth?: number; filled?: boolean }) {
  const fill = filled ?? FILLED[name];
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={P[name]} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" fill={fill ? color : 'none'} />
      {name === 'target' && <Circle cx={12} cy={12} r={1.4} fill={color} />}
    </Svg>
  );
}
