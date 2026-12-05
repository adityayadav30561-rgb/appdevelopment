import type { TopicId } from './questions';

export type Lesson = { id: string; title: string; kind: 'video' | 'drill' | 'mock'; mins: number; preview?: boolean };
export type Course = {
  id: string;
  code: string;
  exam: string;
  title: string;
  blurb: string;
  instructor: string;
  price: number; // 0 = free (INR)
  mrp?: number;
  rating: number;
  learners: number;
  topic: TopicId;
  cover: [string, string]; // gradient
  ink: string;
  lessons: Lesson[];
  featured?: boolean;
};

const L = (id: string, title: string, kind: Lesson['kind'], mins: number, preview?: boolean): Lesson => ({ id, title, kind, mins, preview });

/** Sample catalogue for the demo. Titles, prices and instructors are placeholders. */
export const COURSES: Course[] = [
  {
    id: 'ac-paper2', code: 'P2', exam: 'CAPF Assistant Commandant', title: 'Paper II Mastery',
    blurb: 'Essay, précis and comprehension for UPSC CAPF (AC) Paper II, with a mock every week.',
    instructor: 'Maj. (Retd.) A. Verma', price: 1499, mrp: 2999, rating: 4.8, learners: 3120, topic: 'english',
    cover: ['#232C19', '#3B4A2A'], ink: '#E0B84E', featured: true,
    lessons: [
      L('p2-1', 'How Paper II is marked', 'video', 12, true),
      L('p2-2', 'Structuring a 300-word essay', 'video', 18),
      L('p2-3', 'Essay drill: internal security', 'drill', 10),
      L('p2-4', 'Précis in five steps', 'video', 15),
      L('p2-5', 'Comprehension under time', 'drill', 12),
      L('p2-6', 'Full Paper II mock', 'mock', 45),
    ],
  },
  {
    id: 'reasoning', code: 'RD', exam: 'All CAPF exams', title: 'Reasoning Drills',
    blurb: 'Coding-decoding, series, blood relations and directions. Short lessons, then drills.',
    instructor: 'Vardi Faculty', price: 0, rating: 4.7, learners: 18400, topic: 'reasoning',
    cover: ['#E5E9D7', '#CFD7B5'], ink: '#3B4A2A',
    lessons: [
      L('rd-1', 'Coding and decoding', 'video', 9, true),
      L('rd-2', 'Number and letter series', 'video', 11, true),
      L('rd-3', 'Series drill', 'drill', 8, true),
      L('rd-4', 'Blood relations', 'video', 10, true),
      L('rd-5', 'Directions and distance', 'video', 9, true),
      L('rd-6', 'Mixed reasoning drill', 'drill', 10, true),
    ],
  },
  {
    id: 'gd-complete', code: 'GD', exam: 'SSC GD Constable', title: 'GD Constable Complete Prep',
    blurb: 'Reasoning, GK, Maths and Hindi/English, mapped to the latest SSC GD pattern.',
    instructor: 'Insp. (Retd.) R. Sharma', price: 799, mrp: 1599, rating: 4.6, learners: 9050, topic: 'quant',
    cover: ['#1E3560', '#2D4C86'], ink: '#F6EDD3',
    lessons: [
      L('gd-1', 'Exam pattern and plan', 'video', 8, true),
      L('gd-2', 'Number system basics', 'video', 16),
      L('gd-3', 'Percentages and averages', 'video', 14),
      L('gd-4', 'Maths drill', 'drill', 10),
      L('gd-5', 'Static GK capsule', 'video', 20),
      L('gd-6', 'Full-length GD mock', 'mock', 60),
    ],
  },
  {
    id: 'ga-daily', code: 'GA', exam: 'All CAPF exams', title: 'General Awareness Daily',
    blurb: 'Current affairs, polity and defence news in ten-minute daily capsules.',
    instructor: 'Vardi Faculty', price: 0, rating: 4.5, learners: 12700, topic: 'gk',
    cover: ['#DDE3EF', '#C3CFE6'], ink: '#1E3560',
    lessons: [
      L('ga-1', 'Know your forces: CAPF at a glance', 'video', 10, true),
      L('ga-2', 'Constitution basics', 'video', 12, true),
      L('ga-3', 'Polity drill', 'drill', 8, true),
      L('ga-4', 'Gallantry awards', 'video', 7, true),
    ],
  },
  {
    id: 'ac-paper1', code: 'P1', exam: 'CAPF Assistant Commandant', title: 'Paper I: General Ability',
    blurb: 'History, polity, economy, science and current events for Paper I.',
    instructor: 'Dr. S. Iyer', price: 1299, mrp: 2499, rating: 4.7, learners: 4410, topic: 'gk',
    cover: ['#7E2A21', '#B3362B'], ink: '#F6EDD3',
    lessons: [
      L('p1-1', 'Reading the syllabus', 'video', 10, true),
      L('p1-2', 'Modern Indian history', 'video', 22),
      L('p1-3', 'Polity: rights and duties', 'video', 18),
      L('p1-4', 'Paper I drill', 'drill', 12),
      L('p1-5', 'Full Paper I mock', 'mock', 60),
    ],
  },
  {
    id: 'pet', code: 'PT', exam: 'PET / PST', title: 'Physical Efficiency Test Plan',
    blurb: 'A twelve-week running plan with height, chest and race standards for every force.',
    instructor: 'Vardi Faculty', price: 0, rating: 4.6, learners: 7600, topic: 'reasoning',
    cover: ['#F6EDD3', '#EAD8A6'], ink: '#7A5408',
    lessons: [
      L('pt-1', 'Standards by force', 'video', 9, true),
      L('pt-2', 'Week 1 to 4: base building', 'video', 12, true),
      L('pt-3', 'Week 5 to 8: speed work', 'video', 12, true),
    ],
  },
];

