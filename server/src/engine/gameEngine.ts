import type { GameAction, GameConfig, GameState, Question, RoundState, PublicGameState, PublicAnswer } from '../../../shared/types/game.js';

function requireRule(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}
function makeRound(config: GameConfig, questions: Question[], index: number): RoundState {
  return { roundIndex: index, questionId: questions[index].id, questionVisible: false,
    activeTeamId: null, strikes: 0, multiplier: config.roundMultipliers[index],
    revealedAnswerIndexes: [], scoringAnswerIndexes: [], basePoints: 0, awardedPoints: 0, winnerTeamId: null };
}
export function createGame(config: GameConfig, questions: Question[], revision: number): GameState {
  requireRule(questions.length >= config.roundMultipliers.length, 'Faltan preguntas.');
  const sorted = structuredClone(questions).map(q => ({...q, answers: q.answers.map((a,i) => ({...a,i}))
    .sort((a,b) => b.points-a.points || a.i-b.i).map(({text,points}) => ({text,points}))}));
  return { status: 'FACE_OFF', config: structuredClone(config), questions: sorted,
    teams: [{...config.teams[0], score: 0}, {...config.teams[1], score: 0}],
    currentRound: makeRound(config, sorted, 0), soundsEnabled: config.soundsEnabled, revision };
}
export function applyAction(previous: GameState, action: GameAction): GameState {
  const s = structuredClone(previous), r = s.currentRound;
  const q = s.questions[r.roundIndex];
  const opponent = () => s.teams.find(t => t.id !== r.activeTeamId)!.id;
  const reveal = (index: number, scoring: boolean) => {
    requireRule(index < q.answers.length && index >= 0 && Number.isInteger(index), 'Respuesta inválida.');
    requireRule(!r.revealedAnswerIndexes.includes(index), 'La respuesta ya está revelada.');
    r.revealedAnswerIndexes.push(index);
    if (scoring) {
      r.scoringAnswerIndexes.push(index);
      r.basePoints += q.answers[index].points;
    }
  };
  const finish = (winner: string, points: number) => {
    requireRule(!r.winnerTeamId, 'La ronda ya terminó.');
    r.winnerTeamId = winner;
    r.awardedPoints = points * r.multiplier;
    s.teams.find(t => t.id === winner)!.score += r.awardedPoints;
    s.status = 'ROUND_COMPLETED';
  };
  switch (action.type) {
    case 'showQuestion':
      requireRule(s.status === 'FACE_OFF' || s.status === 'ROUND_ACTIVE', 'No se puede cambiar la pregunta ahora.');
      r.questionVisible = action.visible; break;
    case 'setTeam':
      requireRule(s.status === 'FACE_OFF', 'El turno ya está definido.');
      requireRule(s.teams.some(t => t.id === action.teamId), 'Equipo inválido.');
      r.activeTeamId = action.teamId; s.status = 'ROUND_ACTIVE';
      if (r.revealedAnswerIndexes.length === q.answers.length) finish(action.teamId, r.basePoints);
      break;
    case 'reveal':
      requireRule(s.status === 'FACE_OFF' || s.status === 'ROUND_ACTIVE', 'No se puede revelar ahora.');
      reveal(action.answerIndex, true);
      if (s.status === 'ROUND_ACTIVE' && r.revealedAnswerIndexes.length === q.answers.length) finish(r.activeTeamId!, r.basePoints);
      break;
    case 'strike':
      requireRule(s.status === 'ROUND_ACTIVE', 'Selecciona primero el equipo en control.');
      r.strikes++;
      if (r.strikes >= s.config.maxStrikes) s.status = 'STEAL_PENDING';
      break;
    case 'stealSuccess': {
      requireRule(s.status === 'STEAL_PENDING', 'No hay oportunidad de robo.');
      reveal(action.answerIndex, s.config.includeStealAnswerPoints);
      finish(opponent(), r.basePoints); break;
    }
    case 'stealFailure':
      requireRule(s.status === 'STEAL_PENDING', 'No hay oportunidad de robo.');
      finish(r.activeTeamId!, r.basePoints); break;
    case 'revealRemaining':
      requireRule(s.status === 'ROUND_COMPLETED', 'La ronda aún no termina.');
      r.revealedAnswerIndexes = q.answers.map((_,i) => i); break;
    case 'next':
      requireRule(s.status === 'ROUND_COMPLETED', 'Termina la ronda primero.');
      if (r.roundIndex + 1 >= s.config.roundMultipliers.length) s.status = 'GAME_COMPLETED';
      else { s.currentRound = makeRound(s.config, s.questions, r.roundIndex + 1); s.status = 'FACE_OFF'; }
      break;
    case 'sound': s.soundsEnabled = action.enabled; break;
    default: throw new Error('Acción no válida para la partida.');
  }
  s.revision = previous.revision + 1;
  return s;
}
export function publicState(s: GameState): PublicGameState {
  const r = s.currentRound, q = s.questions[r.roundIndex];
  const answers: PublicAnswer[] = q.answers.map((a,i) => r.revealedAnswerIndexes.includes(i)
    ? {position: i+1, revealed: true, text: a.text, points: a.points} : {position: i+1, revealed: false});
  const tie = s.teams[0].score === s.teams[1].score;
  return { status: s.status, title: s.config.title, subtitle: s.config.subtitle, teams: s.teams,
    roundNumber: r.roundIndex+1, totalRounds: s.config.roundMultipliers.length, multiplier: r.multiplier,
    question: r.questionVisible ? q.question : null, answers, strikes: r.strikes, maxStrikes: s.config.maxStrikes,
    roundPoints: r.winnerTeamId ? r.awardedPoints : r.basePoints * r.multiplier,
    activeTeamId: r.activeTeamId, stealTeamId: s.status === 'STEAL_PENDING' ? s.teams.find(t => t.id !== r.activeTeamId)!.id : null,
    roundWinnerId: r.winnerTeamId, gameWinnerId: s.status === 'GAME_COMPLETED' && !tie ? [...s.teams].sort((a,b) => b.score-a.score)[0].id : null,
    isTie: s.status === 'GAME_COMPLETED' && tie, soundsEnabled: s.soundsEnabled,
    theme: s.config.theme, revision: s.revision };
}
