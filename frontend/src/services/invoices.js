import axios from "axios";

export async function getInvoices() {
  const response = await axios.get("http://localhost:3000/api/invoices");
  return response.data.invoices;
}
