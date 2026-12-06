import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { RankId, rankForXp } from '@/data/ranks';
import { COURSES } from '@/data/content';
import type { ForceId } from '@/data/forces';
import type { Attempt } from '@/data/tests';

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const daysAgo = (n: number) => dayKey(new Date(Date.now() - n * 86400000));

export type Outcome = 'win' | 'loss' | 'draw';
export type DuelRecord = {
  at: number;
  opp: string;
  oppRank: RankId;
  me: number;
  them: number;
  outcome: Outcome;
  xp: number;
  online: boolean;
};

export const ORDERS = [
  { id: 'win2', label: 'Win 2 duels', target: 2, xp: 100 },
  { id: 'correct20', label: 'Answer 20 questions right', target: 20, xp: 60 },
  { id: 'lesson1', label: 'Complete a lesson', target: 1, xp: 50 },
] as const;
export type OrderId = (typeof ORDERS)[number]['id'];

export const XP = { correct: 5, win: 40, draw: 15, speedMax: 15, lesson: 20, course: 300, test: 30 };

type State = {
  enlisted: boolean;
  name: string;
  email: string;
  force: ForceId;
  tourDone: boolean;
  xp: number;
  weekXp: number;
  rating: number;
  duels: { played: number; won: number; lost: number; drawn: number; winStreak: number };
  answered: number;
  correct: number;
  streak: { count: number; best: number; last: string | null; shields: number };
  streakLost: number | null;
  medals: Record<string, string>;
  owned: string[];
  done: string[];
  orders: { day: string; progress: Partial<Record<OrderId, number>>; claimed: OrderId[] };
  history: DuelRecord[];
  tests: Record<string, Attempt[]>; // newest first
  pendingPromotion: RankId | null;
  newMedals: string[];
};

type Actions = {
  enlist: (p: { name: string; email: string; force: ForceId; demo: boolean }) => void;
  setForce: (f: ForceId) => void;
  setTourDone: (done: boolean) => void;
  gainXp: (n: number) => void;
  markActive: () => void;
  checkStreak: () => void;
  keepStreakWithShield: () => void;
  acceptStreakLoss: () => void;
  recordAnswer: (correct: boolean, ms: number) => void;
  recordDuel: (r: Omit<DuelRecord, 'at' | 'xp'> & { speedBonus: number }) => number;
  completeLesson: (courseId: string, lessonId: string) => void;
  purchase: (courseId: string) => void;
  recordTest: (testId: string, a: Attempt) => number;
  claimOrder: (id: OrderId) => void;
  dismissPromotion: () => void;
  shiftMedal: () => void;
  demoXp: (n: number) => void;
  demoMissDays: () => void;
  reset: () => void;
};

const fresh: State = {
  enlisted: false,
  name: '',
  email: '',
  force: 'bsf',
  tourDone: false,
  xp: 0,
  weekXp: 0,
  rating: 1000,
  duels: { played: 0, won: 0, lost: 0, drawn: 0, winStreak: 0 },
  answered: 0,
  correct: 0,
  streak: { count: 0, best: 0, last: null, shields: 1 },
  streakLost: null,
  medals: {},
  owned: [],
  done: [],
  orders: { day: dayKey(), progress: {}, claimed: [] },
  history: [],
  tests: {},
  pendingPromotion: null,
  newMedals: [],
};

/** A lived-in profile, so the client demo opens one duel away from a promotion and a medal. */
const demoSeed = (): Partial<State> => ({
  xp: 1440,
  weekXp: 700,
  rating: 1064,
  duels: { played: 14, won: 8, lost: 6, drawn: 0, winStreak: 1 },
  answered: 162,
  correct: 118,
  streak: { count: 6, best: 9, last: daysAgo(1), shields: 1 },
  medals: { first: daysAgo(12), bolt: daysAgo(5) },
  done: ['free_history_1', 'free_history_2', 'free_polity_1'],
  history: [
    { at: Date.now() - 86400000, opp: 'Akash Thakur', oppRank: 'hc', me: 7, them: 5, outcome: 'win', xp: 82, online: true },
    { at: Date.now() - 2 * 86400000, opp: 'Kavya Reddy', oppRank: 'asi', me: 6, them: 8, outcome: 'loss', xp: 30, online: true },
    { at: Date.now() - 3 * 86400000, opp: 'Rohit Gurjar', oppRank: 'sct', me: 9, them: 6, outcome: 'win', xp: 98, online: false },
  ],
});

