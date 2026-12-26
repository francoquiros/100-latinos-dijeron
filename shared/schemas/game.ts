import { z } from 'zod';
import type { SetupConfig, Question } from '../types/game.js';
import { themeIds } from '../themes.js';
const nonempty = z.string().trim().min(1, 'No puede estar vacío');
const team = z.object({ id: nonempty, name: nonempty });
export const configSchema = z.object({
  title: nonempty, subtitle: z.string(),
  teams: z.tuple([team, team]).refine(t => t[0].id !== t[1].id, 'Los equipos deben tener IDs distintos'),
  roundMultipliers: z.array(z.number().int().positive()).min(1),
  roundCount: z.number().int().positive().optional(),
  maxStrikes: z.number().int().positive(),
  includeStealAnswerPoints: z.boolean(), soundsEnabled: z.boolean(), theme: z.enum(themeIds).optional()
});
const rangeSchema = z.object({
  through: z.number().int().positive().safe().nullable(),
  multiplier: z.number().int().positive().safe()
});
const rangedConfigSchema = configSchema.omit({roundMultipliers:true}).extend({
  roundMultipliers: z.never().optional(),
  roundCount: z.number().int().positive().safe(),
  roundMultiplierRanges: z.array(rangeSchema).min(1).superRefine((ranges, ctx) => {
    let previous = 0;
    for (const [index, range] of ranges.entries()) {
      const last = index === ranges.length - 1;
      if (last ? range.through !== null : range.through === null || range.through <= previous) {
        ctx.addIssue({code:'custom', path:[index,'through'],
          message:'Los rangos deben terminar en rondas ascendentes y el último debe quedar abierto.'});
        return;
      }
      previous = range.through ?? previous;
    }
  })
});
export const setupConfigSchema = z.union([rangedConfigSchema, configSchema.extend({roundMultiplierRanges:z.never().optional()})]);
export const questionSchema = z.object({
  id: nonempty, question: nonempty,
  answers: z.array(z.object({ text: nonempty, points: z.number().int().positive() })).min(1)
    .refine(a => new Set(a.map(x => x.text.toLocaleLowerCase())).size === a.length, 'Respuestas duplicadas')
    .refine(a => a.reduce((s, x) => s + x.points, 0) <= 100, 'La suma de puntos no puede superar 100')
});
export const questionsSchema = z.array(questionSchema).min(1)
  .refine(q => new Set(q.map(x => x.id)).size === q.length, 'IDs de preguntas duplicados');
export const editedQuestionsSchema = questionsSchema.superRefine((questions, ctx) => {
  for (const [index, question] of questions.entries()) {
    if (question.answers.reduce((sum, answer) => sum + answer.points, 0) !== 100) {
      ctx.addIssue({code:'custom', path:[index,'answers'], message:'Las respuestas deben sumar 100 puntos.'});
    }
  }
});
export const actionSchema = z.union([
  z.object({type: z.literal('start'), roundCount: z.number().int().positive().optional()}),
  z.object({type: z.enum(['resume','reset','undo','strike','stealFailure','revealRemaining','next'])}),
  z.object({type: z.literal('setTeam'), teamId: nonempty}),
  z.object({type: z.literal('showQuestion'), visible: z.boolean()}),
  z.object({type: z.literal('reveal'), answerIndex: z.number().int().nonnegative()}),
  z.object({type: z.literal('stealSuccess'), answerIndex: z.number().int().nonnegative()}),
  z.object({type: z.literal('sound'), enabled: z.boolean()})
]);
export function validationMessages(error: z.ZodError): string[] {
  return error.issues.map(i => (i.path.length ? i.path.join('.') + ': ' : '') + i.message);
}
export function validatePair(config: SetupConfig | null, questions: Question[] | null, roundCount = config?.roundCount ?? config?.roundMultipliers?.length ?? 0) {
  const errors: string[] = [], warnings: string[] = [];
  if (config && questions && questions.length < roundCount)
    errors.push('Se necesitan al menos tantas preguntas como rondas.');
  questions?.forEach(q => {
    const total = q.answers.reduce((s,a) => s + a.points, 0);
    if (total < 100) warnings.push(q.id + ': los puntos suman ' + total + ' de 100.');
  });
  return { errors, warnings };
}
