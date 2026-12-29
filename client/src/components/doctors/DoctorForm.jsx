import { useState } from 'react';
import { saveDoctor } from '../../api/clinic.js';
import { useAction } from '../../hooks/useAction.js';
import { useForm } from '../../hooks/useForm.js';
import { WEEKDAYS } from '../../utils/constants.js';
import { formatFullDate, today } from '../../utils/dates.js';
import { Button } from '../ui/Button.jsx';
import { ErrorMessage } from '../ui/Feedback.jsx';
import { Input, Select, Textarea } from '../ui/Field.jsx';

const NEW_DOCTOR = {
  name: '', email: '', phone: '', password: '', department: '', qualification: '', experienceYears: 0, bio: '',
  workingDays: [1, 2, 3, 4, 5], startTime: '09:00', endTime: '17:00', slotMinutes: 20, daysOff: [],
};

const formValuesOf = ({ user, department, ...profile }) => ({
  ...profile,
  name: user.name,
  email: user.email,
  phone: user.phone,
  password: '',
  department: department?._id ?? '',
});

function WorkingDaysField({ value, onChange }) {
  const toggle = (day) => onChange(value.includes(day) ? value.filter((item) => item !== day) : [...value, day]);
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">Working days</legend>
      <div className="flex flex-wrap gap-2">
        {WEEKDAYS.map((label, day) => (
          <label key={label}
            className="flex min-h-10 items-center gap-2 rounded-lg border border-control px-3 text-sm has-checked:border-brand has-checked:bg-brand-soft">
            <input type="checkbox" className="accent-brand" checked={value.includes(day)} onChange={() => toggle(day)} />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function DaysOffField({ value, onChange }) {
  const [date, setDate] = useState('');
  const add = () => {
    onChange([...new Set([...value, date])].sort());
    setDate('');
  };
  return (
    <div>
      <div className="flex items-end gap-2">
        <Input label="Days off" type="date" min={today()} value={date} onChange={(event) => setDate(event.target.value)} />
        <Button variant="secondary" disabled={!date} onClick={add}>Add day</Button>
      </div>
      <ul className="mt-2 flex flex-wrap gap-2">
        {value.map((day) => (
          <li key={day} className="flex items-center rounded-lg bg-brand-soft pl-3 text-sm">
            {formatFullDate(day)}
            <button type="button" aria-label={`Remove ${formatFullDate(day)}`} className="px-3 py-2"
              onClick={() => onChange(value.filter((item) => item !== day))}>×</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Leave out "doctor" to add a new one.
export function DoctorForm({ doctor, departments, onSaved }) {
  const { values, field, setValue } = useForm(doctor ? formValuesOf(doctor) : NEW_DOCTOR);
  const { run, busy, error } = useAction(() => saveDoctor(doctor?._id, values));

  const submit = async (event) => {
    event.preventDefault();
    if (await run()) onSaved();
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Full name" required {...field('name')} />
        <Select label="Department" required placeholder="Choose one" {...field('department')}
          options={departments.map(({ _id, name }) => ({ value: _id, label: name }))} />
        <Input label="Email" type="email" required autoComplete="off" {...field('email')} />
        <Input label="Phone" type="tel" required {...field('phone')} />
        <Input label="Qualification" required placeholder="MBBS, FCPS" {...field('qualification')} />
        <Input label="Years of experience" type="number" min="0" max="70" {...field('experienceYears')} />
      </div>
      <Input label={doctor ? 'New password' : 'Password'} type="password" minLength={8} required={!doctor}
        autoComplete="new-password" {...field('password')}
        hint={doctor ? 'Leave empty to keep the current one.' : 'At least 8 characters. The doctor can change it later.'} />
      <Textarea label="About" {...field('bio')} />

      <WorkingDaysField value={values.workingDays} onChange={(days) => setValue('workingDays', days)} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Input label="Starts" type="time" required {...field('startTime')} />
        <Input label="Ends" type="time" required {...field('endTime')} />
        <Input label="Minutes per patient" type="number" min="5" max="120" required {...field('slotMinutes')} />
      </div>
      <DaysOffField value={values.daysOff} onChange={(days) => setValue('daysOff', days)} />

      <ErrorMessage>{error}</ErrorMessage>
      <Button type="submit" busy={busy} className="w-full">{doctor ? 'Save changes' : 'Add doctor'}</Button>
    </form>
  );
}
