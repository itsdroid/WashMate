import { NavLink } from "react-router-dom";
import { useAppData } from "./AppData";
import { LogoMark } from "./Logo";
import { sidebarNav } from "./data";
export function Sidebar({ active }) {
  const { shop } = useAppData();
  return (
    <aside className="hidden w-60 shrink-0 flex-col py-6 pr-4 pl-2 text-sidebar-foreground lg:flex xl:w-64">
      <div className="flex items-center gap-2.5 px-4">
        <LogoMark />
        <span className="text-xl font-extrabold tracking-tight">WashMate</span>
      </div>

      <nav aria-label="Main" className="mt-10 flex flex-col gap-1.5">
        {sidebarNav.map(({ key, label, icon: Icon, badge, to }) => {
          const className = `flex h-12 items-center gap-3 rounded-full px-5 text-left text-[15px] font-semibold transition-colors ${
            key === active
              ? "bg-sidebar-accent text-sidebar-accent-foreground"
              : "text-sidebar-foreground/90 hover:bg-sidebar-foreground/10"
          }`;
          const content = (
            <>
              <Icon className="size-[18px]" strokeWidth={1.9} />
              <span className="flex-1">{label}</span>
              {badge ? (
                <span className="grid size-6 place-items-center rounded-full bg-sidebar-primary text-[11px] font-extrabold text-sidebar-primary-foreground">
                  {badge}
                </span>
              ) : null}
            </>
          );
          return to ? (
            <NavLink key={key} to={to} end={to === "/dashboard"} className={className}>
              {content}
            </NavLink>
          ) : (
            <button key={key} type="button" className={className}>
              {content}
            </button>
          );
        })}
      </nav>

      <div className="mt-auto flex items-center gap-3 px-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-sm font-bold text-secondary-foreground">
          {shop.owner.charAt(0)}
        </span>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-[15px] font-bold">{shop.owner}</p>
          <p className="text-[13px] text-sidebar-foreground/60">{shop.role}</p>
        </div>
      </div>
    </aside>
  );
}
