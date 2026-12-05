export type ForceId = 'bsf' | 'itbp' | 'crpf' | 'ssb' | 'cisf';

export type Force = { id: ForceId; abbr: string; name: string; role: string; accent: string };

/** The five CAPFs an Assistant Commandant can join. The abbreviation is the board's shoulder title. */
export const FORCES: Force[] = [
  { id: 'bsf', abbr: 'BSF', name: 'Border Security Force', role: 'Guards the Pakistan and Bangladesh borders', accent: '#2E5E8C' },
  { id: 'itbp', abbr: 'ITBP', name: 'Indo-Tibetan Border Police', role: 'Holds the high Himalayan border with China', accent: '#3F7A5A' },
  { id: 'crpf', abbr: 'CRPF', name: 'Central Reserve Police Force', role: 'Internal security and counter-insurgency', accent: '#8C3B2E' },
  { id: 'ssb', abbr: 'SSB', name: 'Sashastra Seema Bal', role: 'Guards the Nepal and Bhutan borders', accent: '#6A4C8C' },
  { id: 'cisf', abbr: 'CISF', name: 'Central Industrial Security Force', role: 'Secures airports, ports and plants', accent: '#B07A1E' },
];

export const forceById = (id: ForceId | string | null | undefined) => FORCES.find((f) => f.id === id) ?? FORCES[0];
