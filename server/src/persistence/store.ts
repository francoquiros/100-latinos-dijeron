import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { z } from 'zod';
import { configSchema, questionsSchema, setupConfigSchema } from '../../../shared/schemas/game.js';
import type { GameState, Question } from '../../../shared/types/game.js';
const nat = z.number().int().nonnegative();
const roundSchema = z.object({
  roundIndex: nat, questionId: z.string(), questionVisible: z.boolean(), activeTeamId: z.string().nullable(),
  strikes: nat, multiplier: z.number().int().positive(), revealedAnswerIndexes: z.array(nat),
  scoringAnswerIndexes: z.array(nat), basePoints: nat, awardedPoints: nat, winnerTeamId: z.string().nullable()
});
const teamSchema = z.object({id: z.string(), name: z.string(), score: nat});
const gameSchema = z.object({
  status: z.enum(['FACE_OFF','ROUND_ACTIVE','STEAL_PENDING','ROUND_COMPLETED','GAME_COMPLETED']),
  config: configSchema, questions: questionsSchema, teams: z.tuple([teamSchema,teamSchema]),
  currentRound: roundSchema, soundsEnabled: z.boolean(), revision: nat
}).superRefine((g, ctx) => {
  const r = g.currentRound, q = g.questions[r.roundIndex], ids = g.teams.map(t => t.id);
  if (!q || r.roundIndex >= g.config.roundMultipliers.length || q.id !== r.questionId ||
      g.questions.length < g.config.roundMultipliers.length || ids[0] === ids[1] ||
      r.multiplier !== g.config.roundMultipliers[r.roundIndex] ||
      (r.activeTeamId !== null && !ids.includes(r.activeTeamId)) ||
      (r.winnerTeamId !== null && !ids.includes(r.winnerTeamId)) ||
      new Set(r.revealedAnswerIndexes).size !== r.revealedAnswerIndexes.length ||
      new Set(r.scoringAnswerIndexes).size !== r.scoringAnswerIndexes.length ||
      r.revealedAnswerIndexes.some(i => !q || i >= q.answers.length) ||
      r.scoringAnswerIndexes.some(i => !r.revealedAnswerIndexes.includes(i)) ||
      r.basePoints !== r.scoringAnswerIndexes.reduce((sum,i) => sum + (q?.answers[i]?.points ?? 0),0))
    ctx.addIssue({code: 'custom', message: 'Estado de ronda inconsistente.'});
});
const draftSchema = z.object({config: setupConfigSchema.nullable(), questions: questionsSchema.nullable(),
  configSource: z.string(), questionsSource: z.string(), errors: z.array(z.string()), warnings: z.array(z.string())});
const storedSchema = z.object({version: z.literal(1), revision: nat, game: gameSchema.nullable(),
  history: z.array(gameSchema), draft: draftSchema, defaultQuestions: questionsSchema.optional()});
export interface StoredState {
  version: 1; revision: number; game: GameState | null; history: GameState[];
  draft: z.infer<typeof draftSchema>; defaultQuestions?: Question[];
}
export const statePath = () => join(process.env.GAME_DATA_DIR || 'data', 'game-state.json');
export async function readStore(): Promise<StoredState | null> {
  try { return storedSchema.parse(JSON.parse(await readFile(statePath(), 'utf8'))) as StoredState; }
  catch (e) { if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null; throw e; }
}
export async function writeStore(state: StoredState) {
  const path = statePath();
  await mkdir(dirname(path), {recursive: true});
  const temp = path + '.tmp';
  await writeFile(temp, JSON.stringify(state), {mode: 0o600});
  await rename(temp, path);
}
