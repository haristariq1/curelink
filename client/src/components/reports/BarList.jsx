import { Card } from '../ui/Card.jsx';

// A bar chart with every value written out. items: [{ label, count }]
export function BarList({ title, items }) {
  const largest = Math.max(...items.map((item) => item.count), 1);
  return (
    <Card as="section">
      <h2 className="mb-4 font-semibold">{title}</h2>
      {items.length === 0 && <p className="text-sm text-muted">Nothing in this period.</p>}
      <ul className="space-y-3">
        {items.map(({ label, count }) => (
          <li key={label} className="text-sm">
            <div className="mb-1 flex justify-between gap-4">
              <span>{label}</span>
              <span className="font-semibold tabular-nums">{count}</span>
            </div>
            <div className="h-2 rounded-r bg-brand" style={{ width: `${(count / largest) * 100}%` }} />
          </li>
        ))}
      </ul>
    </Card>
  );
}
