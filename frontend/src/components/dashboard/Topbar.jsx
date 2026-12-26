import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Bell, Search, Users } from "lucide-react";
import { useAppData } from "./AppData";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../../services/api.js";

export function Topbar() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [notifications, setNotifications] = useState([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const q = searchParams.get("q") ?? "";
  const { shop, user } = useAppData();
  const firstName = shop.owner.split(" ")[0] ?? shop.owner;
  const unreadCount = notifications.filter((item) => !item.read).length;

  useEffect(() => {
    if (user.role !== "owner") {
      return;
    }

    let isActive = true;
    async function loadNotifications() {
      try {
        const savedNotifications = await getNotifications();
        if (isActive) {
          setNotifications(savedNotifications);
        }
      } catch {
        if (isActive) {
          setNotifications([]);
        }
      }
    }

    loadNotifications();
    const refreshTimer = window.setInterval(loadNotifications, 30000);
    return () => {
      isActive = false;
      window.clearInterval(refreshTimer);
    };
  }, [user.role]);

  async function openNotification(notification) {
    if (!notification.read) {
      try {
        await markNotificationRead(notification._id);
        setNotifications((current) =>
          current.map((item) =>
            item._id === notification._id ? { ...item, read: true } : item,
          ),
        );
      } catch {
        return;
      }
    }

    setNotificationsOpen(false);
    if (notification.orderId) {
      navigate(`/dashboard/orders?q=${encodeURIComponent(notification.orderId)}`);
    }
  }

  async function markAllRead() {
    try {
      await markAllNotificationsRead();
      setNotifications((current) =>
        current.map((item) => ({ ...item, read: true })),
      );
    } catch {
      return;
    }
  }

  return (
    <header className="flex flex-wrap items-center gap-3">
      <div className="order-1 flex min-w-0 flex-1 items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary font-bold text-secondary-foreground">
          {firstName.charAt(0)}
        </span>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-[17px] font-bold">
            {shop.name || "WashMate"}
          </p>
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

      {user.role === "owner" ? (
        <div className="order-2 flex shrink-0 items-center gap-2 lg:order-3">
          <Link
            to="/dashboard/workers"
            aria-label="Staff"
            className="grid size-12 shrink-0 place-items-center rounded-full bg-card lg:hidden"
          >
            <Users className="size-[18px]" strokeWidth={2} />
          </Link>
          <div className="relative">
            <button
              type="button"
              aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
              aria-expanded={notificationsOpen}
              onClick={() => setNotificationsOpen((open) => !open)}
              className="relative grid size-12 place-items-center rounded-full bg-card"
            >
              <Bell className="size-[18px]" strokeWidth={2} />
              {unreadCount > 0 ? (
                <span className="absolute top-2.5 right-3 size-2.5 rounded-full bg-primary ring-2 ring-card" />
              ) : null}
            </button>
            {notificationsOpen ? (
              <section className="absolute top-14 right-0 z-50 w-[min(22rem,calc(100vw-2rem))] rounded-3xl border border-border bg-card p-4 shadow-xl">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-bold">Notifications</h2>
                  {unreadCount > 0 ? (
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="text-xs font-bold text-primary"
                    >
                      Mark all read
                    </button>
                  ) : null}
                </div>
                {notifications.length === 0 ? (
                  <p className="py-7 text-center text-sm text-muted-foreground">
                    No notifications yet.
                  </p>
                ) : (
                  <ul className="mt-2 max-h-80 divide-y divide-border overflow-y-auto">
                    {notifications.map((notification) => (
                      <li key={notification._id}>
                        <button
                          type="button"
                          onClick={() => openNotification(notification)}
                          className="w-full py-3 text-left"
                        >
                          <span className="flex items-start gap-2">
                            <span
                              className={`mt-1.5 size-2 shrink-0 rounded-full ${notification.read ? "bg-border" : "bg-primary"}`}
                            />
                            <span className="min-w-0">
                              <span className="block text-sm font-bold">
                                {notification.title}
                              </span>
                              <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                                {notification.message}
                              </span>
                              <span className="mt-1 block text-[11px] text-muted-foreground">
                                {new Date(
                                  notification.createdAt,
                                ).toLocaleString()}
                              </span>
                            </span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ) : null}
          </div>
        </div>
      ) : null}
    </header>
  );
}
