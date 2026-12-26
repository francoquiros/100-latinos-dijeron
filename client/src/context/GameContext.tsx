import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { io, type Socket } from 'socket.io-client';
import type { AdminSnapshot, GameAction, PublicGameState } from '../../../shared/types/game.js';

const events: Record<GameAction['type'], string> = {
  start:'game:start', resume:'game:resume', reset:'game:reset', undo:'game:undo', sound:'game:setSound',
  setTeam:'round:setTeam', showQuestion:'round:showQuestion', reveal:'round:revealAnswer', strike:'round:addStrike',
  stealSuccess:'round:stealSuccess', stealFailure:'round:stealFailure', revealRemaining:'round:revealRemaining', next:'round:next'
};
interface ContextValue {
  admin: AdminSnapshot | null; display: PublicGameState | null; connected: boolean;
  strikeNotice: {count:number;revision:number} | null;
  error: string | null; clearError: () => void;
  act: (action: GameAction) => Promise<boolean>;
  effectHandler: React.MutableRefObject<((effect: string) => void) | null>;
}
const GameContext = createContext<ContextValue | null>(null);
export function GameProvider({role,children}: {role:'admin'|'display';children:ReactNode}) {
  const [admin,setAdmin] = useState<AdminSnapshot|null>(null);
  const [display,setDisplay] = useState<PublicGameState|null>(null);
  const [strikeNotice,setStrikeNotice] = useState<ContextValue['strikeNotice']>(null);
  const [connected,setConnected] = useState(false);
  const [error,setError] = useState<string|null>(null);
  const socket = useRef<Socket|null>(null), revision = useRef(0);
  const effectHandler = useRef<((effect:string)=>void)|null>(null);
  useEffect(() => {
    setAdmin(null); setDisplay(null); setConnected(false); setError(null);
    let previous: PublicGameState | undefined;
    let strikeTimer: ReturnType<typeof setTimeout> | undefined;
    function hideStrikes() {
      clearTimeout(strikeTimer);
      setStrikeNotice(null);
    }
    const s = io(); socket.current = s;
    s.on('connect', () => {setConnected(true); s.emit('game:join',role);});
    s.on('disconnect', () => {
      previous = undefined;
      hideStrikes();
      setConnected(false);
    });
    s.on('game:adminState', (v:AdminSnapshot) => {revision.current=v.revision; setAdmin(v);});
    s.on('game:publicState', (v:PublicGameState) => {
      // The first snapshot after joining only restores the board.
      if (previous) {
        const sameRound = previous.roundNumber === v.roundNumber;
        if (sameRound && previous.status === 'ROUND_ACTIVE' && v.strikes > previous.strikes) {
          clearTimeout(strikeTimer);
          setStrikeNotice({count:v.strikes,revision:v.revision});
          strikeTimer = setTimeout(hideStrikes,1000);
        } else if (!sameRound || v.strikes < previous.strikes) {
          hideStrikes();
        }
      }
      previous = v;
      revision.current=v.revision;
      setDisplay(v);
    });
    s.on('game:effect', (effect:string) => effectHandler.current?.(effect));
    return () => {s.disconnect(); clearTimeout(strikeTimer); socket.current=null;};
  },[role]);
  async function act(action:GameAction) {
    setError(null);
    if (!socket.current?.connected) {setError('Sin conexión. Espera a que se reconecte.'); return false;}
    const {type,...payload} = action;
    return new Promise<boolean>(resolve => {
      socket.current!.timeout(5000).emit(events[type], {...payload,expectedRevision:revision.current},
        (err:Error|null, result:{ok:boolean;error?:string}) => {
          if (err || !result?.ok) {setError(result?.error ?? 'No se pudo confirmar la acción. Revisa el estado.'); resolve(false);}
          else resolve(true);
        });
    });
  }
  return <GameContext.Provider value={{admin,display,strikeNotice,connected,error,clearError:()=>setError(null),act,effectHandler}}>{children}</GameContext.Provider>;
}
export function useGame() {
  const c = useContext(GameContext);
  if (!c) throw new Error('GameProvider requerido');
  return c;
}
