import { plural } from '../../utils/text.js';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { WorkingHours } from './WorkingHours.jsx';

export function DoctorCard({ doctor, bookingLink }) {
  return (
    <Card as="li" className="flex flex-col gap-3">
      <div>
        <h2 className="text-lg font-semibold">{doctor.user.name}</h2>
        <p className="text-sm font-medium text-brand">{doctor.department?.name}</p>
      </div>
      <p className="text-sm text-muted">
        {doctor.qualification}, {plural(doctor.experienceYears, 'year')} of experience
      </p>
      <WorkingHours doctor={doctor} />
      <Button to={bookingLink} className="mt-auto" aria-label={`See times for ${doctor.user.name}`}>See times</Button>
    </Card>
  );
}
