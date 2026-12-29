import { getSlots } from '../../api/clinic.js';
import { useFetch } from '../../hooks/useFetch.js';
import { MAX_BOOKING_DAYS_AHEAD } from '../../utils/constants.js';
import { addDays, formatFullDate, formatTime, today } from '../../utils/dates.js';
import { joinClasses } from '../../utils/text.js';
import { Button } from '../ui/Button.jsx';
import { EmptyState, Loaded } from '../ui/Feedback.jsx';
import { Input } from '../ui/Field.jsx';

const PARTS_OF_DAY = [
  { label: 'Morning', from: '00:00', to: '12:00' },
  { label: 'Afternoon', from: '12:00', to: '17:00' },
  { label: 'Evening', from: '17:00', to: '24:00' },
];

function SlotButton({ slot, isSelected, onSelect }) {
  return (
    <button type="button" disabled={!slot.available} aria-pressed={isSelected} onClick={() => onSelect(slot.time)}
      className={joinClasses(
        'min-h-10 rounded-lg border text-sm font-medium tabular-nums',
        isSelected ? 'border-brand bg-brand text-on-brand' : 'border-control bg-surface hover:bg-brand-soft',
        'disabled:cursor-not-allowed disabled:border-line disabled:bg-transparent disabled:text-muted disabled:line-through',
      )}>
      {formatTime(slot.time)}
    </button>
  );
}

function SlotList({ doctorId, date, time, ignoreAppointment, onSelect, onNextDay }) {
  const request = useFetch(() => getSlots(doctorId, date, ignoreAppointment), [doctorId, date, ignoreAppointment]);

  return (
    <Loaded request={request}>
      {(slots) =>
        slots.some((slot) => slot.available) ? (
          <div className="space-y-4">
            {PARTS_OF_DAY.map(({ label, from, to }) => {
              const slotsInPart = slots.filter((slot) => slot.time >= from && slot.time < to);
              if (slotsInPart.length === 0) return null;
              return (
                <section key={label} aria-label={label}>
                  <h3 className="mb-2 text-sm font-medium text-muted">{label}</h3>
                  <div className="grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-2">
                    {slotsInPart.map((slot) => (
                      <SlotButton key={slot.time} slot={slot} isSelected={slot.time === time} onSelect={onSelect} />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <EmptyState title={`No free times on ${formatFullDate(date)}`}>
            <Button variant="secondary" onClick={onNextDay}>Check the next day</Button>
          </EmptyState>
        )
      }
    </Loaded>
  );
}

// Choose a date and a free time. Used for booking and for rescheduling.
export function SlotPicker({ doctorId, date, time, onChange, ignoreAppointment }) {
  const lastDate = addDays(today(), MAX_BOOKING_DAYS_AHEAD);
  const changeDate = (newDate) => newDate && onChange({ date: newDate, time: '' });

  return (
    <div className="space-y-5">
      <Input label="Date" type="date" min={today()} max={lastDate} value={date} className="max-w-52"
        onChange={(event) => changeDate(event.target.value)} />
      {/* The key starts a fresh list per day, so yesterday's times never flash on screen. */}
      <SlotList key={date} doctorId={doctorId} date={date} time={time} ignoreAppointment={ignoreAppointment}
        onSelect={(newTime) => onChange({ date, time: newTime })}
        onNextDay={() => changeDate(addDays(date, 1))} />
    </div>
  );
}
