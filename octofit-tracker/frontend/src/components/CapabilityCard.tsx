type Props = {
  title: string;
  description: string;
  loading?: boolean;
  empty?: boolean;
  emptyText?: string;
  error?: string;
  children?: React.ReactNode;
};

export function CapabilityCard({
  title,
  description,
  loading = false,
  empty = false,
  emptyText = 'No results',
  error,
  children,
}: Props) {
  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {loading && <p role="status">Loading {title.toLowerCase()}...</p>}
        {error && <p role="alert">Unable to load {title.toLowerCase()}: {error}</p>}
        {!loading && !error && empty && <p>{emptyText}</p>}
        {!loading && !error && !empty && children}
      </div>
    </section>
  );
}
