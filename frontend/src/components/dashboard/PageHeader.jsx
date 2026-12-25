export function PageHeader({ title, description, action }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
      <div className="min-w-0">
        <h1 className="text-[2.6rem] leading-none font-bold tracking-tight lg:text-5xl">
          {title}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-[15px]">
          {description}
        </p>
      </div>
      {action}
    </div>
  );
}
export const primaryButton =
  "inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-primary px-5 text-[15px] font-bold text-primary-foreground transition-transform active:scale-95";
