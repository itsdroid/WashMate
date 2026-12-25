import { Outlet } from "react-router-dom";
import { AppDataProvider } from "../components/dashboard/AppData.jsx";
import { AppShell } from "../components/dashboard/AppShell.jsx";

export default function DashboardLayout() {
  return (
    <AppDataProvider>
      <AppShell>
        <Outlet />
      </AppShell>
    </AppDataProvider>
  );
}
