import express from 'express';
import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';
import { resolve } from 'node:path';
import { Server } from 'socket.io';
import { z } from 'zod';
import { actionSchema, configSchema, questionsSchema, validationMessages } from '../../shared/schemas/game.js';
import type { GameAction, PublicGameState } from '../../shared/types/game.js';
import { applyAction, createGame, publicState } from './engine/gameEngine.js';
import { checkDraft, loadDefaults } from './config/load.js';
import { readStore, writeStore, type StoredState } from './persistence/store.js';

const app = express(), http = createServer(app), io = new Server(http);
app.disable('x-powered-by');
app.use(express.json({limit: '2mb'}));
let draft = await loadDefaults();
let stored: StoredState = {version: 1, revision: 0, game: null, history: [], draft};
let paused = false, recoveryWarning: string | null = null;
try {
  const saved = await readStore();
  if (saved) {
    stored = saved;
    paused = !!saved.game;
    // Defaults are refreshed at startup; an active game keeps its own snapshot.
    if (!paused) stored.draft = draft;
  }
} catch {
  recoveryWarning = 'La partida guardada no es válida. Puedes iniciar una nueva.';
}
draft = stored.draft;
let queue: Promise<unknown> = Promise.resolve();
function serial<T>(fn: () => Promise<T>): Promise<T> {
  const result = queue.then(fn);
  queue = result.catch(() => undefined);
  return result;
}
function adminSnapshot() {
  return {game: stored.game, draft: stored.draft, paused, canUndo: !paused && stored.history.length > 0,
    revision: stored.revision, recoveryWarning};
}
function publicSnapshot(): PublicGameState {
  if (stored.game && !paused) return publicState(stored.game);
  const c = stored.draft.config;
  return {status: 'SETUP', title: c?.title ?? '100 Latinos Dijeron', subtitle: c?.subtitle ?? 'Edición Navideña',
    teams: c ? [{...c.teams[0],score:0},{...c.teams[1],score:0}] : [{id:'A',name:'Equipo A',score:0},{id:'B',name:'Equipo B',score:0}],
    roundNumber: null, totalRounds: c?.roundMultipliers.length ?? 0, multiplier: null, question: null,
    answers: [], strikes: 0, maxStrikes: c?.maxStrikes ?? 3, roundPoints: 0, activeTeamId: null,
    stealTeamId: null, roundWinnerId: null, gameWinnerId: null, isTie: false, soundsEnabled: c?.soundsEnabled ?? true, revision: stored.revision};
}
function broadcast() {
  io.to('admin').emit('game:adminState', adminSnapshot());
  io.to('display').emit('game:publicState', publicSnapshot());
}
async function commit(next: StoredState, nextPaused = paused) {
  await writeStore(next);
  stored = next; paused = nextPaused;
  broadcast();
}
app.get('/api/health', (_req,res) => res.json({ok:true}));
app.get('/api/setup/status', (_req,res) => res.json({
  config: stored.draft.config, configSource: stored.draft.configSource, questionsSource: stored.draft.questionsSource,
  questionCount: stored.draft.questions?.length ?? 0, errors: stored.draft.errors, warnings: stored.draft.warnings,
  canResume: paused, active: !!stored.game && !paused, recoveryWarning
}));
for (const kind of ['config','questions'] as const) {
  app.post('/api/setup/' + kind, async (req,res) => {
    try {
      await serial(async () => {
        if (stored.game) throw new Error('Termina o reinicia la partida antes de cambiar archivos.');
        const parsed = (kind === 'config' ? configSchema : questionsSchema).safeParse(req.body);
        if (!parsed.success) throw new Error(validationMessages(parsed.error).join('; '));
        const nextDraft = checkDraft({...stored.draft, [kind]: parsed.data,
          [kind === 'config' ? 'configSource' : 'questionsSource']: 'Archivo cargado'});
        await commit({...stored, draft: nextDraft, revision: stored.revision + 1});
      });
      res.json({ok:true});
    } catch (e) { res.status(400).json({error: (e as Error).message}); }
  });
}
app.use('/api', (_req,res) => res.status(404).json({error:'Ruta no encontrada.'}));
app.use(express.static(resolve('dist/client')));
app.get('/{*path}', (_req,res) => res.sendFile(resolve('dist/client/index.html')));
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(400).json({error: err.message});
});

