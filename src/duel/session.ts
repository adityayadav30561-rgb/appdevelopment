import { create } from 'zustand';
import { ASPIRANTS } from '@/data/content';
import { duelSet, Question } from '@/data/questions';
import { rankForXp } from '@/data/ranks';
import type { Link, MatchInfo, OpponentFeed, PlayerCard, Progress } from './protocol';
import { COUNTDOWN_MS, newId } from './protocol';

export const DUEL_SECONDS = 60;
export const DUEL_QUESTIONS = 10;

export type Mode = 'quick' | 'room' | 'bot';
export type MyAnswer = { qid: string; picked: number; correct: boolean; ms: number };

type DuelState = {
  info: MatchInfo | null;
  mode: Mode;
  room?: string;
  questions: Question[];
  feed: OpponentFeed | null;
  link: Link | null;
  answers: MyAnswer[];
  opp: Progress;
  oppLeft: boolean;
  result: null | { me: number; them: number; outcome: 'win' | 'loss' | 'draw'; xp: number; speedBonus: number; forfeit: boolean };
  begin: (info: MatchInfo, feed: OpponentFeed, link: Link | null, mode: Mode, room?: string) => void;
  teardown: () => void;
};

const zero: Progress = { answered: 0, correct: 0, lastCorrectMs: 0, done: false };

export const useDuel = create<DuelState>()((set, get) => ({
  info: null,
  mode: 'quick',
  questions: [],
  feed: null,
  link: null,
  answers: [],
  opp: zero,
  oppLeft: false,
  result: null,
  begin: (info, feed, link, mode, room) => {
    get().teardown();
    feed.onProgress((p) => set({ opp: p }));
    feed.onLeft(() => set({ oppLeft: true }));
    set({ info, feed, link, mode, room, questions: duelSet(info.seed, DUEL_QUESTIONS), answers: [], opp: zero, oppLeft: false, result: null });
  },
  teardown: () => {
    const { feed, link } = get();
    feed?.close();
    link?.end();
    set({ feed: null, link: null });
  },
}));

/** A training opponent near your rank, for when nobody else is online. */
export function botMatch(me: PlayerCard): { info: MatchInfo; feed: OpponentFeed } {
  const near = [...ASPIRANTS].sort((a, b) => Math.abs(a.xp - me.xp) - Math.abs(b.xp - me.xp)).slice(0, 4);
  const pick = near[Math.floor(Math.random() * near.length)];
  const oppRank = rankForXp(pick.xp);
  const opp: PlayerCard = { id: 'bot', name: pick.name, rank: oppRank.id, xp: pick.xp, winRate: 48 + Math.floor(Math.random() * 16) };
  const info: MatchInfo = { matchId: newId(), seed: Math.floor(Math.random() * 2 ** 31), me, opp, startAt: Date.now() + COUNTDOWN_MS, online: false };

  // Higher-ranked bots are a little sharper and quicker.
  const skill = Math.min(0.85, 0.55 + oppRank.n * 0.03);
  let cb: (p: Progress) => void = () => {};
  const timers: ReturnType<typeof setTimeout>[] = [];
  const startDelay = info.startAt - Date.now();
  let t = startDelay;
  const p: Progress = { answered: 0, correct: 0, lastCorrectMs: 0, done: false };
  for (let i = 0; i < DUEL_QUESTIONS; i++) {
    t += 2600 + Math.random() * 4200 * (1.15 - skill);
    if (t > startDelay + DUEL_SECONDS * 1000) break;
    const at = t;
    const ok = Math.random() < skill;
    timers.push(
      setTimeout(() => {
        p.answered += 1;
        if (ok) {
          p.correct += 1;
          p.lastCorrectMs = at - startDelay;
        }
        p.done = p.answered >= DUEL_QUESTIONS;
        cb({ ...p });
      }, at),
    );
  }
  return {
    info,
    feed: {
      send: () => {},
      onProgress: (f) => (cb = f),
      onLeft: () => {},
      close: () => timers.forEach(clearTimeout),
    },
  };
}
