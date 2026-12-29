export function ErrorMessage({ children, onRetry }) {
  if (!children) return null;
  return (
    <div role="alert" className="rounded-lg bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
      {children}
      {onRetry && <button type="button" onClick={onRetry} className="ml-2 underline">Try again</button>}
    </div>
  );
}

export function Loading({ label = 'Loading…' }) {
  return <p role="status" className="py-10 text-center text-muted">{label}</p>;
}

export function EmptyState({ title, children }) {
  return (
    <div className="rounded-xl border border-dashed border-control px-6 py-10 text-center">
      <p className="font-semibold">{title}</p>
      {children && <div className="mt-2 text-muted">{children}</div>}
    </div>
  );
}

// Shows the right state for a useFetch result, then the content.
// <Loaded request={doctors}>{(list) => ...}</Loaded>
export function Loaded({ request, children }) {
  if (request.error) return <ErrorMessage onRetry={request.reload}>{request.error}</ErrorMessage>;
  if (request.data === null) return <Loading />;
  return children(request.data);
}
