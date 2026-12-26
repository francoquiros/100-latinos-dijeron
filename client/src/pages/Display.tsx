import { useCallback, useEffect, useRef, useState } from 'react';
import { Mark } from '../components/Brand.js';
import { useGame } from '../context/GameContext.js';
import { themeAppearance } from '../styles/theme.js';
import { gameAudioSource } from '../gameAudio.js';

export default function Display() {
  const {display:d,connected,effectHandler,strikeNotice} = useGame();
  const audio=useRef<HTMLAudioElement|null>(null);
  const armed=useRef(false);
  const [audioError,setAudioError]=useState('');
  const soundEnabled = !!d?.soundsEnabled;
  const play = useCallback(async (effect: string) => {
    const player = audio.current;
    if (!player || !soundEnabled) return;
    setAudioError('');
    try {
      const source = gameAudioSource(effect);
      player.pause();
      if (player.src !== source) player.src = source;
      else player.currentTime = 0;
      await player.play();
      armed.current = true;
    } catch (error) {
      const name = error instanceof DOMException ? error.name : '';
      if (name === 'AbortError') return;
      armed.current = false;
      setAudioError(name === 'NotAllowedError'
        ? 'El navegador solicita un clic en el tablero para reproducir los efectos.'
        : 'No se pudo reproducir el sonido.');
    }
  },[soundEnabled]);
  useEffect(()=>{
    effectHandler.current=(effect:string)=>{void play(effect);};
    function prepareAudio() {
      if (soundEnabled && !armed.current) void play('silence');
    }
    // Use the same player for every effect, including after a browser-required gesture.
    window.addEventListener('click',prepareAudio,true);
    if (!soundEnabled) audio.current?.pause();
    return ()=>{
      window.removeEventListener('click',prepareAudio,true);
      effectHandler.current=null;
    };
  },[effectHandler, play, soundEnabled]);
  async function fullscreen() {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch { /* Browser may deny fullscreen. */ }
  }
  const teamName=(id:string|null)=>d?.teams.find(t=>t.id===id)?.name ?? '';
  return <main className="displayPage" {...themeAppearance(d?.theme)}>
    <audio ref={audio} preload="auto"/>
    {strikeNotice && <div key={strikeNotice.revision} className="strikeOverlay" role="status">
      <span className="strikeAnnouncement">{strikeNotice.count} {strikeNotice.count===1 ? 'fallo' : 'fallos'}</span>
      {Array.from({length:strikeNotice.count},(_,i)=><span className="strikeMark" aria-hidden="true" key={i}>✕</span>)}
    </div>}
    <div className="displayFrame">
      <div className="displayTools"><span className={'connection '+(connected?'online':'offline')}><i/>{connected?'En vivo':'Sin conexión'}</span>
        <div>
          {d && !d.soundsEnabled && <svg className="displayMute" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
            role="img" aria-label="Sonidos desactivados por el administrador">
            <title>Sonidos desactivados por el administrador</title>
            <path d="M11 5 6 9H3v6h3l5 4V5ZM16 9l5 6m0-6-5 6"/>
          </svg>}
          <button onClick={()=>void fullscreen()}>Pantalla completa</button>
        </div>
      </div>
      {d?.soundsEnabled && audioError && <small role="alert">{audioError}</small>}
      <header className="displayTitle"><div className="titleRule"><span/><Mark/><span/></div>
        <h1>{d?.title??'100 Latinos Dijeron'}</h1><p>{d?.subtitle??'Edición Navideña'}</p></header>
      {d && <>
        <section className="scoreboard" aria-label="Marcador">
          {d.teams.map((t,i)=><div key={t.id} className={'displayTeam team'+i+(d.activeTeamId===t.id?' current':'')}>
            <span>{t.name}</span><strong>{t.score}</strong></div>)}
          <div className="displayRound"><small>{d.roundNumber?'RONDA':'PREPARACIÓN'}</small>
            <b>{d.roundNumber?`${d.roundNumber} / ${d.totalRounds}`:'En espera'}</b>
            {d.multiplier && <em>×{d.multiplier}</em>}</div>
        </section>
        {d.status==='GAME_COMPLETED' ? <section className="winnerPanel"><Mark/><div className="eyebrow">RESULTADO FINAL</div>
          <h2>{d.isTie?'¡Empate!':`¡Gana ${teamName(d.gameWinnerId)}!`}</h2></section> :
        <section className="board">
          <div className="boardHeading"><span className="eyebrow">PREGUNTA DE LA RONDA</span>
            <h2>{d.question ?? (d.status==='SETUP'?'Preparando la partida':'Esperando la pregunta…')}</h2></div>
          {d.status==='SETUP' ? <div className="waiting"><Mark/><p>La partida comenzará pronto</p></div> :
          <div className="displayAnswers">{d.answers.map(a=><div className={'displayAnswer '+(a.revealed?'open':'closed')} key={a.position}>
            <span className="position">{a.position}</span>
            {a.revealed?<><b>{a.text}</b><strong>{a.points}</strong></>:<span className="hiddenLine"/>}
          </div>)}</div>}
        </section>}
        <footer className="displayFooter">
          <div className="displayStrikes"><small>ERRORES</small><div>{Array.from({length:d.maxStrikes},(_,i)=><span className={i<d.strikes?'hit':''} key={i}>×</span>)}</div></div>
          <div className="turnLabel">{d.status==='STEAL_PENDING'? `Robo · ${teamName(d.stealTeamId)}` :
            d.status==='ROUND_COMPLETED'? `Ronda para ${teamName(d.roundWinnerId)}` :
            d.status==='ROUND_ACTIVE'? `Turno de ${teamName(d.activeTeamId)}` : d.status==='FACE_OFF'?'Duelo inicial':d.status==='GAME_COMPLETED'?'Partida finalizada':'En espera'}</div>
          <div className="roundPoints"><small>PUNTOS DE RONDA</small><strong>{d.roundPoints}</strong></div>
        </footer>
      </>}
    </div>
  </main>;
}
