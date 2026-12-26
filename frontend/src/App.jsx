import { BrowserRouter, Route, Routes } from "react-router-dom";
import LandingPage from "./pages/LandingPage.jsx";
import DashboardLayout from "./layouts/DashboardLayout.jsx";
import { Billing } from "./routes/billing.jsx";
import { AuthPage } from "./routes/auth.jsx";
import { Dashboard } from "./routes/index.jsx";
import { NewOrder } from "./routes/orders.new.jsx";
import { Orders } from "./routes/orders.index.jsx";
import { SettingsPage } from "./routes/settings.jsx";
import { StaffPage } from "./routes/staff.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage />} />
        <Route path="/register/staff" element={<AuthPage />} />
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="orders" element={<Orders />} />
          <Route path="orders/new" element={<NewOrder />} />
          <Route path="billing" element={<Billing />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="workers" element={<StaffPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
