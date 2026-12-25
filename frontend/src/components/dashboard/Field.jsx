export function Field({ label, error, ...input }) {
  return (
    <label className="block">
      <span className="mb-1.5 block px-1 text-sm font-semibold">{label}</span>
      <input
        aria-invalid={error ? true : undefined}
        className="h-12 w-full rounded-full bg-muted px-5 text-[15px] font-medium outline-hidden placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring aria-invalid:ring-2 aria-invalid:ring-destructive"
        {...input}
      />
      {error ? (
        <span className="mt-1.5 block px-1 text-sm text-destructive">
          {error}
        </span>
      ) : null}
    </label>
  );
}
