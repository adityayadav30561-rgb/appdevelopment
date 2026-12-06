import type { TopicId } from './questions';

import syllabus from './syllabus.json';
import pdfPages from './pdfPages.json';

export type Pdf = { name: string; title: string; pages: number; url: string };
export type Lesson = {
  id: string; // `${course}_${subject}_${n}` (no dots: they read as file names in web URLs)
  title: string;
  mins: number;
  preview?: boolean; // free to watch before buying
  subject: string;
  n: number; // 1-based lecture number within the subject
  notes: string[];
  pdf: Pdf;
};
export type Subject = {
  id: string;
  name: string;
  paper: string;
  practice: TopicId;
  color: string;
  soft: string;
  lessons: Lesson[];
  pdfs: Pdf[]; // complete-subject PDFs, not tied to a video
};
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
  cover: [string, string]; // gradient
  ink: string;
  featured?: boolean;
  tests?: boolean; // has the test series (subject-wise and full-length mocks)
  subjects: Subject[];
  lessons: Lesson[]; // every video in subject order
};

const pages = pdfPages as Record<string, number>;
const pdf = (name: string, title: string): Pdf => ({ name, title, pages: pages[name] ?? 1, url: `/pdfs/${name}.pdf` });

/** The CAPF AC batches. Built from syllabus.json, which also feeds scripts/make-pdfs.py. */
export const COURSES: Course[] = syllabus.batches.map((b) => {
  const subjects: Subject[] = b.subjects.map((sid) => {
    const s = syllabus.subjects.find((x) => x.id === sid)!;
    return {
      id: s.id, name: s.name, paper: s.paper, practice: s.practice as TopicId, color: s.color, soft: s.soft,
      lessons: s.lectures.map((l, i) => ({
        id: `${b.id}_${s.id}_${i + 1}`, title: l.title, mins: l.mins, preview: b.price === 0 || i === 0,
        subject: s.id, n: i + 1, notes: l.notes, pdf: pdf(`${s.id}-${i + 1}`, `${l.title}: lecture notes`),
      })),
      pdfs: [pdf(`${s.id}-notes`, `${s.name}: complete notes`), pdf(`${s.id}-revision`, `${s.name}: revision sheet`)],
    };
  });
  return {
    id: b.id, code: b.code, exam: 'CAPF Assistant Commandant', title: b.title, blurb: b.blurb, instructor: b.instructor,
    price: b.price, mrp: (b as { mrp?: number }).mrp, rating: b.rating, learners: b.learners,
    cover: b.cover as [string, string], ink: b.ink, featured: (b as { featured?: boolean }).featured,
    tests: (b as { tests?: boolean }).tests,
    subjects, lessons: subjects.flatMap((s) => s.lessons),
  };
});

export const courseById = (id: string) => COURSES.find((c) => c.id === id);
/** A subject inside a batch, addressed as `${course}_${subject}`. */
export const subjectByKey = (key: string) => {
  const [cid, sid] = key.split('_');
  const c = courseById(cid);
  const s = c && subjectOf(c, sid);
  return c && s ? { course: c, subject: s } : undefined;
};
export const subjectOf = (c: Course, id: string) => c.subjects.find((s) => s.id === id);
export const lessonById = (id: string) => {
  const [cid] = id.split('_');
  const c = courseById(cid);
  const l = c?.lessons.find((x) => x.id === id);
  return c && l ? { course: c, lesson: l, subject: subjectOf(c, l.subject)! } : undefined;
};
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

