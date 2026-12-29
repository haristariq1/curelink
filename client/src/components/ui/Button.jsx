import { Link } from 'react-router';
import { joinClasses } from '../../utils/text.js';

const BASE =
  'inline-flex min-h-10 items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50';

const VARIANTS = {
  primary: 'bg-brand text-on-brand hover:bg-brand-strong',
  secondary: 'border border-control bg-surface text-ink hover:bg-brand-soft',
  danger: 'border border-danger bg-surface text-danger hover:bg-danger-soft',
  quiet: 'text-brand hover:bg-brand-soft',
};

// Pass "to" to get a link that looks like a button.
export function Button({ variant = 'primary', to, busy = false, disabled, className, children, ...props }) {
  const classes = joinClasses(BASE, VARIANTS[variant], className);
  if (to) return <Link to={to} className={classes} {...props}>{children}</Link>;
  return (
    <button type="button" disabled={disabled || busy} aria-busy={busy} className={classes} {...props}>
      {busy ? 'Please wait…' : children}
    </button>
  );
}
