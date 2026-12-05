import { ArrowRight, Delete, Disc, Keyboard, Minus, Plus, X } from 'lucide-react';
import type { WeightUnit } from '../engine/weightUnits.js';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { barWeights, plateBreakdown, readPlatePreference, writePlatePreference, type PlatePreference } from '../engine/plates.js';
import { createPortal } from 'react-dom';

export const WORKOUT_KEYPAD_OPEN = 'forge:workout-keypad';
export function WorkoutNumericKeypad({ label, value, integer, negative, forceNegative = false, keepSign = false, step, min, max, input, plates, onChange, onClose, onRegisterBack }: {
  forceNegative?: boolean;
  /** Typing over a negative value keeps its minus (bodyweight exercises logged with assistance). */
  keepSign?: boolean;
  plates?: WeightUnit; label: string; value: string; integer: boolean; negative: boolean; step: number; min: number; max: number; input: HTMLInputElement | null; onChange: (value: string) => void; onClose: () => void;
  /** Optional hook to bind hardware/Telegram Back button to closing the keypad. */
  onRegisterBack?: (close: () => void) => void | (() => void);
}) {
  const owner = useId(), root = useRef<HTMLElement>(null), replace = useRef(true), latest = useRef(value);
  latest.current = value;
  const ru = document.documentElement.lang !== 'en';
  const [plate, setPlate] = useState(readPlatePreference);
  const changePlate = (next: PlatePreference) => { setPlate(next); writePlatePreference(next); };
  const loading = plates && plate.open ? plateBreakdown(Number(value.replace(',', '.')), plate.bar[plates], plates) : null;
  const plateNumber = (number: number) => String(number).replace('.', ru ? ',' : '.');
  const plateTitle = ru ? 'Блины на гриф' : 'Barbell plates';
  useEffect(() => onRegisterBack?.(onClose), [onClose, onRegisterBack]);
  useLayoutEffect(() => {
    const html = document.documentElement, node = root.current!;
    const measure = () => { html.dataset.workoutKeypad = owner; html.style.setProperty('--workout-keypad-height', `${Math.ceil(node.getBoundingClientRect().height)}px`); };
    measure(); const observer = new ResizeObserver(measure); observer.observe(node);
    const frame = requestAnimationFrame(() => {
      const dock = input?.closest<HTMLElement>('.workout-entry-dock');
      if (!dock) input?.scrollIntoView({ block: 'center' });
      else if (input) {
        const field = input.getBoundingClientRect(), band = dock.getBoundingClientRect();
        if (field.bottom > band.bottom) dock.scrollTop += field.bottom - band.bottom + 8;
        else if (field.top < band.top) dock.scrollTop += field.top - band.top - 8;
      }
    });
    const onOpen = (event: Event) => { if ((event as CustomEvent).detail !== input) onClose(); };
    window.addEventListener(WORKOUT_KEYPAD_OPEN, onOpen);
    // Close on the completed tap, not on touch-down: closing earlier moves the dock from under the finger and the tap on Add is lost.
    const outside = (event: MouseEvent) => { if (event.target instanceof Element && !event.target.closest('.workout-keypad, input[data-workout-number]')) onClose(); };
    document.addEventListener('click', outside, true);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); document.removeEventListener('click', outside, true); window.removeEventListener(WORKOUT_KEYPAD_OPEN, onOpen); if (html.dataset.workoutKeypad === owner) { delete html.dataset.workoutKeypad; html.style.removeProperty('--workout-keypad-height'); } };
  }, [owner, input]);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLInputElement && !event.target.readOnly) { onClose(); return; }
      if (event.key === 'Escape' || event.key === 'Enter') { event.preventDefault(); onClose(); }
      else if (/^\d$/.test(event.key) || event.key === 'Backspace' || event.key === '.' || event.key === ',' || event.key === '-') { event.preventDefault(); type(event.key === 'Backspace' ? 'delete' : event.key === ',' ? '.' : event.key); }
    };
    document.addEventListener('keydown', key); return () => document.removeEventListener('keydown', key);
  });
  function type(key: string) {
    // Typing over a prefilled value keeps its minus (an assisted set stays assisted).
    const sign = negative && keepSign && latest.current.startsWith('-') ? '-' : '';
    let next = replace.current ? sign : latest.current.replace(',', '.');
    if (key === 'delete') next = replace.current ? '' : next.slice(0, -1);
    else if (key === '-') { if (!negative || forceNegative) return; next = latest.current.startsWith('-') ? latest.current.slice(1) : '-' + latest.current; }
    else if (key === '.') { if (integer || next.includes('.')) return; next = next === '-' ? '-0.' : (next || '0') + '.'; }
    else if (next.length < 16) next += key;
    if (forceNegative) { const digits = next.replace(/^-/, ''); next = digits && /[1-9]/.test(digits) ? '-' + digits : digits; }
    replace.current = false; latest.current = next; onChange(next);
  }
  function increment(direction: number) {
    const number = Number(latest.current.replace(',', '.')); if (!Number.isFinite(number)) return;
    const next = String(Math.max(min, Math.min(max, Number((number + direction * step).toFixed(12)))));
    replace.current = true; latest.current = next; onChange(next);
  }
  function next() {
    const fields = [...((input?.closest('.entry-controls, .set-editor-values') ?? input?.closest('.entry-values, .stepper-grid'))?.querySelectorAll<HTMLInputElement>('input[data-workout-number]:not(:disabled)') ?? [])], index = fields.indexOf(input!);
    onClose(); fields[index + 1]?.click();
  }
  return createPortal(<section aria-label={label} className="workout-keypad" ref={root} role="dialog" onPointerDown={event => event.preventDefault()}>
    <header><strong>{label}</strong>{plates && <button aria-label={plateTitle} aria-pressed={plate.open} className="workout-keypad-plates-toggle" onClick={() => changePlate({ ...plate, open: !plate.open })} title={plateTitle} type="button"><Disc size={20} /></button>}{negative && !forceNegative && <button aria-label={ru ? 'Изменить знак' : 'Change sign'} onClick={() => type('-')} title={ru ? 'Изменить знак' : 'Change sign'} type="button">±</button>}<button aria-label={ru ? 'Закрыть клавиатуру' : 'Close keypad'} onClick={onClose} title={ru ? 'Закрыть клавиатуру' : 'Close keypad'} type="button"><X size={20} /></button></header>
    {plates && plate.open && <div className="workout-keypad-plates">
      <div aria-label={ru ? 'Вес грифа' : 'Bar weight'} role="group"><small>{ru ? 'Гриф' : 'Bar'}</small>{barWeights[plates].map(bar => <button aria-pressed={plate.bar[plates] === bar} key={bar} onClick={() => changePlate({ ...plate, bar: { ...plate.bar, [plates]: bar } })} type="button">{bar}</button>)}</div>
      <p aria-live="polite">{!loading ? (ru ? 'Введи вес штанги' : 'Enter the barbell weight') : loading.status === 'below-bar' ? (ru ? 'Меньше веса грифа' : 'Less than the bar') : <>
        <small>{ru ? 'На сторону' : 'Per side'}</small>
        {loading.perSide.length ? loading.perSide.map((size, index) => <b key={index}>{plateNumber(size)}</b>) : <span>{ru ? 'пустой гриф' : 'empty bar'}</span>}
        {loading.status === 'inexact' && <em>{ru ? `не набрать ${plateNumber(loading.remainder)}` : `${plateNumber(loading.remainder)} left over`}</em>}
      </>}</p>
    </div>}
    <div className="workout-keypad-grid">{['1','2','3','4','5','6','7','8','9',integer ? '' : '.', '0', 'delete'].map((key, index) => <button aria-label={key === 'delete' ? ru ? 'Стереть' : 'Delete' : key === '.' ? ru ? 'Десятичная запятая' : 'Decimal point' : key || undefined} disabled={!key} key={index} onClick={() => type(key)} type="button">{key === 'delete' ? <Delete size={24} /> : key === '.' && ru ? ',' : key}</button>)}
      <div className="workout-keypad-actions"><button aria-label={`${label}: -${step}`} onClick={() => increment(-1)} title={`-${step}`} type="button"><Minus size={21} /></button><button aria-label={`${label}: +${step}`} onClick={() => increment(1)} title={`+${step}`} type="button"><Plus size={21} /></button><button aria-label={ru ? 'Следующее поле' : 'Next field'} onClick={next} title={ru ? 'Следующее поле' : 'Next field'} type="button"><ArrowRight size={23} /></button><button aria-label={ru ? 'Скрыть клавиатуру' : 'Hide keypad'} onClick={onClose} title={ru ? 'Скрыть клавиатуру' : 'Hide keypad'} type="button"><Keyboard size={23} /></button></div>
    </div>
  </section>, document.body);
}
