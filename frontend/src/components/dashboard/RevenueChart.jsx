import { highlightedDay, weeklyRevenue } from "./data";
export function RevenueChart() {
  return (
    <section className="wm-dashboard-revenue flex min-w-0 flex-col rounded-[2rem] bg-ink p-5 text-ink-foreground sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Revenue this week</h2>
        <span className="rounded-full bg-ink-muted px-4 py-1.5 text-sm font-bold">
          Weekly
        </span>
      </div>

      <dl className="mt-5 flex flex-wrap gap-x-7 gap-y-3">
        <div className="flex items-stretch gap-3">
          <span className="w-2 rounded-full bg-primary" />
          <div>
            <dd className="text-2xl leading-tight font-extrabold tracking-tight">
              ₹5,120
            </dd>
            <dt className="text-sm text-ink-muted-foreground">
              Wash &amp; Fold
            </dt>
          </div>
        </div>
        <div className="flex items-stretch gap-3">
          <span className="w-2 rounded-full bg-secondary" />
          <div>
            <dd className="text-2xl leading-tight font-extrabold tracking-tight">
              ₹3,120
            </dd>
            <dt className="text-sm text-ink-muted-foreground">Dry Clean</dt>
          </div>
        </div>
      </dl>

      <div
        role="img"
        aria-label="Bar chart of daily revenue for Wash & Fold and Dry Clean, highest on Saturday"
        className="mt-6 flex flex-1 items-end justify-between gap-1"
      >
        {weeklyRevenue.map(({ day, washFold, dryClean }) => {
          const hot = day === highlightedDay;
          return (
            <div key={day} className="flex flex-1 flex-col items-center gap-3">
              <div className="wm-dashboard-chart-bars flex h-40 items-end gap-1 sm:h-44">
                <span
                  className={`w-3.5 rounded-full sm:w-5 ${hot ? "bg-primary" : "bg-ink-muted"}`}
                  style={{ height: `${washFold}%` }}
                />
                <span
                  className={`w-3.5 rounded-full sm:w-5 ${hot ? "bg-secondary" : "bg-ink-muted/80"}`}
                  style={{ height: `${dryClean}%` }}
                />
              </div>
              <span
                className={`text-[13px] sm:text-sm ${hot ? "font-extrabold" : "font-medium text-ink-muted-foreground"}`}
              >
                {day}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
