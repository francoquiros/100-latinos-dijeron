import { useEffect, useRef, useState } from 'react';
import { Mark } from '../components/Brand.js';
import { useGame } from '../context/GameContext.js';

export default function Display() {
  const {display:d,connected,effectHandler} = useGame();
  const audio=useRef<AudioContext|null>(null);
  const [audioReady,setAudioReady]=useState(false);
  const enabled=useRef(false);
  enabled.current=!!d?.soundsEnabled;
  useEffect(()=>{
    effectHandler.current=(effect:string)=>{
      const ctx=audio.current;
      if (!ctx || ctx.state!=='running' || !enabled.current) return;
      // Short local interface signals, synthesized only after a user activates audio.
      const tones:Record<string,[number,number,number]>={correct:[760,0.12,0.07],strike:[145,0.22,0.09],steal:[380,0.18,0.07],round:[620,0.22,0.08],game:[880,0.32,0.08]};
      const [frequency,duration,volume]=tones[effect]??tones.correct;
      const oscillator=ctx.createOscillator(), gain=ctx.createGain(), now=ctx.currentTime;
      oscillator.type=effect==='strike'?'triangle':'sine'; oscillator.frequency.value=frequency;
      gain.gain.setValueAtTime(0.001,now); gain.gain.exponentialRampToValueAtTime(volume,now+0.015);
      gain.gain.exponentialRampToValueAtTime(0.001,now+duration);
      oscillator.connect(gain);gain.connect(ctx.destination);oscillator.start(now);oscillator.stop(now+duration+0.02);
    };
    return ()=>{effectHandler.current=null;};
  },[effectHandler]);
  useEffect(()=>()=>{void audio.current?.close();},[]);
  async function activate() {
    try {
      if (!audio.current) audio.current=new AudioContext();
      await audio.current.resume(); setAudioReady(audio.current.state==='running');
    } catch {setAudioReady(false);}
  }
  async function fullscreen() {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch { /* Browser may deny fullscreen. */ }
  }
  const teamName=(id:string|null)=>d?.teams.find(t=>t.id===id)?.name ?? '';
  return <main className="displayPage">
    <div className="displayFrame">
      <div className="displayTools"><span className={'connection '+(connected?'online':'offline')}><i/>{connected?'En vivo':'Sin conexión'}</span>
        <div><button onClick={()=>void activate()}>{audioReady?'Audio activo':'Activar audio'}</button><button onClick={()=>void fullscreen()}>Pantalla completa</button></div></div>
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
