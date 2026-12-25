const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export async function getTestData() {
  const response = await fetch(`${API_URL}/data`);

  if (!response.ok) {
    throw new Error("Failed to connect to backend");
  }

  return response.json();
}