import { afterEach, describe, expect, it, vi } from 'vitest';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readStore, writeStore, type StoredState } from '../../server/src/persistence/store.js';
import { loadDefaults } from '../../server/src/config/load.js';
import { createGame, applyAction } from '../../server/src/engine/gameEngine.js';
import { configuredRoundCount, multipliersForRounds } from '../../shared/rounds.js';
let directory:string|undefined;
afterEach(async()=>{
  vi.unstubAllEnvs();
  if(directory) await rm(directory,{recursive:true,force:true});
  directory=undefined;
});
describe('persistencia',()=>{
  it('recupera la partida y rechaza archivos corruptos',async()=>{
    directory=await mkdtemp(join(tmpdir(),'latinos-store-'));vi.stubEnv('GAME_DATA_DIR',directory);
    expect(await readStore()).toBeNull();
    const draft=await loadDefaults();
    const config = draft.config!;
    const questions = draft.questions!;
    const roundMultipliers = multipliersForRounds(config, configuredRoundCount(config, questions.length));
    const game=createGame({...config,roundMultipliers},questions,1);
    const next=applyAction(game,{type:'setTeam',teamId:'A'});
    const stored:StoredState={version:1,revision:2,game:next,history:[game],draft};
    await writeStore(stored);
    expect((await readStore())?.game?.status).toBe('ROUND_ACTIVE');
    expect(JSON.parse(await readFile(join(directory,'game-state.json'),'utf8')).history).toHaveLength(1);
    await writeFile(join(directory,'game-state.json'),'{broken');
    await expect(readStore()).rejects.toThrow();
  });
});
