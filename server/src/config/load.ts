import { readFile } from 'node:fs/promises';
import { setupConfigSchema, questionsSchema, validationMessages, validatePair } from '../../../shared/schemas/game.js';
import type { Draft } from '../../../shared/types/game.js';
import { configuredRoundCount } from '../../../shared/rounds.js';
export function emptyDraft(): Draft {
  return {config: null, questions: null, configSource: 'Sin archivo', questionsSource: 'Sin archivo', errors: [], warnings: []};
}
export function checkDraft(draft: Draft, roundCount = draft.config ? configuredRoundCount(draft.config, draft.questions?.length ?? 0) : 0): Draft {
  const {errors, warnings} = validatePair(draft.config, draft.questions, roundCount);
  if (!draft.config) errors.unshift('Falta config.json válido.');
  if (!draft.questions) errors.unshift('Falta questions.json válido.');
  return {...draft, errors, warnings};
}
export async function loadDefaults(): Promise<Draft> {
  const d = emptyDraft(), issues: string[] = [];
  try {
    const parsed = setupConfigSchema.safeParse(JSON.parse(await readFile('config/config.json', 'utf8')));
    if (!parsed.success) throw new Error(validationMessages(parsed.error).join('; '));
    d.config = parsed.data; d.configSource = 'config/config.json';
  } catch (e) { issues.push('config.json: ' + (e instanceof Error ? e.message : String(e))); }
  try {
    const parsed = questionsSchema.safeParse(JSON.parse(await readFile('config/questions.json', 'utf8')));
    if (!parsed.success) throw new Error(validationMessages(parsed.error).join('; '));
    d.questions = parsed.data; d.questionsSource = 'config/questions.json';
  } catch (e) { issues.push('questions.json: ' + (e instanceof Error ? e.message : String(e))); }
  const checked = checkDraft(d);
  return {...checked, errors: [...issues, ...checked.errors]};
}