export const useGame = create<State & Actions>()(
  persist(
    (set, get) => {
      const grant = (id: string) => {
        if (get().medals[id]) return;
        set((s) => ({ medals: { ...s.medals, [id]: dayKey() }, newMedals: [...s.newMedals, id] }));
      };
      const rollOrders = () => {
        const today = dayKey();
        if (get().orders.day !== today) set({ orders: { day: today, progress: {}, claimed: [] } });
      };
      const bump = (id: OrderId, by = 1) => {
        rollOrders();
        set((s) => ({ orders: { ...s.orders, progress: { ...s.orders.progress, [id]: (s.orders.progress[id] ?? 0) + by } } }));
      };
      const gainXp = (n: number) => {
        const before = rankForXp(get().xp);
        const xp = get().xp + n;
        const after = rankForXp(xp);
        set((s) => ({ xp, weekXp: s.weekXp + n, pendingPromotion: after.n > before.n ? after.id : s.pendingPromotion }));
        if (after.n >= 7) grant('gaz');
        if (after.id === 'dg') grant('brass');
      };
      const markActive = () => {
        const s = get().streak;
        const today = dayKey();
        if (s.last === today) return;
        const count = s.last === daysAgo(1) ? s.count + 1 : 1;
        set({ streak: { ...s, count, best: Math.max(s.best, count), last: today }, streakLost: null });
        if (count >= 7) grant('iron');
        if (count >= 30) grant('unbroken');
      };

      return {
        ...fresh,
        enlist: ({ name, email, force, demo }) =>
          set({ ...fresh, ...(demo ? demoSeed() : {}), enlisted: true, name: name.trim(), email, force, orders: { day: dayKey(), progress: {}, claimed: [] } }),
        setForce: (force) => set({ force }),
        setTourDone: (tourDone) => set({ tourDone }),
        gainXp,
        markActive,
        checkStreak: () => {
          rollOrders();
          const s = get().streak;
          if (s.count > 0 && s.last && s.last !== dayKey() && s.last !== daysAgo(1)) set({ streakLost: s.count });
        },
        keepStreakWithShield: () =>
          set((st) => ({ streak: { ...st.streak, last: daysAgo(1), shields: Math.max(0, st.streak.shields - 1) }, streakLost: null })),
        acceptStreakLoss: () => set((st) => ({ streak: { ...st.streak, count: 0 }, streakLost: null })),
        recordAnswer: (correct, ms) => {
          set((s) => ({ answered: s.answered + 1, correct: s.correct + (correct ? 1 : 0) }));
          if (correct) {
            bump('correct20');
            if (ms < 3000) grant('bolt');
          }
        },
        recordDuel: (r) => {
          const base = r.me * XP.correct + (r.outcome === 'win' ? XP.win : r.outcome === 'draw' && r.me > 0 ? XP.draw : 0);
          const xp = base + (r.outcome === 'win' ? r.speedBonus : 0);
          const d = get().duels;
          const winStreak = r.outcome === 'win' ? d.winStreak + 1 : 0;
          set((s) => ({
            duels: {
              played: d.played + 1,
              won: d.won + (r.outcome === 'win' ? 1 : 0),
              lost: d.lost + (r.outcome === 'loss' ? 1 : 0),
              drawn: d.drawn + (r.outcome === 'draw' ? 1 : 0),
              winStreak,
            },
            rating: Math.max(600, s.rating + (r.outcome === 'win' ? 18 : r.outcome === 'loss' ? -14 : 0)),
            history: [{ at: Date.now(), opp: r.opp, oppRank: r.oppRank, me: r.me, them: r.them, outcome: r.outcome, xp, online: r.online }, ...s.history].slice(0, 30),
          }));
          if (r.outcome === 'win') {
            grant('first');
            bump('win2');
            if (new Date().getHours() >= 23) grant('night');
          }
          if (winStreak >= 3) grant('hattrick');
          if (r.me >= 10) grant('sharp');
          if (d.played + 1 >= 100) grant('cent');
          gainXp(xp);
          markActive();
          return xp;
        },
        completeLesson: (courseId, lessonId) => {
          if (get().done.includes(lessonId)) return;
          set((s) => ({ done: [...s.done, lessonId] }));
          bump('lesson1');
          gainXp(XP.lesson);
          markActive();
          if (get().done.length >= 5) grant('book');
          const course = COURSES.find((c) => c.id === courseId);
          if (course && course.lessons.every((l) => get().done.includes(l.id))) {
            grant('scholar');
            gainXp(XP.course);
          }
        },
        recordTest: (testId, a) => {
          const first = !get().tests[testId]?.length;
          set((s) => ({
            tests: { ...s.tests, [testId]: [a, ...(s.tests[testId] ?? [])].slice(0, 10) },
            answered: s.answered + a.correct + a.wrong,
            correct: s.correct + a.correct,
          }));
          if (a.correct) bump('correct20', a.correct);
          markActive();
          // XP on the first attempt only, so retakes can't farm it.
          const xp = first ? a.correct * XP.correct + XP.test : 0;
          if (xp) gainXp(xp);
          return xp;
        },
        purchase: (courseId) => set((s) => ({ owned: s.owned.includes(courseId) ? s.owned : [...s.owned, courseId] })),
        claimOrder: (id) => {
          const o = ORDERS.find((x) => x.id === id)!;
          const s = get().orders;
          if (s.claimed.includes(id) || (s.progress[id] ?? 0) < o.target) return;
          set({ orders: { ...s, claimed: [...s.claimed, id] } });
          gainXp(o.xp);
        },
        dismissPromotion: () => set({ pendingPromotion: null }),
        shiftMedal: () => set((s) => ({ newMedals: s.newMedals.slice(1) })),
        demoXp: (n) => gainXp(n),
        demoMissDays: () => {
          set((s) => ({ streak: { ...s.streak, count: Math.max(s.streak.count, 6), last: daysAgo(3) } }));
          get().checkStreak();
        },
        reset: () => set({ ...fresh }),
      };
    },
    {
      name: 'vardi-game-v2',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

export const accuracy = (s: { answered: number; correct: number }) => (s.answered ? Math.round((s.correct / s.answered) * 100) : 0);
export const winRate = (d: { played: number; won: number }) => (d.played ? Math.round((d.won / d.played) * 100) : 0);
