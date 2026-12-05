import { Minus, Plus } from "lucide-react";
import type { WeightUnit } from '../engine/weightUnits.js';
import { numericEntry } from '../engine/numericEntry.js';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { WorkoutNumericKeypad, WORKOUT_KEYPAD_OPEN } from './WorkoutNumericKeypad.js';

export function NumericStepper({ label, value, step, min, max, integer = false, disabled = false, compact = false, showError = false, selectOnTap = false, customKeyboard = false, forceNegative = false, keepSign = false, plates, placeholder, stepFromPlaceholder = false, onChange }: {
  /** Every typed number becomes negative (gravitron counterweight). */
  forceNegative?: boolean;
  keepSign?: boolean;
  /** − and + on an empty field start from the placeholder (nutrition forms); workout fields keep their own behaviour. */
  stepFromPlaceholder?: boolean;
  plates?: WeightUnit; label: string; value: string; step: number; min: number; max: number; integer?: boolean; disabled?: boolean; compact?: boolean; showError?: boolean; selectOnTap?: boolean; customKeyboard?: boolean; placeholder?: string; onChange: (value: string) => void;
}) {
  const [keypad, setKeypad] = useState(false), input = useRef<HTMLInputElement>(null);
  const useKeypad = customKeyboard || selectOnTap;
  useLayoutEffect(() => {
    const node = input.current;
    if (!node) return;
    const context = document.createElement('canvas').getContext('2d');
    if (!context) return;
    const fit = () => {
      node.style.removeProperty('font-size');
      const style = getComputedStyle(node), size = Number.parseFloat(style.fontSize);
      const width = node.clientWidth - Number.parseFloat(style.paddingLeft) - Number.parseFloat(style.paddingRight);
      context.font = style.font;
      const measured = context.measureText(value || '0').width;
      if (width > 0 && measured > width - 2) node.style.fontSize = `${Math.floor(size * Math.max(1, width - 2) / measured * 10) / 10}px`;
    };
    fit();
    const observer = new ResizeObserver(fit); observer.observe(node);
    return () => { observer.disconnect(); node.style.removeProperty('font-size'); };
  }, [value, compact]);
  useEffect(() => { if (disabled) setKeypad(false); }, [disabled]);
  function openKeypad() {
    if (!useKeypad || disabled) return;
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    window.dispatchEvent(new CustomEvent(WORKOUT_KEYPAD_OPEN, { detail: input.current }));
    setKeypad(true);
  }
  const number = numericEntry(value, min, max, integer);
  // An empty field steps from its hint (a placeholder like «1999»), so − and + work before anything is typed.
  const base = number ?? (stepFromPlaceholder && value.trim() === "" && placeholder ? numericEntry(placeholder, min, max, integer) : null);
  function increment(direction: -1 | 1) {
    if (base == null) return;
    // Round arithmetic noise from the step, never round a number entered by the user.
    onChange(String(Math.max(min, Math.min(max, Number(((number == null ? base : base + direction * step)).toFixed(12))))));
    try { (window as unknown as { Telegram?: { WebApp?: { HapticFeedback?: { impactOccurred?: (s: string) => void } } } }).Telegram?.WebApp?.HapticFeedback?.impactOccurred?.("light"); } catch { /* Optional SDK feedback must not interrupt entry. */ }
  }
  return <div className={`stepper${compact ? ' compact' : ''}${keypad ? ' keypad-active' : ''}`}>
    <span>{label}</span>
    <div>
      {!compact && <button aria-label={`${label}: -${step}`} disabled={disabled || base == null || (number != null && number <= min)} onClick={() => increment(-1)} title={`${label}: -${step}`} type="button"><Minus size={18} /></button>}
      <input aria-label={label} aria-invalid={showError && number == null} aria-haspopup={useKeypad ? 'dialog' : undefined} data-workout-number={useKeypad || undefined} disabled={disabled} placeholder={placeholder} inputMode={useKeypad ? 'none' : integer ? 'numeric' : 'decimal'} maxLength={32} readOnly={useKeypad} ref={input} onBlur={() => { if (!useKeypad && number != null) onChange(String(number)); }} onClick={openKeypad} onKeyDown={event => { if (useKeypad && ['Enter', ' '].includes(event.key)) { event.preventDefault(); openKeypad(); } }} onChange={(event) => onChange(event.target.value)} type="text" value={value} />
      {!compact && <button aria-label={`${label}: +${step}`} disabled={disabled || base == null || (number != null && number >= max)} onClick={() => increment(1)} title={`${label}: +${step}`} type="button"><Plus size={18} /></button>}
    </div>
    {keypad && !disabled && <WorkoutNumericKeypad input={input.current} integer={integer} label={label} max={max} min={min} negative={min < 0} forceNegative={forceNegative} keepSign={keepSign} onChange={onChange} onClose={() => setKeypad(false)} plates={plates} step={step} value={value} />}
  </div>;
}
