import { stats } from "./data";
export function StatCards() {
  return (
    <section
      aria-label="Key numbers"
      className="wm-dashboard-stats grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4"
    >
      {stats.map((stat) => (
        <article
          key={stat.label}
          className="min-w-0 rounded-[1.75rem] bg-card p-4 sm:p-5"
        >
          <h2 className="truncate text-sm font-semibold text-foreground/80 sm:text-[15px]">
            {stat.label}
          </h2>
          <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 sm:mt-4">
            <span className="text-[1.7rem] leading-none font-extrabold tracking-tight sm:text-4xl">
              {stat.value}
            </span>
            {stat.change ? (
              <span className="rounded-full bg-primary px-2.5 py-1 text-[11px] leading-none font-extrabold text-primary-foreground">
                {stat.change}
              </span>
            ) : null}
          </div>
          <p className="mt-3 truncate text-[13px] text-muted-foreground sm:mt-4 sm:text-sm">
            {stat.note}
          </p>
        </article>
      ))}
    </section>
  );
}
