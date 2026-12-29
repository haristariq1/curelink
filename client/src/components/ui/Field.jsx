import { useId } from 'react';
import { joinClasses } from '../../utils/text.js';

const CONTROL =
  'block w-full min-h-10 rounded-lg border border-control bg-surface px-3 py-2 text-base text-ink placeholder:text-muted sm:text-sm';

// Label and hint shared by Input, Select and Textarea.
function Field({ label, hint, className, renderControl }) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      {renderControl({ id, 'aria-describedby': hintId })}
      {hint && <p id={hintId} className="mt-1 text-sm text-muted">{hint}</p>}
    </div>
  );
}

export function Input({ label, hint, className, ...props }) {
  return (
    <Field label={label} hint={hint} className={className}
      renderControl={(control) => <input className={CONTROL} {...control} {...props} />} />
  );
}

export function Textarea({ label, hint, className, rows = 3, ...props }) {
  return (
    <Field label={label} hint={hint} className={className}
      renderControl={(control) => <textarea rows={rows} className={CONTROL} {...control} {...props} />} />
  );
}

// options: [{ value, label }]
export function Select({ label, hint, className, options, placeholder, ...props }) {
  return (
    <Field label={label} hint={hint} className={className}
      renderControl={(control) => (
        <select className={joinClasses(CONTROL, 'pr-8')} {...control} {...props}>
          {placeholder && <option value="">{placeholder}</option>}
          {options.map(({ value, label: text }) => <option key={value} value={value}>{text}</option>)}
        </select>
      )} />
  );
}
