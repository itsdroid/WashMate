import { createContext, useContext, useState } from "react";
import { defaultShop, initialOrders } from "./data";
const AppDataContext = createContext(null);
/** Sample data shared by every page. It lives in memory only, so a reload resets it. */
export function AppDataProvider({ children }) {
  const [shop, setShop] = useState(defaultShop);
  const [orders, setOrders] = useState(initialOrders);
  const addOrder = (order) => {
    const last = Math.max(...orders.map((o) => Number(o.id.slice(2))));
    const id = `WM${last + 1}`;
    setOrders([{ id, status: "Pending", ...order }, ...orders]);
    return id;
  };
  return (
    <AppDataContext.Provider value={{ shop, setShop, orders, addOrder }}>
      {children}
    </AppDataContext.Provider>
  );
}
export function useAppData() {
  const value = useContext(AppDataContext);
  if (!value) throw new Error("useAppData must be used inside AppDataProvider");
  return value;
}
