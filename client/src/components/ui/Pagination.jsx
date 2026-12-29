import { Button } from './Button.jsx';

export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-6 flex items-center justify-center gap-4">
      <Button variant="secondary" disabled={page === 1} onClick={() => onChange(page - 1)}>Previous</Button>
      <span className="text-sm text-muted">Page {page} of {pages}</span>
      <Button variant="secondary" disabled={page === pages} onClick={() => onChange(page + 1)}>Next</Button>
    </nav>
  );
}
