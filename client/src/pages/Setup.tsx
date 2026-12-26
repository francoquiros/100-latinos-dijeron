import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Header, Connection, Mark } from '../components/Brand.js';
import { useGame } from '../context/GameContext.js';
import type { GameConfig } from '../../../shared/types/game.js';
interface SetupStatus {
  config: GameConfig|null; configSource:string; questionsSource:string; questionCount:number;
  errors:string[]; warnings:string[]; canResume:boolean; active:boolean; recoveryWarning:string|null;
}
export default function Setup() {
  const {admin,connected,act,error,clearError} = useGame();
  const [status,setStatus] = useState<SetupStatus|null>(null);
  const [fileError,setFileError] = useState<string|null>(null);
  const [busy,setBusy] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    let live=true;
    fetch('/api/setup/status').then(r=>r.json()).then(s=>{if(live)setStatus(s);}).catch(()=>{if(live)setFileError('No se pudo consultar la configuración.');});
    return ()=>{live=false;};
  },[admin?.revision]);
  async function upload(kind:'config'|'questions', file?:File) {
    if (!file) return;
    setFileError(null); setBusy(true);
    try {
      if (file.size > 2*1024*1024) throw new Error('El archivo supera el límite de 2 MB.');
      const body = JSON.parse(await file.text());
      const res = await fetch('/api/setup/'+kind,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      const result = await res.json();
      if (!res.ok) throw new Error(result.error ?? 'Archivo inválido.');
    } catch(e) {setFileError((e as Error).message);}
    finally {setBusy(false);}
  }
  async function start(type:'start'|'resume'|'reset') {
    if (type==='start' && status?.canResume && !window.confirm('¿Reemplazar la partida guardada por una nueva?')) return;
    if (type==='reset' && !window.confirm('¿Descartar la partida guardada?')) return;
    if (await act({type})) navigate(type==='reset'?'/setup':'/admin');
  }
  return <div className="appShell"><Header section="Configuración"/>
    <main className="setupPage">
      <section className="hero"><div className="heroOrnament"><Mark/></div><div className="eyebrow">CENTRO DE CONTROL</div>
        <h1>Prepara la partida</h1><p>Configura los archivos y revisa los detalles antes de comenzar.</p>
        <Connection connected={connected}/></section>
      {(error || fileError || status?.recoveryWarning) && <div className="notice error" role="alert">{fileError || error || status?.recoveryWarning}<button onClick={()=>{setFileError(null);clearError();}}>Cerrar</button></div>}
      {status && <>
        <div className="setupGrid">
          <section className="panel"><div className="eyebrow">01 / ARCHIVOS</div><h2>Contenido del juego</h2>
            {(['config','questions'] as const).map(kind=><div className="fileRow" key={kind}>
              <div><strong>{kind==='config'?'Configuración':'Preguntas'}</strong><small>{kind==='config'?status.configSource:status.questionsSource}</small></div>
              <label className={'button secondary upload '+((status.active||busy||status.canResume)?'disabled':'')}>Reemplazar
                <input type="file" accept=".json,application/json" disabled={status.active||status.canResume||busy} onChange={e=>{void upload(kind,e.target.files?.[0]);e.target.value='';}}/>
              </label>
            </div>)}
            {status.errors.map((e,i)=><p className="notice error" key={i}>{e}</p>)}
            {status.warnings.map((e,i)=><p className="notice warning" key={i}>{e}</p>)}
          </section>
          <section className="panel"><div className="eyebrow">02 / RESUMEN</div><h2>Reglas de la partida</h2>
            {status.config && <><div className="teamsPreview"><span>{status.config.teams[0].name}</span><span>vs.</span><span>{status.config.teams[1].name}</span></div>
              <dl className="facts"><div><dt>Rondas</dt><dd>{status.config.roundMultipliers.length}</dd></div>
              <div><dt>Multiplicadores</dt><dd>{status.config.roundMultipliers.map(n=>'×'+n).join(' · ')}</dd></div>
              <div><dt>Errores para robo</dt><dd>{status.config.maxStrikes}</dd></div>
              <div><dt>Preguntas disponibles</dt><dd>{status.questionCount}</dd></div></dl></>}
          </section>
        </div>
        <div className="setupActions">
          {status.active ? <Link className="button primary" to="/admin">Ir al administrador</Link> : <>
            <button className="button primary" disabled={!connected || busy || !!status.errors.length} onClick={()=>void start('start')}>Iniciar partida <span>→</span></button>
            {status.canResume && <><button className="button secondary" onClick={()=>void start('resume')}>Recuperar partida</button>
              <button className="button secondary" onClick={()=>void start('reset')}>Descartar guardado</button></>}
          </>}
          <Link className="textLink" to="/display" target="_blank" rel="noreferrer">Abrir presentación ↗</Link>
        </div>
      </>}
    </main></div>;
}