export const courseById = (id: string) => COURSES.find((c) => c.id === id);
export const inr = (n: number) => (n === 0 ? 'Free' : `₹${n.toLocaleString('en-IN')}`);

export type MedalShape = 'disc' | 'star' | 'cross' | 'shield';
export type MedalTier = 'bronze' | 'silver' | 'gold';
export type Glyph = 'one' | 'chevrons' | 'reticle' | 'bolt' | 'moon' | 'flame' | 'book' | 'quill' | 'pips' | 'crest' | 'laurel' | 'shield';
export type MedalDef = {
  id: string;
  name: string;
  how: string;
  tier: MedalTier;
  shape: MedalShape;
  glyph: Glyph;
  ribbon: string[]; // stripes, left to right
};

export const MEDALS: MedalDef[] = [
  { id: 'first', name: 'First Blood', how: 'Win your first duel', tier: 'bronze', shape: 'disc', glyph: 'one', ribbon: ['#B3362B', '#F6EDD3', '#B3362B'] },
  { id: 'hattrick', name: 'Hat-trick', how: 'Win 3 duels in a row', tier: 'silver', shape: 'cross', glyph: 'chevrons', ribbon: ['#1E3560', '#B3362B', '#1E3560', '#B3362B', '#1E3560'] },
  { id: 'sharp', name: 'Sharpshooter', how: '10 / 10 correct in one duel', tier: 'gold', shape: 'star', glyph: 'reticle', ribbon: ['#3B4A2A', '#E0B84E', '#3B4A2A'] },
  { id: 'bolt', name: 'Lightning Reflex', how: 'Answer correctly in under 3 s', tier: 'bronze', shape: 'disc', glyph: 'bolt', ribbon: ['#E0B84E', '#1E3560', '#E0B84E'] },
  { id: 'night', name: 'Night Patrol', how: 'Win a duel after 11 PM', tier: 'silver', shape: 'disc', glyph: 'moon', ribbon: ['#181E12', '#1E3560', '#DDE3EF', '#1E3560', '#181E12'] },
  { id: 'iron', name: 'Iron Will', how: 'Keep a 7-day streak', tier: 'silver', shape: 'shield', glyph: 'flame', ribbon: ['#B3362B', '#E0B84E', '#B3362B', '#E0B84E', '#B3362B'] },
  { id: 'book', name: 'Bookworm', how: 'Finish 5 lessons', tier: 'bronze', shape: 'shield', glyph: 'book', ribbon: ['#56683D', '#F6EDD3', '#56683D'] },
  { id: 'scholar', name: 'Scholar', how: 'Complete a full course', tier: 'gold', shape: 'cross', glyph: 'quill', ribbon: ['#1E3560', '#F6EDD3', '#1E3560'] },
  { id: 'gaz', name: 'Gazetted', how: 'Reach Assistant Commandant', tier: 'gold', shape: 'star', glyph: 'pips', ribbon: ['#B3362B', '#1E3560'] },
  { id: 'brass', name: 'Top Brass', how: 'Reach Director General', tier: 'gold', shape: 'star', glyph: 'crest', ribbon: ['#E0B84E', '#B3362B', '#E0B84E'] },
  { id: 'cent', name: 'Centurion', how: 'Play 100 duels', tier: 'gold', shape: 'disc', glyph: 'laurel', ribbon: ['#3B4A2A', '#B3362B', '#F6EDD3', '#B3362B', '#3B4A2A'] },
  { id: 'unbroken', name: 'Unbroken', how: 'Keep a 30-day streak', tier: 'gold', shape: 'shield', glyph: 'shield', ribbon: ['#232C19', '#E0B84E', '#B3362B', '#E0B84E', '#232C19'] },
];

