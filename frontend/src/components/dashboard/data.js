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
  WashingMachine,
} from "lucide-react";
export const defaultShop = {
  name: "Fresh Fold Laundry",
  owner: "Meera Nair",
  role: "Owner",
  phone: "98765 43210",
  address: "14 MG Road, Indiranagar, Bengaluru",
  hours: "9:00 AM – 9:00 PM",
  notifyReady: true,
  dailySummary: false,
};
export const sidebarNav = [
  { key: "dashboard", label: "Dashboard", icon: LayoutGrid, to: "/dashboard", badge: 3 },
  {
    key: "orders",
    label: "Orders",
    icon: ClipboardList,
    to: "/dashboard/orders",
    badge: 5,
  },
  { key: "billing", label: "Billing", icon: ReceiptText, to: "/dashboard/billing" },
  { key: "settings", label: "Settings", icon: Settings, to: "/dashboard/settings" },
];
export const dockNav = [
  { key: "dashboard", label: "Home", icon: LayoutGrid, to: "/dashboard" },
  { key: "orders", label: "Orders", icon: ClipboardList, to: "/dashboard/orders" },
  { key: "new-order", label: "New", icon: Plus, to: "/dashboard/orders/new" },
  { key: "billing", label: "Billing", icon: ReceiptText, to: "/dashboard/billing" },
  { key: "settings", label: "Settings", icon: Settings, to: "/dashboard/settings" },
];
export const stats = [
  { label: "Total Orders", value: "128", change: "+12%", note: "This month" },
  { label: "Pending", value: "24", note: "To be processed" },
  { label: "Ready for Pickup", value: "18", note: "Waiting for customers" },
  { label: "Revenue", value: "₹32,450", change: "+8%", note: "This month" },
];
/** Bar heights as a percentage of the chart height. */
export const weeklyRevenue = [
  { day: "Mon", washFold: 46, dryClean: 30 },
  { day: "Tue", washFold: 56, dryClean: 35 },
  { day: "Wed", washFold: 39, dryClean: 50 },
  { day: "Thu", washFold: 62, dryClean: 42 },
  { day: "Fri", washFold: 51, dryClean: 55 },
  { day: "Sat", washFold: 86, dryClean: 64 },
  { day: "Sun", washFold: 35, dryClean: 26 },
];
export const highlightedDay = "Sat";
export const orderStatuses = ["Pending", "Processing", "Ready", "Completed"];
export const initialOrders = [
  {
    id: "WM1024",
    customer: "Priya Sharma",
    service: "Wash & Fold",
    amount: 450,
    status: "Ready",
  },
  {
    id: "WM1023",
    customer: "Rahul Mehta",
    service: "Dry Clean",
    amount: 820,
    status: "Processing",
  },
  {
    id: "WM1022",
    customer: "Anita Desai",
    service: "Wash & Iron",
    amount: 360,
    status: "Pending",
  },
  {
    id: "WM1021",
    customer: "Vikram Rao",
    service: "Dry Clean",
    amount: 1150,
    status: "Completed",
  },
  {
    id: "WM1020",
    customer: "Sneha Kulkarni",
    service: "Hand Wash",
    amount: 240,
    status: "Pending",
  },
  {
    id: "WM1019",
    customer: "Arjun Pillai",
    service: "Wash & Fold",
    amount: 300,
    status: "Ready",
  },
  {
    id: "WM1018",
    customer: "Fatima Khan",
    service: "Stain Removal",
    amount: 450,
    status: "Processing",
  },
  {
    id: "WM1017",
    customer: "Karan Malhotra",
    service: "Only Iron / Pressing",
    amount: 180,
    status: "Completed",
  },
  {
    id: "WM1016",
    customer: "Divya Iyer",
    service: "Wash & Iron",
    amount: 540,
    status: "Completed",
  },
];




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
/** An order's total is each service's price times its quantity, added up. */
export const orderTotal = (quantities) =>
  services.reduce(
    (sum, service) => sum + service.price * (quantities[service.key] ?? 0),
    0,
  );
export const invoiceStatuses = ["Paid", "Unpaid", "Overdue"];



export const formatRupees = (amount) => `₹${amount.toLocaleString("en-IN")}`;


// export const invoices = [
//   {
//     id: "INV-2046",
//     orderId: "WM1024",
//     customer: "Priya Sharma",
//     date: "24 Dec",
//     amount: 450,
//     status: "Unpaid",
//   },
//   {
//     id: "INV-2045",
//     orderId: "WM1023",
//     customer: "Rahul Mehta",
//     date: "23 Dec",
//     amount: 820,
//     status: "Unpaid",
//   },
//   {
//     id: "INV-2044",
//     orderId: "WM1021",
//     customer: "Vikram Rao",
//     date: "22 Dec",
//     amount: 1150,
//     status: "Paid",
//   },
//   {
//     id: "INV-2043",
//     orderId: "WM1019",
//     customer: "Arjun Pillai",
//     date: "21 Dec",
//     amount: 300,
//     status: "Paid",
//   },
//   {
//     id: "INV-2042",
//     orderId: "WM1017",
//     customer: "Karan Malhotra",
//     date: "19 Dec",
//     amount: 180,
//     status: "Paid",
//   },
//   {
//     id: "INV-2041",
//     orderId: "WM1016",
//     customer: "Divya Iyer",
//     date: "12 Dec",
//     amount: 540,
//     status: "Overdue",
//   },
//   {
//     id: "INV-2040",
//     orderId: "WM1012",
//     customer: "Nikhil Joshi",
//     date: "9 Dec",
//     amount: 720,
//     status: "Overdue",
//   },
// ];


