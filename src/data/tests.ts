import bank from './testbank.json';
import pdfPages from './pdfPages.json';
import type { Pdf } from './content';

export type TestQuestion = { id: string; q: string; o: string[]; a: number; e: string; subject: string };
export type Test = { id: string; kind: 'subject' | 'full'; subject?: string; title: string; mins: number; questions: string[] };

/** UPSC CAPF (AC) Paper I marking: +2 for a right answer, a third of that off for a wrong one. */
export const MARKING = bank.marking as { correct: number; wrong: number };
export const TESTS = bank.tests as Test[];
const QS = bank.questions as Record<string, Omit<TestQuestion, 'id'>>;

/** The test series belongs to the Genesis Batch; its first subject test is a free preview. */
export const TEST_COURSE = 'genesis';
export const FREE_TEST = 't-history';

export const testById = (id: string) => TESTS.find((t) => t.id === id);
export const questionsOf = (t: Test): TestQuestion[] => t.questions.map((id) => ({ id, ...QS[id] }));
export const maxMarks = (t: Test) => t.questions.length * MARKING.correct;
export const testPdf = (t: Test): Pdf => ({ name: t.id, title: `${t.title}: paper and answer key`, pages: (pdfPages as Record<string, number>)[t.id] ?? 1, url: `/pdfs/${t.id}.pdf` });

export type Attempt = { at: number; answers: (number | null)[]; secs: number; correct: number; wrong: number; skipped: number; score: number };

export function scoreAttempt(t: Test, answers: (number | null)[], secs: number): Attempt {
  const qs = questionsOf(t);
  let correct = 0;
  let wrong = 0;
  qs.forEach((q, i) => {
    if (answers[i] === null || answers[i] === undefined) return;
    if (answers[i] === q.a) correct++;
    else wrong++;
  });
  const score = Math.round((correct * MARKING.correct + wrong * MARKING.wrong) * 100) / 100;
  return { at: Date.now(), answers, secs, correct, wrong, skipped: qs.length - correct - wrong, score };
}

export const fmtMarks = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));
export const fmtClock = (secs: number) => `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}`;
