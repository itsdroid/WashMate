import { useSearchParams } from "react-router-dom";
import { Bell, Search } from "lucide-react";
import { useAppData } from "./AppData";

export function Topbar() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const { shop } = useAppData();
  const firstName = shop.owner.split(" ")[0] ?? shop.owner;

  return (
    <header className="flex flex-wrap items-center gap-3">
      <div className="order-1 flex min-w-0 flex-1 items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary font-bold text-secondary-foreground">
          {firstName.charAt(0)}
        </span>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-[17px] font-bold">{shop.name}</p>
          <p className="truncate text-sm text-muted-foreground">
            Good morning, {firstName}
          </p>
        </div>
      </div>

      <label className="order-3 flex h-12 w-full items-center gap-3 rounded-full bg-card px-5 lg:order-2 lg:w-56">
        <Search className="size-[18px] shrink-0" strokeWidth={2} />
        <input
          type="search"
          aria-label="Search dashboard orders"
          placeholder="Search..."
          value={q}
          onChange={(event) => {
            const value = event.target.value;
            setSearchParams(value ? { q: value } : {}, { replace: true });
          }}
          className="min-w-0 flex-1 bg-transparent text-[15px] font-medium outline-hidden placeholder:text-muted-foreground"
        />
      </label>

      <button
        type="button"
        aria-label="Notifications"
        className="relative order-2 grid size-12 shrink-0 place-items-center rounded-full bg-card lg:order-3"
      >
        <Bell className="size-[18px]" strokeWidth={2} />
        <span className="absolute top-2.5 right-3 size-2.5 rounded-full bg-primary ring-2 ring-card" />
      </button>
    </header>
  );
}
