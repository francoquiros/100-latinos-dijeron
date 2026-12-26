import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { MultiplierRange, SetupConfig } from '../../../shared/types/game.js';
import { configuredRoundCount, rangesFromMultipliers } from '../../../shared/rounds.js';
import { defaultTheme, palettes, themeIds } from '../../../shared/themes.js';
import { themeAppearance } from '../styles/theme.js';

interface SettingsDialogProps {
  config: SetupConfig;
  questionCount: number;
  onClose: () => void;
  onSave: (config: SetupConfig) => Promise<void>;
}

export default function SettingsDialog({config, questionCount, onClose, onSave}: SettingsDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [settings, setSettings] = useState(() => ({
    ...config, roundCount: configuredRoundCount(config, questionCount || Infinity)
  }));
  const [ranges, setRanges] = useState(() =>
    config.roundMultiplierRanges ?? rangesFromMultipliers(config.roundMultipliers));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const theme = settings.theme ?? defaultTheme;

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  function setTeamName(index: 0 | 1, name: string) {
    setSettings(current => {
      const teams: SetupConfig['teams'] = [...current.teams];
      teams[index] = {...teams[index], name};
      return {...current, teams};
    });
  }

  function updateRange(index: number, change: Partial<MultiplierRange>) {
    setRanges(current => current.map((range, i) => i === index ? {...range, ...change} : range));
  }

  function addRange() {
    setRanges(current => {
      const final = current[current.length - 1];
      const next = (current.at(-2)?.through || 0) + 1;
      return [...current.slice(0, -1), {through:next, multiplier:final.multiplier}, final];
    });
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setError('');
    setSaving(true);
    try {
      const {roundMultipliers: _legacy, ...base} = settings;
      await onSave({...base, roundMultiplierRanges:ranges});
      dialog.current?.close();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudieron guardar los ajustes.');
    } finally {
      setSaving(false);
    }
  }

  return <dialog ref={dialog} className="panel settingsDialog" aria-labelledby="settings-title" {...themeAppearance(theme)}
    onClose={onClose} onCancel={event => { if (saving) event.preventDefault(); }}>
    <h2 id="settings-title">Ajustes de la partida</h2>
    <form onSubmit={event => void save(event)}>
      <fieldset disabled={saving} className="settingsFields">
        <fieldset className="themePicker" aria-describedby="theme-swatch-order">
          <legend>Tema de colores</legend>
          <p id="theme-swatch-order">Las muestras van de primario a secundario y acento.</p>
          <div className="themeOptions">
            {themeIds.map(id => {
              const palette = palettes[id];
              return <label className="themeOption" key={id} data-selected={theme===id}>
                <span className="themeOptionTitle">
                  <input type="radio" name="color-theme" value={id} checked={theme===id}
                    onChange={()=>setSettings(current=>({...current,theme:id}))}/>
                  {palette.name}
                </span>
                <span className="themeSwatches" aria-hidden="true">
                  <span title="Primario" style={{backgroundColor:palette.primary}}/>
                  <span title="Secundario" style={{backgroundColor:palette.secondary}}/>
                  <span title="Acento" style={{backgroundColor:palette.accent}}/>
                </span>
              </label>;
            })}
          </div>
        </fieldset>
        <label>Título
          <input required value={settings.title} onChange={e=>setSettings({...settings,title:e.target.value})}/>
        </label>
        <label>Subtítulo
          <input value={settings.subtitle} onChange={e=>setSettings({...settings,subtitle:e.target.value})}/>
        </label>
        <label>Nombre del equipo A
          <input required value={settings.teams[0].name} onChange={e=>setTeamName(0,e.target.value)}/>
        </label>
        <label>Nombre del equipo B
          <input required value={settings.teams[1].name} onChange={e=>setTeamName(1,e.target.value)}/>
        </label>
        <label>Errores antes del robo
          <input required type="number" min="1" step="1" value={settings.maxStrikes || ''}
            onChange={e=>setSettings({...settings,maxStrikes:e.target.valueAsNumber})}/>
        </label>
        <label>Cantidad de rondas
          <input required type="number" min="1" max={questionCount || undefined} step="1"
            value={settings.roundCount || ''} onChange={e=>setSettings({...settings,roundCount:e.target.valueAsNumber})}/>
        </label>
        <fieldset className="settingsRanges">
          <legend>Multiplicadores por rango</legend>
          <p>El último rango se aplica hasta el final de la partida.</p>
          {ranges.map((range, index) => {
            const from = (ranges[index - 1]?.through || 0) + 1;
            return <div className="settingsRange" role="group" aria-label={`Rango ${index + 1}`} key={index}>
              <span>Desde la ronda {from}</span>
              {range.through === null ? <span>Hasta el final</span> :
                <label>Hasta la ronda
                  <input required type="number" min={from} step="1" value={range.through || ''}
                    onChange={e=>updateRange(index, {through:e.target.valueAsNumber})}/>
                </label>}
              <label>Multiplicador
                <input required type="number" min="1" step="1" value={range.multiplier || ''}
                  onChange={e=>updateRange(index, {multiplier:e.target.valueAsNumber})}/>
              </label>
              {range.through !== null && <button type="button" className="button secondary"
                onClick={()=>setRanges(current=>current.filter((_,i)=>i!==index))}>Quitar rango</button>}
            </div>;
          })}
          <button type="button" className="button secondary" onClick={addRange}>Agregar rango</button>
        </fieldset>
        <label className="soundToggle">
          <input type="checkbox" checked={settings.includeStealAnswerPoints}
            onChange={e=>setSettings({...settings,includeStealAnswerPoints:e.target.checked})}/>
          Sumar los puntos de la respuesta del robo
        </label>
        <label className="soundToggle">
          <input type="checkbox" checked={settings.soundsEnabled}
            onChange={e=>setSettings({...settings,soundsEnabled:e.target.checked})}/>
          Activar sonidos al iniciar
        </label>
      </fieldset>
      {error && <p className="notice error" role="alert">{error}</p>}
      <div className="settingsActions">
        <button type="button" className="button secondary" disabled={saving} onClick={()=>dialog.current?.close()}>Cancelar</button>
        <button type="submit" className="button primary" disabled={saving}>{saving ? 'Guardando…' : 'Guardar ajustes'}</button>
      </div>
    </form>
  </dialog>;
}
