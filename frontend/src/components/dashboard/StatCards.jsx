export function StatCards({ stats }) {
  const cards = [
    {
      label: "Total Orders",
      value: stats.totalOrders,
      note: "All orders",
    },
    {
      label: "Pending",
      value: stats.pendingOrders,
      note: "To be processed",
    },
    {
      label: "Ready for Pickup",
      value: stats.readyOrders,
      note: "Waiting for customers",
    },
    {
      label: "Completed",
      value: stats.completedOrders,
      note: "Completed orders",
    },
  ];

  return (
    <section
      aria-label="Key numbers"
      className="wm-dashboard-stats grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4"
    >
      {cards.map((card) => (
        <article
          key={card.label}
          className="min-w-0 rounded-[1.75rem] bg-card p-4 sm:p-5"
        >
          <h2 className="truncate text-sm font-semibold text-foreground/80 sm:text-[15px]">
            {card.label}
          </h2>
          <span className="mt-3 block text-[1.7rem] leading-none font-extrabold tracking-tight sm:mt-4 sm:text-4xl">
            {card.value}
          </span>
          <p className="mt-3 truncate text-[13px] text-muted-foreground sm:mt-4 sm:text-sm">
            {card.note}
          </p>
        </article>
      ))}
    </section>
  );
}
