import React, { useState } from "react";
import Navbar from "./Navbar"; 
import {
  Sun,
  Moon,
  Bell,
  Plus,
  ClipboardList,
  Droplet,
  Check,
  Sparkles,
  ChevronRight,
  Home,
  User,
} from "lucide-react";


export function Header({ isDark, onToggleTheme, userInitials = "AM" }) {
  return (
    <div className="flex items-center justify-between px-5 pt-5">
      <div>
        <p
          className={`text-[11px] font-semibold tracking-widest ${
            isDark ? "text-slate-400" : "text-slate-500"
          }`}
        >
          MONDAY, JUNE 24
        </p>
        <h1
          className={`text-2xl font-bold mt-1 ${
            isDark ? "text-white" : "text-slate-900"
          }`}
        >
          Good morning, Alex
        </h1>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onToggleTheme}
          className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors ${
            isDark
              ? "bg-slate-800 border-slate-700 text-slate-200"
              : "bg-white border-slate-900 text-slate-900"
          }`}
        >
          {isDark ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <button
          className={`relative w-9 h-9 rounded-xl flex items-center justify-center border ${
            isDark
              ? "bg-slate-800 border-slate-700 text-slate-200"
              : "bg-white border-slate-200 text-slate-700"
          }`}
        >
          <Bell size={16} />
          <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-cyan-400" />
        </button>

        <div className="w-9 h-9 rounded-full bg-cyan-300 flex items-center justify-center text-slate-900 text-xs font-bold">
          {userInitials}
        </div>
      </div>
    </div>
  );
}


export function GlanceBanner({ isDark, onCreateOrder }) {
  return (
    <div
      className={`mx-5 mt-5 rounded-2xl p-6 ${
        isDark ? "bg-teal-950" : "bg-cyan-50"
      }`}
    >
      <div className="flex items-center gap-2 mb-4">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
        <span
          className={`text-[11px] font-semibold tracking-widest ${
            isDark ? "text-emerald-300" : "text-emerald-600"
          }`}
        >
          TODAY AT A GLANCE
        </span>
      </div>

      <h2
        className={`text-[26px] leading-8 font-bold ${
          isDark ? "text-white" : "text-slate-900"
        }`}
      >
        Keep every order{" "}
        <span className={isDark ? "text-cyan-300" : "text-cyan-500"}>
          moving forward.
        </span>
      </h2>

      <p
        className={`mt-3 text-sm ${
          isDark ? "text-slate-400" : "text-slate-500"
        }`}
      >
        Stay on top of today's laundry, from intake to pickup.
      </p>

      <button
        onClick={onCreateOrder}
        className="mt-5 flex items-center gap-2 bg-cyan-400 hover:bg-cyan-300 transition-colors text-slate-900 font-semibold text-sm px-4 py-3 rounded-xl"
      >
        <Plus size={16} strokeWidth={2.5} />
        Create new order
      </button>
    </div>
  );
}


function StatCard({ icon, iconBg, label, value, isDark }) {
  return (
    <div
      className={`rounded-2xl p-4 border ${
        isDark
          ? "bg-slate-900 border-slate-800"
          : "bg-white border-slate-100 shadow-sm"
      }`}
    >
      <div
        className={`w-9 h-9 rounded-lg flex items-center justify-center mb-6 ${iconBg}`}
      >
        {icon}
      </div>
      <p
        className={`text-xs mb-1 ${
          isDark ? "text-slate-400" : "text-slate-500"
        }`}
      >
        {label}
      </p>
      <p
        className={`text-2xl font-bold ${
          isDark ? "text-white" : "text-slate-900"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

export function StatsGrid({ isDark, stats }) {
  const defaultStats = [
    {
      label: "Orders today",
      value: 7,
      icon: <ClipboardList size={16} className="text-cyan-400" />,
      iconBg: isDark ? "bg-cyan-500/10" : "bg-cyan-50",
    },
    {
      label: "In progress",
      value: 2,
      icon: <Droplet size={16} className="text-cyan-400" />,
      iconBg: isDark ? "bg-cyan-500/10" : "bg-cyan-50",
    },
    {
      label: "Ready for pickup",
      value: 1,
      icon: <Check size={16} className="text-emerald-500" />,
      iconBg: isDark ? "bg-emerald-500/10" : "bg-emerald-50",
    },
    {
      label: "Today's revenue",
      value: "$92.00",
      icon: <Sparkles size={16} className="text-amber-500" />,
      iconBg: isDark ? "bg-amber-500/10" : "bg-amber-50",
    },
  ];

  const data = stats || defaultStats;

  return (
    <div className="grid grid-cols-2 gap-3 px-5 mt-5">
      {data.map((s, i) => (
        <StatCard key={i} isDark={isDark} {...s} />
      ))}
    </div>
  );
}


function StatusPill({ status, isDark }) {
  const styles = {
    Completed: isDark
      ? "bg-slate-800 text-slate-300"
      : "bg-slate-100 text-slate-600",
    "In progress": isDark
      ? "bg-cyan-500/10 text-cyan-300"
      : "bg-cyan-50 text-cyan-600",
    Ready: isDark
      ? "bg-emerald-500/10 text-emerald-300"
      : "bg-emerald-50 text-emerald-600",
  };

  return (
    <span
      className={`text-xs font-medium px-3 py-1.5 rounded-full ${
        styles[status] || styles.Completed
      }`}
    >
      {status}
    </span>
  );
}

function OrderRow({ order, isDark }) {
  return (
    <div className="py-4 flex items-center justify-between">
      <div className="flex-1">
        <p className="text-cyan-400 text-sm font-semibold">{order.id}</p>
        <p
          className={`text-xs mt-0.5 ${
            isDark ? "text-slate-500" : "text-slate-400"
          }`}
        >
          {order.items} items
        </p>

        <div className="flex items-center gap-2 mt-2">
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold ${
              isDark
                ? "bg-slate-800 text-slate-300"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {order.avatarInitials}
          </div>
          <div>
            <p
              className={`text-sm font-medium ${
                isDark ? "text-white" : "text-slate-900"
              }`}
            >
              {order.customer}
            </p>
            <p
              className={`text-xs ${
                isDark ? "text-slate-500" : "text-slate-400"
              }`}
            >
              {order.phone}
            </p>
          </div>
        </div>

        <p
          className={`text-sm font-bold mt-2 ${
            isDark ? "text-white" : "text-slate-900"
          }`}
        >
          ${order.amount.toFixed(2)}
        </p>
      </div>

      <div className="flex items-center gap-1">
        <StatusPill status={order.status} isDark={isDark} />
        <ChevronRight
          size={16}
          className={isDark ? "text-slate-600" : "text-slate-300"}
        />
      </div>
    </div>
  );
}

export function LiveQueue({ isDark, orders, onViewAll }) {
  const defaultOrders = [
    {
      id: "LF-B193C7EE",
      items: 2,
      customer: "TEST Iteration Customer",
      phone: "+1 415 555 0198",
      avatarInitials: "TIC",
      amount: 10.0,
      status: "Completed",
    },
    {
      id: "LF-3D7C4512",
      items: 2,
      customer: "Safety Check",
      phone: "+1 415 555 0190",
      avatarInitials: "SC",
      amount: 14.0,
      status: "Completed",
    },
  ];

  const data = orders || defaultOrders;

  return (
    <div className="px-5 mt-7">
      <p
        className={`text-[11px] font-semibold tracking-widest ${
          isDark ? "text-slate-500" : "text-slate-400"
        }`}
      >
        LIVE QUEUE
      </p>

      <div className="flex items-center justify-between mt-1">
        <h3
          className={`text-xl font-bold ${
            isDark ? "text-white" : "text-slate-900"
          }`}
        >
          Recent orders
        </h3>
        <button
          onClick={onViewAll}
          className="flex items-center gap-0.5 text-cyan-400 text-sm font-medium"
        >
          View all
          <ChevronRight size={14} />
        </button>
      </div>

      <div
        className={`mt-2 divide-y ${
          isDark ? "divide-slate-800" : "divide-slate-100"
        }`}
      >
        {data.map((order) => (
          <OrderRow key={order.id} order={order} isDark={isDark} />
        ))}
      </div>
    </div>
  );
}


{/* <Navbar /> */}
export function BottomNav({ isDark, active = "home", onChange }) {
  const items = [
    { key: "home", icon: Home },
    { key: "orders", icon: ClipboardList },
    { key: "alerts", icon: Bell, dot: true },
    { key: "profile", icon: User },
  ];

  return (
    <div
      className={`sticky bottom-0 left-0 right-0 border-t px-8 py-4 flex items-center justify-between ${
        isDark
          ? "bg-slate-950 border-slate-800"
          : "bg-white border-slate-100"
      }`}
    >
      {items.map(({ key, icon: Icon, dot }) => {
        const isActive = active === key;
        return (
          <button
            key={key}
            onClick={() => onChange && onChange(key)}
            className={`relative w-11 h-11 rounded-2xl flex items-center justify-center transition-colors ${
              isActive
                ? "bg-cyan-400 text-slate-900"
                : isDark
                ? "text-slate-500"
                : "text-slate-400"
            }`}
          >
            <Icon size={18} />
            {dot && !isActive && (
              <span className="absolute top-2 right-2.5 w-1.5 h-1.5 rounded-full bg-cyan-400" />
            )}
          </button>
        );
      })}
    </div>
  );
}


export default function LaundryDashboard() {
  const [isDark, setIsDark] = useState(true);
  const [activeTab, setActiveTab] = useState("home");

  return (
    <div
      className={`min-h-screen w-full flex justify-center ${
        isDark ? "bg-slate-950" : "bg-slate-50"
      }`}
    >
      <div className="w-full max-w-[420px] min-h-screen flex flex-col">
        <div className="flex-1 pb-6">
          <Header isDark={isDark} onToggleTheme={() => setIsDark(!isDark)} />
          <GlanceBanner isDark={isDark} onCreateOrder={() => {}} />
          <StatsGrid isDark={isDark} />
          <LiveQueue isDark={isDark} onViewAll={() => {}} />
        </div>

        <BottomNav isDark={isDark} active={activeTab} onChange={setActiveTab} />
      </div>
    </div>
  );
}
