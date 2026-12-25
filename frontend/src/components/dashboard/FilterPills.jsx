export function FilterPills({ label, options, active, onSelect }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(({ value, count }) => {
        const isActive = value === active;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onSelect(value)}
            className={`flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[15px] font-bold transition-colors ${isActive ? "bg-ink text-ink-foreground" : "bg-card text-foreground"}`}
          >
            {value}
            <span
              className={`grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] font-extrabold ${isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
