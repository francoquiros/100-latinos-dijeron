import { z } from 'zod';
import type { GameConfig, Question } from '../types/game.js';
const nonempty = z.string().trim().min(1, 'No puede estar vacío');
const team = z.object({ id: nonempty, name: nonempty });
export const configSchema = z.object({
  title: nonempty, subtitle: z.string(),
  teams: z.tuple([team, team]).refine(t => t[0].id !== t[1].id, 'Los equipos deben tener IDs distintos'),
  roundMultipliers: z.array(z.number().int().positive()).min(1),
  maxStrikes: z.number().int().positive(),
  includeStealAnswerPoints: z.boolean(), soundsEnabled: z.boolean()
});
export const questionSchema = z.object({
  id: nonempty, question: nonempty,
  answers: z.array(z.object({ text: nonempty, points: z.number().int().positive() })).min(1)
    .refine(a => new Set(a.map(x => x.text.toLocaleLowerCase())).size === a.length, 'Respuestas duplicadas')
    .refine(a => a.reduce((s, x) => s + x.points, 0) <= 100, 'La suma de puntos no puede superar 100')
});
export const questionsSchema = z.array(questionSchema).min(1)
  .refine(q => new Set(q.map(x => x.id)).size === q.length, 'IDs de preguntas duplicados');
export const actionSchema = z.union([
  z.object({type: z.enum(['start','resume','reset','undo','strike','stealFailure','revealRemaining','next'])}),
  z.object({type: z.literal('setTeam'), teamId: nonempty}),
  z.object({type: z.literal('showQuestion'), visible: z.boolean()}),
  z.object({type: z.literal('reveal'), answerIndex: z.number().int().nonnegative()}),
  z.object({type: z.literal('stealSuccess'), answerIndex: z.number().int().nonnegative()}),
  z.object({type: z.literal('sound'), enabled: z.boolean()})
]);
export function validationMessages(error: z.ZodError): string[] {
  return error.issues.map(i => (i.path.length ? i.path.join('.') + ': ' : '') + i.message);
}
export function validatePair(config: GameConfig | null, questions: Question[] | null) {
  const errors: string[] = [], warnings: string[] = [];
  if (config && questions && questions.length < config.roundMultipliers.length)
    errors.push('Se necesitan al menos tantas preguntas como rondas.');
  questions?.forEach(q => {
    const total = q.answers.reduce((s,a) => s + a.points, 0);
    if (total < 100) warnings.push(q.id + ': los puntos suman ' + total + ' de 100.');
  });
  return { errors, warnings };
}
