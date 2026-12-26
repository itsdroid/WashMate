import { createContext, useContext, useEffect, useState } from "react";
import {
  createOrder,
  deleteOrder,
  getOrders,
  rejectOrderCancellation,
  requestOrderCancellation,
  updateOrder,
} from "../../services/api.js";

const AppDataContext = createContext(null);

export function AppDataProvider({ children, user }) {
  const [shop, setShop] = useState({
    name: user.shopName || "",
    owner: user.name,
    role: user.role === "owner" ? "Owner" : "Staff",
    phone: user.phone || "",
    upiId: user.upiId || "",
    upiDisplayName: user.upiDisplayName || user.shopName || "",
    upiPaymentsEnabled: user.upiPaymentsEnabled ?? Boolean(user.upiId),
    address: user.address || "",
    hours: user.openingHours || "",
    notifyReady: user.notifyReady || false,
    dailySummary: user.dailySummary || false,
  });
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  useEffect(() => {
    async function loadOrders() {
      try {
        const savedOrders = await getOrders();
        setOrders(savedOrders);
      } catch (error) {
        setOrdersError(
          error.response?.data?.message || "Could not load orders.",
        );
      } finally {
        setOrdersLoading(false);
      }
    }

    loadOrders();
  }, []);

  async function addOrder(order) {
    const savedOrder = await createOrder(order);
    setOrders((currentOrders) => [savedOrder, ...currentOrders]);
    return savedOrder;
  }

  async function changeOrder(id, changes) {
    const savedOrder = await updateOrder(id, changes);
    setOrders((currentOrders) =>
      currentOrders.map((order) => (order.id === id ? savedOrder : order)),
    );
    return savedOrder;
  }

  async function removeOrder(id) {
    await deleteOrder(id);
    setOrders((currentOrders) =>
      currentOrders.filter((order) => order.id !== id),
    );
  }

  async function askToCancelOrder(id, reason) {
    const savedOrder = await requestOrderCancellation(id, reason);
    setOrders((currentOrders) =>
      currentOrders.map((order) => (order.id === id ? savedOrder : order)),
    );
    return savedOrder;
  }

  async function rejectCancellationRequest(id) {
    const savedOrder = await rejectOrderCancellation(id);
    setOrders((currentOrders) =>
      currentOrders.map((order) => (order.id === id ? savedOrder : order)),
    );
    return savedOrder;
  }

  return (
    <AppDataContext.Provider
      value={{
        shop,
        setShop,
        user,
        orders,
        ordersLoading,
        ordersError,
        addOrder,
        changeOrder,
        removeOrder,
        askToCancelOrder,
        rejectCancellationRequest,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const value = useContext(AppDataContext);
  if (!value) {
    throw new Error("useAppData must be used inside AppDataProvider");
  }
  return value;
}
