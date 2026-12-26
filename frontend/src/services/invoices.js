import api from "./api.js";

export async function getInvoices(params) {
  const response = await api.get("/invoices", { params });
  return response.data.invoices;
}

export async function getInvoice(id) {
  const response = await api.get(`/invoices/${id}`);
  return {
    invoice: response.data.invoice,
    order: response.data.order,
    shop: response.data.shop,
  };
}

export async function createInvoice(invoice) {
  const response = await api.post("/invoices", invoice);
  return response.data.invoices;
}

export async function updateInvoice(id, invoice) {
  const response = await api.patch(`/invoices/${id}`, invoice);
  return response.data.invoice;
}

export async function deleteInvoice(id) {
  const response = await api.delete(`/invoices/${id}`);
  return response.data;
}
