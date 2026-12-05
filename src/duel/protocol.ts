/**
 * Live duel protocol over a publish/subscribe link (MQTT over secure WebSockets).
 *
 * Works the same in a browser tab, the Expo web link, and the Android app: all it
 * needs is a WebSocket. Kept free of React and app imports so it can be tested in Node.
 *
 * Matchmaking
 *   Each seeker announces itself on the lobby (or a private room) every 1.5 s.
 *   When two seekers see each other, the one with the smaller id invites the other.
 *   The guest accepts, the host answers "go", and both start the same countdown.
 *   The host also picks the seed, so both draw identical questions.
 *
 * In the match
 *   Players send their score after every answer, plus a heartbeat. Silence for
 *   12 s means the opponent has left.
 */

export type PlayerCard = { id: string; name: string; rank: string; xp: number; winRate: number };
export type Progress = { answered: number; correct: number; lastCorrectMs: number; done: boolean };
export type MatchInfo = { matchId: string; seed: number; me: PlayerCard; opp: PlayerCard; startAt: number; online: boolean };

export type Link = {
  publish: (topic: string, msg: unknown) => void;
  subscribe: (topic: string) => void;
  unsubscribe: (topic: string) => void;
  onMessage: (cb: (topic: string, msg: any) => void) => () => void;
  end: () => void;
};

export const PREFIX = 'vardi-demo/v1';
export const COUNTDOWN_MS = 4000;
const SEEK_EVERY = 1500;
const INVITE_TIMEOUT = 3500;
const HEARTBEAT = 1500;
const LEFT_AFTER = 12000;

export const newId = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);

export function roomCode() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export type Seeker = { cancel: () => void };

/** Finds an opponent on the lobby, or in a private room when `room` is given. */
export function seek(link: Link, me: PlayerCard, opts: { room?: string; onMatched: (m: MatchInfo) => void }): Seeker {
  const lobby = opts.room ? `${PREFIX}/room/${opts.room}` : `${PREFIX}/lobby`;
  const inbox = `${PREFIX}/inbox/${me.id}`;
  let state: 'seeking' | 'inviting' | 'accepted' | 'done' = 'seeking';
  let pending: { matchId: string; seed: number; opp: PlayerCard; timer?: ReturnType<typeof setTimeout> } | null = null;

  const finish = (m: Omit<MatchInfo, 'me' | 'online'>) => {
    state = 'done';
    stop();
    opts.onMatched({ ...m, me, online: true });
  };

  const off = link.onMessage((topic, msg) => {
    if (!msg || typeof msg !== 'object' || msg.from?.id === me.id) return;
    if (topic === lobby && msg.t === 'seek' && state === 'seeking' && me.id < msg.from.id) {
      // I am the host for this pair.
      state = 'inviting';
      const matchId = newId();
      const seed = Math.floor(Math.random() * 2 ** 31);
      pending = { matchId, seed, opp: msg.from };
      pending.timer = setTimeout(() => {
        if (state === 'inviting') {
          state = 'seeking';
          pending = null;
        }
      }, INVITE_TIMEOUT);
      link.publish(`${PREFIX}/inbox/${msg.from.id}`, { t: 'invite', from: me, matchId, seed });
    } else if (topic === inbox && msg.t === 'invite' && state === 'seeking') {
      state = 'accepted';
      pending = { matchId: msg.matchId, seed: msg.seed, opp: msg.from };
      pending.timer = setTimeout(() => {
        if (state === 'accepted') {
          state = 'seeking';
          pending = null;
        }
      }, INVITE_TIMEOUT);
      link.publish(`${PREFIX}/inbox/${msg.from.id}`, { t: 'accept', from: me, matchId: msg.matchId });
    } else if (topic === inbox && msg.t === 'accept' && state === 'inviting' && pending && pending.matchId === msg.matchId) {
      const p = pending;
      clearTimeout(p.timer);
      link.publish(`${PREFIX}/inbox/${msg.from.id}`, { t: 'go', from: me, matchId: p.matchId });
      finish({ matchId: p.matchId, seed: p.seed, opp: p.opp, startAt: Date.now() + COUNTDOWN_MS });
    } else if (topic === inbox && msg.t === 'go' && state === 'accepted' && pending && pending.matchId === msg.matchId) {
      const p = pending;
      clearTimeout(p.timer);
      finish({ matchId: p.matchId, seed: p.seed, opp: p.opp, startAt: Date.now() + COUNTDOWN_MS });
    }
  });

  link.subscribe(lobby);
  link.subscribe(inbox);
  const announce = () => state === 'seeking' && link.publish(lobby, { t: 'seek', from: me });
  announce();
  const timer = setInterval(announce, SEEK_EVERY);

  function stop() {
    clearInterval(timer);
    if (pending?.timer) clearTimeout(pending.timer);
    off();
    link.unsubscribe(lobby);
  }
  return {
    cancel: () => {
      if (state !== 'done') {
        state = 'done';
        stop();
        link.unsubscribe(inbox);
      }
    },
  };
}

/** The opponent's side of a duel, whether a person on the network or a training bot. */
export type OpponentFeed = {
  send: (p: Progress) => void;
  onProgress: (cb: (p: Progress) => void) => void;
  onLeft: (cb: () => void) => void;
  close: () => void;
};

export function liveFeed(link: Link, m: MatchInfo): OpponentFeed {
  const topic = `${PREFIX}/match/${m.matchId}`;
  let last: Progress = { answered: 0, correct: 0, lastCorrectMs: 0, done: false };
  let heard = Date.now();
  let progressCb: (p: Progress) => void = () => {};
  let leftCb: () => void = () => {};
  let left = false;

  const off = link.onMessage((t, msg) => {
    if (t !== topic || !msg || msg.from === m.me.id) return;
    heard = Date.now();
    if (msg.t === 'p') progressCb(msg.p);
    if (msg.t === 'bye' && !left) {
      left = true;
      leftCb();
    }
  });
  link.subscribe(topic);
  const beat = setInterval(() => {
    link.publish(topic, { t: 'p', from: m.me.id, p: last });
    if (!left && Date.now() > m.startAt && Date.now() - heard > LEFT_AFTER) {
      left = true;
      leftCb();
    }
  }, HEARTBEAT);

  return {
    send: (p) => {
      last = p;
      link.publish(topic, { t: 'p', from: m.me.id, p });
    },
    onProgress: (cb) => (progressCb = cb),
    onLeft: (cb) => (leftCb = cb),
    close: () => {
      clearInterval(beat);
      link.publish(topic, { t: 'bye', from: m.me.id });
      off();
      link.unsubscribe(topic);
      link.unsubscribe(`${PREFIX}/inbox/${m.me.id}`);
    },
  };
}
