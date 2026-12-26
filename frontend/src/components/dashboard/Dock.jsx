import { NavLink } from "react-router-dom";
import { useAppData } from "./AppData";
import { dockNav } from "./data";
/** Floating bottom dock for phones and tablets: the active tab rises out of the bar. */
export function Dock({ active }) {
  const { user } = useAppData();
  const visibleLinks =
    user.role === "owner"
      ? dockNav.filter((item) => item.key !== "workers")
      : dockNav.filter(
          (item) =>
            item.key === "orders" ||
            item.key === "new-order" ||
            item.key === "billing",
        );

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden">
      <nav
        aria-label="Main"
        className="pointer-events-auto mx-auto flex h-16 max-w-md items-stretch rounded-[28px] bg-sidebar px-8 text-sidebar-foreground shadow-[0_12px_30px_-8px_oklch(0_0_0/0.45)]"
      >
        {visibleLinks.map(({ key, label, icon: Icon, to = "/" }) => {
          const isActive = key === active;
          return (
            <NavLink
              key={key}
              to={to}
              aria-label={label}
              className="relative flex-1 outline-hidden"
            >
              {isActive ? (
                <span
                  key="on"
                  className="dock-tab absolute inset-x-0.5 -top-[22px] bottom-0 flex flex-col items-center justify-center gap-1 rounded-t-[16px] bg-sidebar-primary text-sidebar-primary-foreground"
                >
                  <Icon className="size-[22px]" strokeWidth={2} />
                  <span className="text-[11px] leading-none font-bold">
                    {label}
                  </span>
                </span>
              ) : (
                <span
                  key="off"
                  className="grid h-full place-items-center text-sidebar-foreground/85 transition-colors hover:text-sidebar-foreground"
                >
                  <Icon className="size-[22px]" strokeWidth={1.8} />
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
