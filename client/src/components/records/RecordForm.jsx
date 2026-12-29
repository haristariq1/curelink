import { useForm } from '../../hooks/useForm.js';
import { Button } from '../ui/Button.jsx';
import { Input, Textarea } from '../ui/Field.jsx';

const EMPTY_MEDICINE = { name: '', dosage: '', frequency: '', duration: '' };
const MEDICINE_FIELDS = [
  { name: 'name', label: 'Medicine', placeholder: 'Paracetamol', required: true },
  { name: 'dosage', label: 'Dose', placeholder: '500 mg' },
  { name: 'frequency', label: 'How often', placeholder: 'Twice a day' },
  { name: 'duration', label: 'How long', placeholder: '5 days' },
];

function MedicineRow({ medicine, number, onChange, onRemove }) {
  return (
    <fieldset className="rounded-lg border border-line p-4">
      <legend className="px-1 text-sm font-semibold">Medicine {number}</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {MEDICINE_FIELDS.map(({ name, ...input }) => (
          <Input key={name} {...input} value={medicine[name]}
            onChange={(event) => onChange({ ...medicine, [name]: event.target.value })} />
        ))}
      </div>
      <Button variant="quiet" className="mt-2 -ml-4" onClick={onRemove}>Remove medicine {number}</Button>
    </fieldset>
  );
}

// onSave(record) and onFinish(record) decide what happens next. Without onFinish there is one button.
export function RecordForm({ record, busy, onSave, onFinish }) {
  const { values, field, setValue } = useForm({
    diagnosis: record?.diagnosis ?? '',
    notes: record?.notes ?? '',
    medicines: record?.medicines ?? [],
  });
  const { medicines } = values;
  const setMedicines = (list) => setValue('medicines', list);

  const submit = (event) => {
    event.preventDefault();
    const isFinishing = event.nativeEvent.submitter?.value === 'finish';
    (isFinishing ? onFinish : onSave)(values);
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Input label="Diagnosis" required maxLength={500} {...field('diagnosis')} />
      {medicines.map((medicine, index) => (
        <MedicineRow key={index} number={index + 1} medicine={medicine}
          onChange={(changed) => setMedicines(medicines.map((item, position) => (position === index ? changed : item)))}
          onRemove={() => setMedicines(medicines.filter((_, position) => position !== index))} />
      ))}
      <Button variant="secondary" onClick={() => setMedicines([...medicines, EMPTY_MEDICINE])}>Add medicine</Button>
      <Textarea label="Notes and advice" rows={4} maxLength={2000} hint="The patient can read this." {...field('notes')} />
      <div className="flex flex-wrap gap-2">
        {onFinish && <Button type="submit" value="finish" busy={busy}>Save and finish</Button>}
        <Button type="submit" variant={onFinish ? 'secondary' : 'primary'} busy={busy}>Save</Button>
      </div>
    </form>
  );
}