export const medalById = (id: string) => MEDALS.find((m) => m.id === id)!;

/** Sample aspirants for the leaderboard and for training opponents. */
export const ASPIRANTS: { name: string; state: string; xp: number; week: number }[] = [
  { name: 'Ananya Rathore', state: 'Rajasthan', xp: 48210, week: 2140 },
  { name: 'Vikram Singh', state: 'Punjab', xp: 43980, week: 1980 },
  { name: 'Mohd. Arif', state: 'Uttar Pradesh', xp: 39120, week: 2310 },
  { name: 'Lalremruati', state: 'Mizoram', xp: 31750, week: 1650 },
  { name: 'Prakash Yadav', state: 'Bihar', xp: 27400, week: 1720 },
  { name: 'Sneha Patil', state: 'Maharashtra', xp: 22950, week: 1490 },
  { name: 'Tenzing Bhutia', state: 'Sikkim', xp: 19880, week: 1210 },
  { name: 'Harpreet Kaur', state: 'Haryana', xp: 16400, week: 1380 },
  { name: 'Arjun Nair', state: 'Kerala', xp: 13120, week: 1110 },
  { name: 'Deepak Meena', state: 'Rajasthan', xp: 11050, week: 980 },
  { name: 'Kavya Reddy', state: 'Telangana', xp: 9380, week: 1040 },
  { name: 'Akash Thakur', state: 'Himachal Pradesh', xp: 8650, week: 920 },
  { name: 'Priya Sharma', state: 'Delhi', xp: 7210, week: 860 },
  { name: 'Rohit Gurjar', state: 'Madhya Pradesh', xp: 5980, week: 610 },
  { name: 'Imran Khan', state: 'Jammu & Kashmir', xp: 4720, week: 740 },
  { name: 'Sunita Kumari', state: 'Jharkhand', xp: 3390, week: 560 },
  { name: 'Manish Joshi', state: 'Uttarakhand', xp: 2410, week: 480 },
  { name: 'Bikash Das', state: 'Assam', xp: 1720, week: 390 },
  { name: 'Pooja Chauhan', state: 'Gujarat', xp: 980, week: 260 },
  { name: 'Rahul Verma', state: 'Chhattisgarh', xp: 540, week: 180 },
];

export const EXAMS = ['CAPF AC (UPSC)', 'SSC GD Constable', 'SSC CPO (SI)', 'BSF / CRPF Head Constable', 'Not sure yet'];
