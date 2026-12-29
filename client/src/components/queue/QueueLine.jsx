import { plural } from '../../utils/text.js';

const MAX_SHOWN = 6;

// The queue drawn as a line of people: the doctor's door, everyone ahead, then you.
export function QueueLine({ peopleAhead }) {
  const shown = Math.min(peopleAhead, MAX_SHOWN);
  const hidden = peopleAhead - shown;
  const label = peopleAhead === 0 ? 'You are next' : `${plural(peopleAhead, 'person', 'people')} ahead of you`;

  return (
    <div role="img" aria-label={label} className="flex items-center gap-2">
      <span className="h-12 w-2 rounded-full bg-brand" />
      {Array.from({ length: shown }, (_, index) => (
        <span key={index} className="size-6 shrink rounded-full border-2 border-brand bg-brand-soft sm:size-8" />
      ))}
      {hidden > 0 && <span className="text-sm font-semibold text-muted">+{hidden}</span>}
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-you text-sm font-bold text-on-you">You</span>
    </div>
  );
}
