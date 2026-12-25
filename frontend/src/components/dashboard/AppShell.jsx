import { useLocation } from "react-router-dom";
import { useEffect, useRef } from "react";
import { Dock } from "./Dock";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
/** The frame every page sits in: sidebar from `lg` up, floating dock below. */
export function AppShell({ children }) {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, "") || "/";
  const dashboardPath = path.replace(/^\/dashboard(?=\/|$)/, "") || "/";
  const section =
    dashboardPath === "/"
      ? "dashboard"
      : dashboardPath.startsWith("/orders")
        ? "orders"
        : dashboardPath.slice(1);
  const dockSection = dashboardPath === "/orders/new" ? "new-order" : section;
  // On desktop the panel scrolls, not the window, so start each page at its top.
  const mainRef = useRef(null);
  useEffect(() => {
    mainRef.current?.scrollTo(0, 0);
  }, [path]);
  return (
    <div className="wm-owner-dashboard min-h-dvh bg-background lg:flex lg:h-dvh lg:bg-sidebar lg:p-4">
      <Sidebar active={section} />
      <main
        ref={mainRef}
        className="wm-dashboard-main min-w-0 flex-1 bg-background px-4 pt-5 pb-32 sm:px-6 lg:overflow-y-auto lg:rounded-[2.25rem] lg:px-8 lg:py-8"
      >
        {/* Keyed by page so one page never inherits another's scroll or focus. */}
        <div className="wm-dashboard-content mx-auto flex max-w-6xl flex-col gap-5 lg:gap-6">
          {dashboardPath === "/" ? <Topbar /> : null}
          <div key={path} className="wm-dashboard-page-content flex flex-col gap-5 lg:gap-6">
            {children}
          </div>
        </div>
      </main>
      <Dock active={dockSection} />
    </div>
  );
}