async function act(action: GameAction, expectedRevision: number) {
  if (expectedRevision !== stored.revision) throw new Error('La partida cambió. Revisa el estado actualizado.');
  const beforeStatus = stored.game?.status;
  const revision = stored.revision + 1;
  let next: StoredState = {...stored, revision}, nextPaused = paused;
  if (action.type === 'start') {
    if (stored.game && !paused) throw new Error('Ya hay una partida activa.');
    const d = checkDraft(stored.draft);
    if (d.errors.length || !d.config || !d.questions) throw new Error('Corrige la configuración antes de iniciar.');
    next = {...next, game: createGame(d.config,d.questions,revision), history: []}; nextPaused = false;
  } else if (action.type === 'resume') {
    if (!paused || !stored.game) throw new Error('No hay partida guardada para recuperar.');
    next.game = {...stored.game, revision}; nextPaused = false;
  } else if (action.type === 'reset') {
    const preserved = stored.game ? checkDraft({...stored.draft, config: stored.game.config, questions: stored.game.questions,
      configSource: 'Partida actual', questionsSource: 'Partida actual'}) : stored.draft;
    next = {...next, game: null, history: [], draft: preserved}; nextPaused = false;
  } else {
    if (!stored.game || paused) throw new Error('Inicia o recupera una partida primero.');
    if (action.type === 'undo') {
      const last = stored.history.at(-1);
      if (!last) throw new Error('No hay acciones para deshacer.');
      next.game = {...last, revision, soundsEnabled: stored.game.soundsEnabled};
      next.history = stored.history.slice(0,-1);
    } else {
      next.game = applyAction(stored.game, action); next.game.revision = revision;
      next.history = action.type === 'sound' ? stored.history : [...stored.history, stored.game];
    }
  }
  await commit(next,nextPaused);
  if (!['undo','reset','resume','start','sound'].includes(action.type)) {
    const effect = next.game?.status !== beforeStatus && next.game?.status === 'STEAL_PENDING' ? 'steal' :
      next.game?.status !== beforeStatus && next.game?.status === 'GAME_COMPLETED' ? 'game' :
      next.game?.status !== beforeStatus && next.game?.status === 'ROUND_COMPLETED' ? 'round' : action.type === 'strike' ? 'strike' :
      action.type === 'reveal' ? 'correct' : null;
    if (effect) io.to('display').emit('game:effect', effect);
  }
}
const events: Record<string, GameAction['type']> = {
  'game:start':'start','game:resume':'resume','game:reset':'reset','game:undo':'undo','game:setSound':'sound',
  'round:setTeam':'setTeam','round:showQuestion':'showQuestion','round:revealAnswer':'reveal',
  'round:addStrike':'strike','round:stealSuccess':'stealSuccess','round:stealFailure':'stealFailure',
  'round:revealRemaining':'revealRemaining','round:next':'next'
};
io.on('connection', socket => {
  socket.on('game:join', (role: unknown) => {
    if (role !== 'admin' && role !== 'display') return;
    socket.leave('admin'); socket.leave('display'); socket.join(role); socket.data.role = role;
    if (role === 'admin') socket.emit('game:adminState',adminSnapshot());
    else socket.emit('game:publicState',publicSnapshot());
  });
  for (const [event,type] of Object.entries(events)) socket.on(event, (payload: unknown, ack?: (r: {ok:boolean;error?:string}) => void) => {
    const respond = (r: {ok:boolean;error?:string}) => { if (typeof ack === 'function') ack(r); };
    if (socket.data.role !== 'admin') { respond({ok:false,error:'Solo el administrador puede actuar.'}); return; }
    const p = z.object({expectedRevision: z.number().int().nonnegative()}).passthrough().safeParse(payload);
    if (!p.success) { respond({ok:false,error:'Revisión inválida.'}); return; }
    const action = actionSchema.safeParse({...p.data, type});
    if (!action.success) { respond({ok:false,error:validationMessages(action.error).join('; ')}); return; }
    serial(() => act(action.data as GameAction, p.data.expectedRevision))
      .then(() => respond({ok:true})).catch(e => {
        respond({ok:false,error:(e as Error).message});
        socket.emit('game:adminState',adminSnapshot());
      });
  });
});
const port = Number(process.env.PORT || 3000);
http.listen(port, '0.0.0.0', () => {
  console.log('100 Latinos Dijeron\nLocal: http://localhost:' + port);
  for (const entries of Object.values(networkInterfaces())) for (const n of entries ?? [])
    if (n.family === 'IPv4' && !n.internal) console.log('Red: http://' + n.address + ':' + port);
});
