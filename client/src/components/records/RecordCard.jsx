import { formatFullDate } from '../../utils/dates.js';
import { Card } from '../ui/Card.jsx';

// A past diagnosis and prescription. Patients and doctors see the same card.
export function RecordCard({ record }) {
  const { diagnosis, notes, medicines, date, doctor } = record;
  return (
    <Card as="article" className="space-y-3">
      <div>
        <h3 className="font-semibold wrap-anywhere">{diagnosis}</h3>
        <p className="text-sm text-muted">
          {formatFullDate(date)}, {doctor?.user?.name} ({doctor?.department?.name})
        </p>
      </div>
      {medicines.length > 0 && (
        <ul className="divide-y divide-line border-y border-line">
          {medicines.map((medicine, index) => (
            <li key={index} className="py-2 text-sm">
              <span className="font-medium">{medicine.name} {medicine.dosage}</span>
              <span className="block text-muted">
                {[medicine.frequency, medicine.duration && `for ${medicine.duration}`].filter(Boolean).join(', ')}
              </span>
            </li>
          ))}
        </ul>
      )}
      {notes && <p className="text-sm whitespace-pre-line wrap-anywhere">{notes}</p>}
    </Card>
  );
}
