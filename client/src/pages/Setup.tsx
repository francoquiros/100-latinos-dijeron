import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Header, Connection, Mark } from '../components/Brand.js';
import SettingsDialog from '../components/SettingsDialog.js';
import QuestionsDialog from '../components/QuestionsDialog.js';
import { useGame } from '../context/GameContext.js';
import type { SetupConfig } from '../../../shared/types/game.js';
import { configuredRoundCount, multipliersForRounds, rangesFromMultipliers } from '../../../shared/rounds.js';
import { themeAppearance } from '../styles/theme.js';
interface SetupStatus {
  config: SetupConfig|null; configSource:string; questionsSource:string; questionCount:number;
  errors:string[]; warnings:string[]; canResume:boolean; active:boolean; recoveryWarning:string|null;
}
export default function Setup() {
  const {admin,connected,act,error,clearError} = useGame();
  const [status,setStatus] = useState<SetupStatus|null>(null);
  const [setupError,setSetupError] = useState<string|null>(null);
  const [busy,setBusy] = useState(false);
  const [editingSettings,setEditingSettings] = useState(false);
  const [editingQuestions,setEditingQuestions] = useState(false);
  const roundCount = status?.config ? configuredRoundCount(status.config, status.questionCount) : 0;
  const multiplierRanges = status?.config && roundCount
    ? rangesFromMultipliers(multipliersForRounds(status.config, roundCount)) : [];
  const navigate = useNavigate();
  useEffect(() => {
    let live=true;
    fetch('/api/setup/status').then(r=>r.json()).then(s=>{if(live)setStatus(s);}).catch(()=>{if(live)setSetupError('No se pudo consultar la configuración.');});
    return ()=>{live=false;};
  },[admin?.revision]);
  async function saveSetup(kind:'config'|'questions', body:unknown) {
    const res = await fetch('/api/setup/'+kind,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    const result = await res.json();
    if (!res.ok) throw new Error(result.error ?? 'No se pudo guardar la configuración.');
  }
  async function start(type:'start'|'resume'|'reset') {
    if (type==='start' && status?.canResume && !window.confirm('¿Reemplazar la partida guardada por una nueva?')) return;
    if (type==='reset' && !window.confirm('¿Descartar la partida guardada?')) return;
    if (type==='start' && !roundCount) return;
    setBusy(true);
    try {
      if (await act({type})) navigate(type==='reset'?'/setup':'/admin');
    } finally {
      setBusy(false);
    }
  }
  return <div className="appShell" {...themeAppearance(admin?.draft.config?.theme ?? status?.config?.theme)}><Header section="Configuración"/>
    <main className="setupPage">
      <section className="hero"><div className="heroOrnament"><Mark/></div><div className="eyebrow">CENTRO DE CONTROL</div>
        <h1>Prepara la partida</h1><p>Revisá las reglas y las preguntas antes de comenzar.</p>
        <Connection connected={connected}/></section>
      {(error || setupError || status?.recoveryWarning) && <div className="notice error" role="alert">{setupError || error || status?.recoveryWarning}<button onClick={()=>{setSetupError(null);clearError();}}>Cerrar</button></div>}
      {status && <>
        <div className="setupGrid">
          <section className="panel"><h2>Contenido del juego</h2>
            {(['config','questions'] as const).map(kind=><div className="fileRow" key={kind}>
              <div><strong>{kind==='config'?'Configuración':'Preguntas'}</strong><small>{kind==='config'?status.configSource:status.questionsSource}</small></div>
              <div className="setupFileActions">
                {kind==='config' && status.config && <button type="button" className="button secondary"
                  disabled={!connected||status.active||status.canResume||busy}
                  onClick={()=>{setSetupError(null);setEditingSettings(true);}}>Ajustes</button>}
                {kind==='questions' && <button type="button" className="button secondary" disabled={!admin||busy}
                  onClick={()=>{setSetupError(null);setEditingQuestions(true);}}>Ver preguntas</button>}
              </div>
            </div>)}
            {status.errors.map((e,i)=><p className="notice error" key={i}>{e}</p>)}
            {status.warnings.map((e,i)=><p className="notice warning" key={i}>{e}</p>)}
          </section>
          <section className="panel"><h2>Reglas de la partida</h2>
            {status.config && <><div className="teamsPreview"><span>{status.config.teams[0].name}</span><span>vs.</span><span>{status.config.teams[1].name}</span></div>
              <dl className="facts"><div><dt>Cantidad de rondas</dt><dd>{roundCount || '—'}</dd></div>
              <div><dt>Multiplicadores</dt><dd>{multiplierRanges.map((range,index)=>{
                const from = (multiplierRanges[index-1]?.through ?? 0) + 1;
                const end = range.through ?? roundCount;
                return <span className="multiplierSummary" key={from}>{from===end ? from : `${from}–${end}`} ×{range.multiplier}</span>;
              })}{!multiplierRanges.length && '—'}</dd></div>
              <div><dt>Errores para robo</dt><dd>{status.config.maxStrikes}</dd></div>
              <div><dt>Preguntas disponibles</dt><dd>{status.questionCount}</dd></div></dl>
              <p id="round-selection-hint">Al iniciar se sortean las preguntas sin repetir.</p></>}
          </section>
        </div>
        <div className="setupActions">
          {status.active ? <Link className="button primary" to="/admin">Ir al administrador</Link> : <>
            <button className="button primary" disabled={!connected || busy || !roundCount || !!status.errors.length} onClick={()=>void start('start')}>Iniciar partida <span>→</span></button>
            {status.canResume && <><button className="button secondary" onClick={()=>void start('resume')}>Recuperar partida</button>
              <button className="button secondary" onClick={()=>void start('reset')}>Descartar guardado</button></>}
          </>}
          <Link className="textLink" to="/display" target="_blank" rel="noreferrer">Abrir presentación ↗</Link>
        </div>
      </>}
      {editingSettings && status?.config && <SettingsDialog config={status.config}
        questionCount={status.questionCount} onClose={()=>setEditingSettings(false)}
        onSave={config=>saveSetup('config', config)}/>}
      {editingQuestions && admin && <QuestionsDialog questions={admin.draft.questions ?? []} revision={admin.revision}
        editable={connected && !admin.game} onClose={()=>setEditingQuestions(false)}
        onSave={(scope, expectedRevision, questions)=>saveSetup('questions', {scope, expectedRevision, questions})}/>}
    </main></div>;
}
