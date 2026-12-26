import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("washmate-token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export async function registerUser(user) {
  const response = await api.post("/auth/register", user);
  localStorage.setItem("washmate-token", response.data.token);
  return response.data;
}

export async function loginUser(credentials) {
  const response = await api.post("/auth/login", credentials);
  localStorage.setItem("washmate-token", response.data.token);
  return response.data;
}

export async function getCurrentUser() {
  const response = await api.get("/auth/me");
  return response.data.user;
}

export async function getOrders(params) {
  const response = await api.get("/orders", { params });
  return response.data.orders;
}

export async function getOrder(id) {
  const response = await api.get(`/orders/${id}`);
  return response.data.order;
}

export async function createOrder(order) {
  const response = await api.post("/orders", order);
  return response.data.order;
}

export async function updateOrder(id, order) {
  const response = await api.patch(`/orders/${id}`, order);
  return response.data.order;
}

export async function deleteOrder(id) {
  const response = await api.delete(`/orders/${id}`);
  return response.data;
}

export async function getCustomers() {
  const response = await api.get("/customers");
  return response.data.customers;
}

export async function getCustomer(id) {
  const response = await api.get(`/customers/${id}`);
  return response.data.customer;
}

export async function createCustomer(customer) {
  const response = await api.post("/customers", customer);
  return response.data.customer;
}

export async function updateCustomer(id, customer) {
  const response = await api.patch(`/customers/${id}`, customer);
  return response.data.customer;
}

export async function deleteCustomer(id) {
  const response = await api.delete(`/customers/${id}`);
  return response.data;
}

export async function getWorkers() {
  const response = await api.get("/workers");
  return response.data.workers;
}

export async function getWorker(id) {
  const response = await api.get(`/workers/${id}`);
  return response.data.worker;
}

export async function createWorker(worker) {
  const response = await api.post("/workers", worker);
  return response.data.worker;
}

export async function updateWorker(id, worker) {
  const response = await api.patch(`/workers/${id}`, worker);
  return response.data.worker;
}

export async function deleteWorker(id) {
  const response = await api.delete(`/workers/${id}`);
  return response.data;
}

export async function getDashboard() {
  const response = await api.get("/dashboard");
  return response.data;
}

export default api;
