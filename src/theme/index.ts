import { Platform, TextStyle, ViewStyle } from 'react-native';

/**
 * Vardi design tokens.
 * Olive is the force, brass is progress, red and navy come from the CAPF ribbon,
 * and red always marks the rival.
 */
export const C = {
  bg: '#F3F1EA',
  surface: '#FFFFFF',
  surfaceAlt: '#ECE9DF',
  line: '#E0DCCD',
  lineStrong: '#C9C3AE',
  ink: '#1A1E15',
  inkSoft: '#3D4236',
  muted: '#6B6F61',
  faint: '#9A9C8F',

  olive: '#3B4A2A',
  oliveDeep: '#232C19',
  oliveNight: '#181E12',
  oliveMid: '#56683D',
  oliveSoft: '#E5E9D7',

  brass: '#B88A2C',
  brassBright: '#E0B84E',
  brassSoft: '#F6EDD3',

  red: '#B3362B',
  redSoft: '#F6E0DC',
  navy: '#1E3560',
  navySoft: '#DDE3EF',
  green: '#2E7D3A',
  greenSoft: '#DCEEDB',
  white: '#FFFFFF',
};

export const F = {
  display: 'BarlowCondensed_800ExtraBold',
  displayBold: 'BarlowCondensed_700Bold',
  displaySemi: 'BarlowCondensed_600SemiBold',
  // Body text uses the platform's own typeface (SF on iPhone, Roboto on Android) so it reads native.
  body: Platform.select({ web: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', default: undefined }),
};

export const R = { sm: 10, md: 14, lg: 20, xl: 26, pill: 999 };

export const shadow = (level: 1 | 2 | 3 = 1): ViewStyle =>
  Platform.select<ViewStyle>({
    web: {
      boxShadow:
        level === 1
          ? '0 1px 2px rgba(26,30,21,0.06), 0 2px 8px rgba(26,30,21,0.05)'
          : level === 2
            ? '0 2px 4px rgba(26,30,21,0.06), 0 8px 24px rgba(26,30,21,0.08)'
            : '0 8px 16px rgba(26,30,21,0.10), 0 24px 48px rgba(26,30,21,0.14)',
    } as ViewStyle,
    default: {
      shadowColor: '#1A1E15',
      shadowOpacity: level === 1 ? 0.06 : level === 2 ? 0.1 : 0.16,
      shadowRadius: level === 1 ? 6 : level === 2 ? 14 : 28,
      shadowOffset: { width: 0, height: level * 2 },
      elevation: level * 2,
    },
  })!;

export const type = {
  hero: { fontFamily: F.display, fontSize: 40, lineHeight: 40, letterSpacing: 0.2, color: C.ink, textTransform: 'uppercase' },
  h1: { fontFamily: F.display, fontSize: 32, lineHeight: 34, color: C.ink, textTransform: 'uppercase' },
  h2: { fontFamily: F.display, fontSize: 24, lineHeight: 26, color: C.ink, textTransform: 'uppercase' },
  h3: { fontFamily: F.displayBold, fontSize: 19, lineHeight: 22, color: C.ink, textTransform: 'uppercase', letterSpacing: 0.3 },
  num: { fontFamily: F.display, fontVariant: ['tabular-nums'], color: C.ink },
  title: { fontFamily: F.body, fontSize: 16, fontWeight: '700', color: C.ink },
  body: { fontFamily: F.body, fontSize: 15, lineHeight: 21, color: C.inkSoft },
  small: { fontFamily: F.body, fontSize: 13, lineHeight: 18, color: C.muted },
  label: { fontFamily: F.body, fontSize: 11, fontWeight: '800', letterSpacing: 1.2, color: C.muted, textTransform: 'uppercase' },
} satisfies Record<string, TextStyle>;
