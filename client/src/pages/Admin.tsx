import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Header, Connection } from '../components/Brand.js';
import { useGame } from '../context/GameContext.js';
import type { GameAction } from '../../../shared/types/game.js';
import { themeAppearance } from '../styles/theme.js';
export default function Admin() {
  const {admin,connected,act,error,clearError} = useGame();
  const [busy,setBusy] = useState(false);
  const navigate = useNavigate();
  if (!admin) return <div className="loading">Conectando al administrador…</div>;
  if (!admin.game || admin.paused) return <Navigate to="/setup" replace/>;
  const g=admin.game, r=g.currentRound, q=g.questions[r.roundIndex], done=g.status==='ROUND_COMPLETED', steal=g.status==='STEAL_PENDING';
  const name=(id:string|null)=>g.teams.find(t=>t.id===id)?.name ?? '—';
  async function send(a:GameAction) {
    if (busy) return;
    setBusy(true);
    if (await act(a) && a.type==='reset') navigate('/setup');
    setBusy(false);
  }
  const disabled=!connected||busy;
  return <div className="appShell" {...themeAppearance(g.config.theme)}><Header section="Administrador"/>
    <main className="adminPage">
      <div className="pageHeading"><div><div className="eyebrow">PARTIDA EN VIVO</div><h1>Control de juego</h1></div>
        <Connection connected={connected}/></div>
      {error && <div className="notice error" role="alert">{error}<button onClick={clearError}>Cerrar</button></div>}
      <div className="adminScore"><div><small>{g.teams[0].name}</small><strong>{g.teams[0].score}</strong></div>
        <div className="roundBadge"><small>RONDA</small><b>{r.roundIndex+1} / {g.config.roundMultipliers.length}</b><span>×{r.multiplier}</span></div>
        <div><small>{g.teams[1].name}</small><strong>{g.teams[1].score}</strong></div></div>
      <div className="adminGrid">
        <section className="panel">
          <div className="eyebrow">PREGUNTA ACTUAL</div><h2>{q.question}</h2>
          <button className="button secondary" disabled={disabled || !['FACE_OFF','ROUND_ACTIVE'].includes(g.status)}
            onClick={()=>void send({type:'showQuestion',visible:!r.questionVisible})}>{r.questionVisible?'Ocultar pregunta':'Mostrar pregunta'}</button>
          <div className="answerList">{q.answers.map((a,i)=>{
            const revealed=r.revealedAnswerIndexes.includes(i);
            return <div className={'adminAnswer '+(revealed?'revealed':'')} key={i}>
              <span className="index">{i+1}</span><span className="answerName">{a.text}</span><b>{a.points}</b>
              <button className="button mini" disabled={disabled || revealed || !(['FACE_OFF','ROUND_ACTIVE','STEAL_PENDING'].includes(g.status))}
                onClick={()=>void send({type:steal?'stealSuccess':'reveal',answerIndex:i})}>{revealed?'Visible':steal?'Robar':'Revelar'}</button>
            </div>;
          })}</div>
        </section>
        <aside className="panel controls">
          <div className="eyebrow">CONTROLES</div>
          <h2>{g.status==='FACE_OFF'?'Duelo inicial':g.status==='ROUND_ACTIVE'?'Turno activo':steal?'Oportunidad de robo':done?'Ronda terminada':'Partida terminada'}</h2>
          {g.status==='FACE_OFF' && <><p>Selecciona el equipo que ganó el duelo verbal.</p>
            {g.teams.map(t=><button className="button secondary full" disabled={disabled} key={t.id} onClick={()=>void send({type:'setTeam',teamId:t.id})}>{t.name} toma el control</button>)}</>}
          {g.status==='ROUND_ACTIVE' && <><p>En control · <b>{name(r.activeTeamId)}</b></p>
            <div className="strikeLine">{Array.from({length:g.config.maxStrikes},(_,i)=><span className={i<r.strikes?'hit':''} key={i}>×</span>)}</div>
            <button className="button danger full" disabled={disabled} onClick={()=>void send({type:'strike'})}>Registrar error</button></>}
          {steal && <><p>Intenta el robo · <b>{g.teams.find(t=>t.id!==r.activeTeamId)?.name}</b></p>
            <p>Selecciona una respuesta oculta o registra el robo fallido.</p>
            <button className="button danger full" disabled={disabled} onClick={()=>void send({type:'stealFailure'})}>Robo fallido</button></>}
          {done && <><p>Ganó <b>{name(r.winnerTeamId)}</b> · {r.awardedPoints} puntos</p>
            <button className="button secondary full" disabled={disabled} onClick={()=>void send({type:'revealRemaining'})}>Revelar restantes</button>
            <button className="button primary full" disabled={disabled} onClick={()=>void send({type:'next'})}>{r.roundIndex+1===g.config.roundMultipliers.length?'Ver ganador':'Siguiente ronda'} →</button></>}
          {g.status==='GAME_COMPLETED' && <p>Partida finalizada. Reinicia para jugar otra vez.</p>}
          <div className="metric"><small>Puntos de ronda</small><strong>{r.winnerTeamId?r.awardedPoints:r.basePoints*r.multiplier}</strong></div>
          <button className="button secondary full" disabled={disabled||!admin.canUndo} onClick={()=>void send({type:'undo'})}>↶ Deshacer</button>
          <label className="soundToggle"><input type="checkbox" checked={g.soundsEnabled} disabled={disabled}
            onChange={e=>void send({type:'sound',enabled:e.target.checked})}/> Sonidos habilitados</label>
          <Link to="/display" target="_blank" rel="noreferrer" className="textLink">Abrir presentación ↗</Link>
          <button className="button outline full" disabled={disabled} onClick={()=>{if(window.confirm('¿Reiniciar la partida y borrar los puntajes?')) void send({type:'reset'});}}>Reiniciar partida</button>
        </aside>
      </div>
    </main></div>;
}
