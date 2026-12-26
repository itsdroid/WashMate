import {
  ClipboardList,
  Droplets,
  Flame,
  LayoutGrid,
  Plus,
  ReceiptText,
  Settings,
  Shirt,
  Sparkles,
  SprayCan,
  Users,
  WashingMachine,
} from "lucide-react";
export const sidebarNav = [
  { key: "dashboard", label: "Dashboard", icon: LayoutGrid, to: "/dashboard" },
  {
    key: "orders",
    label: "Orders",
    icon: ClipboardList,
    to: "/dashboard/orders",
  },
  { key: "workers", label: "Staff", icon: Users, to: "/dashboard/workers" },
  { key: "billing", label: "Billing", icon: ReceiptText, to: "/dashboard/billing" },
  { key: "settings", label: "Settings", icon: Settings, to: "/dashboard/settings" },
];
export const dockNav = [
  { key: "dashboard", label: "Home", icon: LayoutGrid, to: "/dashboard" },
  { key: "orders", label: "Orders", icon: ClipboardList, to: "/dashboard/orders" },
  { key: "new-order", label: "New", icon: Plus, to: "/dashboard/orders/new" },
  { key: "workers", label: "Staff", icon: Users, to: "/dashboard/workers" },
  { key: "billing", label: "Billing", icon: ReceiptText, to: "/dashboard/billing" },
  { key: "settings", label: "Settings", icon: Settings, to: "/dashboard/settings" },
];
export const orderStatuses = ["Pending", "Processing", "Ready", "Completed"];
export const services = [
  {
    key: "wash-fold",
    name: "Wash & Fold",
    price: 60,
    unit: "kg",
    group: "Regular Services",
    icon: WashingMachine,
  },
  {
    key: "wash-iron",
    name: "Wash & Iron",
    price: 90,
    unit: "kg",
    group: "Regular Services",
    icon: Shirt,
  },
  {
    key: "iron",
    name: "Only Iron / Pressing",
    price: 15,
    unit: "piece",
    group: "Regular Services",
    icon: Flame,
  },
  {
    key: "hand-wash",
    name: "Hand Wash",
    price: 120,
    unit: "kg",
    group: "Regular Services",
    icon: Droplets,
  },
  {
    key: "dry-clean",
    name: "Dry Cleaning",
    price: 250,
    unit: "piece",
    group: "Special Services",
    icon: Sparkles,
  },
  {
    key: "stain",
    name: "Stain Removal",
    price: 150,
    unit: "piece",
    group: "Special Services",
    icon: SprayCan,
  },
];
export const serviceGroups = ["Regular Services", "Special Services"];
export const garments = [
  "Shirt",
  "Pant",
  "T-Shirt",
  "Lower",
  "Jacket",
  "Shoes",
  "Saree",
  "Other",
];
/** An order's total is each service's price times its quantity, added up. */
export const orderTotal = (quantities) =>
  services.reduce(
    (sum, service) => sum + service.price * (quantities[service.key] ?? 0),
    0,
  );
export const invoiceStatuses = ["Paid", "Unpaid", "Overdue"];
export const formatRupees = (amount) => `₹${amount.toLocaleString("en-IN")}`;


