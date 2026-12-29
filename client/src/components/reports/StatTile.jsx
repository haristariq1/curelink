import { Card } from '../ui/Card.jsx';

export function StatTile({ label, value }) {
  return (
    <Card>
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value.toLocaleString('en')}</p>
    </Card>
  );
}
