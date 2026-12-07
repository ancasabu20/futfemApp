/**
 * Base API configuration and HTTP helper functions for FutFemLocalCup.
 */
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

/**
 * Generic request wrapper handling JSON headers and HTTP error responses.
 */
export async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Unexpected server error");
  }

  return data;
}
