import { useEffect, useRef, useState } from 'react';
import { editedQuestionsSchema, questionsSchema } from '../../../shared/schemas/game.js';
import type { Answer, Question } from '../../../shared/types/game.js';

type SaveScope = 'game' | 'default';
interface QuestionsDialogProps {
  questions: Question[];
  revision: number;
  editable: boolean;
  onClose: () => void;
  onSave: (scope: SaveScope, revision: number, questions: Question[]) => Promise<void>;
}

export default function QuestionsDialog({questions, revision, editable, onClose, onSave}: QuestionsDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [bank, setBank] = useState(questions);
  const [baseRevision] = useState(revision);
  const [selectedId, setSelectedId] = useState(questions[0]?.id);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const selected = bank.find(question=>question.id===selectedId);
  const total = selected?.answers.reduce((sum, answer)=>sum + answer.points, 0) ?? 0;

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  function updateQuestion(patch: Partial<Question>) {
    setBank(current=>current.map(question=>question.id===selectedId ? {...question,...patch} : question));
  }

  function updateAnswer(index: number, patch: Partial<Answer>) {
    if (selected) updateQuestion({answers:selected.answers.map((answer,i)=>i===index ? {...answer,...patch} : answer)});
  }

  function addQuestion() {
    let number = bank.length + 1;
    const ids = new Set(bank.map(question=>question.id));
    while (ids.has('editor-' + number)) number++;
    const id = 'editor-' + number;
    setBank([...bank,{id,question:'',answers:[{text:'',points:100}]}]);
    setSelectedId(id);
    setError('');
  }

  function removeQuestion() {
    const index = bank.findIndex(question=>question.id===selectedId);
    const remaining = bank.filter(question=>question.id!==selectedId);
    setBank(remaining);
    setSelectedId(remaining[Math.min(index,remaining.length-1)]?.id);
    setError('');
  }

  function parseBank(forSave: boolean) {
    const parsed = (forSave ? editedQuestionsSchema : questionsSchema).safeParse(bank);
    if (parsed.success) return parsed.data;
    const issue = parsed.error.issues[0];
    const index = issue.path[0];
    if (typeof index === 'number') setSelectedId(bank[index]?.id);
    setError(typeof index === 'number' ? `Pregunta ${index+1}. ${issue.message}` : issue.message);
    return null;
  }

  async function save(scope: SaveScope) {
    if (!editable || saving) return;
    setError('');
    const validated = parseBank(true);
    if (!validated) return;
    if (scope === 'default' && !window.confirm('¿Usar este banco como predeterminado para las próximas partidas? Se reemplazará el banco predeterminado actual.')) return;
    setSaving(true);
    try {
      await onSave(scope, baseRevision, validated);
      dialog.current?.close();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo guardar el banco.');
    } finally {
      setSaving(false);
    }
  }

  function download() {
    setError('');
    const validated = parseBank(false);
    if (!validated) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(validated, null, 2) + '\n'], {type:'application/json'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'questions.json';
    link.click();
    window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  }

  return <dialog ref={dialog} className="panel settingsDialog questionsDialog" aria-labelledby="questions-title"
    onClose={onClose} onCancel={event=>{if(saving) event.preventDefault();}}>
    <h2 id="questions-title">Banco de preguntas</h2>
    {!editable && <p>Reiniciá la partida para editar el banco.</p>}
    <div className="questionEditor">
      <aside className="questionPicker" aria-label="Preguntas del banco">
        {editable && <button type="button" className="button secondary" disabled={saving} onClick={addQuestion}>Agregar pregunta</button>}
        <ol>
          {bank.map((question,index)=><li key={question.id}>
            <button type="button" aria-current={question.id===selectedId ? 'true' : undefined} disabled={saving}
              onClick={()=>{setSelectedId(question.id);setError('');}}>
              {index+1}. {question.question.trim() || 'Nueva pregunta'}
            </button>
          </li>)}
        </ol>
      </aside>
      {selected ? <section className="questionDetails" aria-label="Detalle de la pregunta">
        <fieldset disabled={!editable || saving}>
          <label>Pregunta
            <textarea rows={2} value={selected.question} onChange={event=>updateQuestion({question:event.target.value})}/>
          </label>
          <div className="answerEditorTotal" aria-live="polite">Total: {total} / 100 puntos</div>
          {selected.answers.map((answer,index)=><div className="answerEditorRow" key={index}>
            <label>Respuesta {index+1}
              <input value={answer.text} onChange={event=>updateAnswer(index,{text:event.target.value})}/>
            </label>
            <label>Puntos
              <input type="number" min="1" max="100" step="1" value={answer.points || ''}
                onChange={event=>updateAnswer(index,{points:event.target.valueAsNumber || 0})}/>
            </label>
            {editable && <button type="button" className="button secondary" aria-label={`Eliminar respuesta ${index+1}`}
              onClick={()=>updateQuestion({answers:selected.answers.filter((_,i)=>i!==index)})}>Quitar</button>}
          </div>)}
          {editable && <div className="settingsActions">
            <button type="button" className="button secondary"
              onClick={()=>updateQuestion({answers:[...selected.answers,{text:'',points:0}]})}>Agregar respuesta</button>
            <button type="button" className="button outline" onClick={removeQuestion}>Eliminar pregunta</button>
          </div>}
        </fieldset>
      </section> : <p>No hay preguntas en el banco.</p>}
    </div>
    {error && <p role="alert" className="notice error">{error}</p>}
    <div className="settingsActions">
      <button type="button" className="button secondary" disabled={saving} onClick={()=>dialog.current?.close()}>Cerrar</button>
      <button type="button" className="button secondary" disabled={saving||!bank.length} onClick={download}>Descargar copia</button>
      {editable && <>
        <button type="button" className="button secondary" disabled={saving} onClick={()=>void save('default')}>Guardar como predeterminado</button>
        <button type="button" className="button primary" disabled={saving} onClick={()=>void save('game')}>Guardar para la partida</button>
      </>}
    </div>
  </dialog>;
}
