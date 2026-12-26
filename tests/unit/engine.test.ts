import { describe, expect, it } from 'vitest';
import { applyAction, createGame, publicState } from '../../server/src/engine/gameEngine.js';
import { configSchema, questionsSchema, setupConfigSchema, validatePair } from '../../shared/schemas/game.js';
import { multipliersForRounds } from '../../shared/rounds.js';
import type { GameAction, GameConfig, GameState, Question } from '../../shared/types/game.js';
const config: GameConfig = {
  title:'Juego',subtitle:'Navidad',teams:[{id:'A',name:'A'},{id:'B',name:'B'}],
  roundMultipliers:[1,2,3],maxStrikes:3,includeStealAnswerPoints:true,soundsEnabled:true
};
const questions: Question[] = Array.from({length:3},(_,i)=>({id:'q'+i,question:'Pregunta '+i,
  answers:[{text:'Uno',points:50},{text:'Dos',points:30},{text:'Tres',points:20}]}));
const initial = () => createGame(config,questions,0);
const run = (s:GameState,...actions:GameAction[]) => actions.reduce(applyAction,s);
const active: GameAction = {type:'setTeam',teamId:'A'};
const strike: GameAction = {type:'strike'};
describe('configuración',()=>{
  it('aplica los rangos por número de ronda y valida sus límites',()=>{
    const {roundMultipliers: _legacy, ...base} = config;
    const ranges = [{through:2,multiplier:1},{through:4,multiplier:2},{through:null,multiplier:3}];
    const setup = setupConfigSchema.parse({...base,roundCount:5,roundMultiplierRanges:ranges});
    expect(multipliersForRounds(setup,3)).toEqual([1,1,2]);
    expect(multipliersForRounds(setup,7)).toEqual([1,1,2,2,3,3,3]);
    expect(multipliersForRounds(config,2)).toEqual([1,2]);
    expect(setupConfigSchema.safeParse({...setup,roundMultiplierRanges:[ranges[0],ranges[0],ranges[2]]}).success).toBe(false);
    expect(setupConfigSchema.safeParse({...setup,roundMultiplierRanges:ranges.slice(0,2)}).success).toBe(false);
  });
  it('valida equipos, preguntas y totales',()=>{
    expect(configSchema.safeParse(config).success).toBe(true);
    expect(configSchema.safeParse({...config,teams:[config.teams[0],config.teams[0]]}).success).toBe(false);
    expect(questionsSchema.safeParse(questions).success).toBe(true);
    expect(questionsSchema.safeParse([{...questions[0],answers:[{text:'A',points:101}]}]).success).toBe(false);
    expect(questionsSchema.safeParse([{...questions[0],answers:[{text:'A',points:20},{text:'a',points:10}]}]).success).toBe(false);
    expect(validatePair(config,questions.slice(0,1)).errors).toHaveLength(1);
    expect(validatePair(config,[{...questions[0],answers:[{text:'A',points:10}]}]).warnings).toHaveLength(1);
  });
});
describe('motor',()=>{
  it('ordena respuestas y filtra información privada',()=>{
    const s=createGame(config,[{...questions[0],answers:[...questions[0].answers].reverse()},...questions.slice(1)],0);
    expect(s.questions[0].answers[0].text).toBe('Uno');
    expect(publicState(s).question).toBeNull();
    expect(publicState(s).answers[0]).toEqual({position:1,revealed:false});
    const p=publicState(run(s,{type:'showQuestion',visible:true},{type:'reveal',answerIndex:0}));
    expect(p.question).toBe('Pregunta 0');
    expect(p.answers[0]).toEqual({position:1,revealed:true,text:'Uno',points:50});
    expect(JSON.stringify(p)).not.toContain('Dos');
    expect(JSON.stringify(p)).not.toContain('Pregunta 1');
  });
  it('espera al equipo si se revelan todas durante el duelo',()=>{
    const s=run(initial(),...[0,1,2].map(answerIndex=>({type:'reveal',answerIndex} as const)));
    expect(s.status).toBe('FACE_OFF');
    const end=run(s,active);
    expect(end.status).toBe('ROUND_COMPLETED');expect(end.teams[0].score).toBe(100);
  });
  it('rechaza acciones inválidas y duplicadas sin mutar',()=>{
    const s=run(initial(),active,{type:'reveal',answerIndex:0});
    expect(()=>run(s,{type:'reveal',answerIndex:0})).toThrow();
    expect(()=>run(s,{type:'next'})).toThrow();
    expect(()=>run(s,{type:'setTeam',teamId:'B'})).toThrow();
    expect(s.currentRound.basePoints).toBe(50);
  });
  it('roba con y sin puntos de respuesta y aplica multiplicador una vez',()=>{
    for (const includeStealAnswerPoints of [true,false]) {
      const s=createGame({...config,includeStealAnswerPoints},questions,0);
      const end=run(s,active,{type:'reveal',answerIndex:0},strike,strike,strike,{type:'stealSuccess',answerIndex:1});
      expect(end.teams[1].score).toBe(includeStealAnswerPoints?80:50);
      const next=run(end,{type:'revealRemaining'},{type:'next'},active,{type:'reveal',answerIndex:0},
        strike,strike,strike,{type:'stealFailure'});
      expect(next.teams[0].score).toBe(100);
      expect(next.teams[1].score).toBe(end.teams[1].score);
    }
  });
  it('completa las rondas y detecta empate',()=>{
    let s=initial();
    for (let i=0;i<3;i++) {
      s=run(s,active,strike,strike,strike,{type:'stealSuccess',answerIndex:0},{type:'next'});
    }
    expect(s.status).toBe('GAME_COMPLETED');expect(s.teams[1].score).toBe(300);
    const tie={...s,teams:[{...s.teams[0],score:50},{...s.teams[1],score:50}] as GameState['teams']};
    expect(publicState(tie).isTie).toBe(true);expect(publicState(tie).gameWinnerId).toBeNull();
  });
  it('revelar después del cierre no suma puntos',()=>{
    const s=run(initial(),active,{type:'reveal',answerIndex:0},strike,strike,strike,{type:'stealFailure'});
    const next=run(s,{type:'revealRemaining'});
    expect(next.teams[0].score).toBe(50);expect(next.currentRound.scoringAnswerIndexes).toEqual([0]);
    expect(next.currentRound.revealedAnswerIndexes).toEqual([0,1,2]);
  });
});
