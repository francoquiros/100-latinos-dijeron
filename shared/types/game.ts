import type { ThemeId } from '../themes.js';

export interface TeamConfig { id: string; name: string }
export interface GameConfig {
  title: string; subtitle: string; teams: [TeamConfig, TeamConfig];
  roundMultipliers: number[]; roundCount?: number; maxStrikes: number;
  includeStealAnswerPoints: boolean; soundsEnabled: boolean; theme?: ThemeId;
}
export interface MultiplierRange { through: number | null; multiplier: number }
export type SetupConfig = Omit<GameConfig, 'roundMultipliers'> & (
  {roundMultipliers: number[]; roundMultiplierRanges?: never} |
  {roundMultiplierRanges: MultiplierRange[]; roundMultipliers?: never; roundCount: number}
);
export interface Answer { text: string; points: number }
export interface Question { id: string; question: string; answers: Answer[] }
export interface Team extends TeamConfig { score: number }
export type GameStatus = 'SETUP' | 'FACE_OFF' | 'ROUND_ACTIVE' | 'STEAL_PENDING' | 'ROUND_COMPLETED' | 'GAME_COMPLETED';
export interface RoundState {
  roundIndex: number; questionId: string; questionVisible: boolean;
  activeTeamId: string | null; strikes: number; multiplier: number;
  revealedAnswerIndexes: number[]; scoringAnswerIndexes: number[];
  basePoints: number; awardedPoints: number; winnerTeamId: string | null;
}
export interface GameState {
  status: GameStatus; config: GameConfig; questions: Question[];
  teams: [Team, Team]; currentRound: RoundState; soundsEnabled: boolean; revision: number;
}
export type PublicAnswer = { position: number; revealed: false } |
  { position: number; revealed: true; text: string; points: number };
export interface PublicGameState {
  status: GameStatus; title: string; subtitle: string; teams: [Team, Team];
  roundNumber: number | null; totalRounds: number; multiplier: number | null;
  question: string | null; answers: PublicAnswer[]; strikes: number; maxStrikes: number;
  roundPoints: number; activeTeamId: string | null; stealTeamId: string | null;
  roundWinnerId: string | null; gameWinnerId: string | null; isTie: boolean;
  soundsEnabled: boolean; revision: number; theme?: ThemeId;
}
export type GameAction =
  | { type: 'start'; roundCount?: number }
  | { type: 'resume' | 'reset' | 'undo' | 'strike' | 'stealFailure' | 'revealRemaining' | 'next' }
  | { type: 'setTeam'; teamId: string }
  | { type: 'showQuestion'; visible: boolean }
  | { type: 'reveal' | 'stealSuccess'; answerIndex: number }
  | { type: 'sound'; enabled: boolean };
export interface Draft { config: SetupConfig | null; questions: Question[] | null; configSource: string; questionsSource: string; errors: string[]; warnings: string[] }
export interface AdminSnapshot { game: GameState | null; draft: Draft; paused: boolean; canUndo: boolean; revision: number; recoveryWarning: string | null }
