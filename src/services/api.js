const API_BASE_URL = "http://localhost:8080";

export async function apiRequest(url, options = {}) {
  const token = localStorage.getItem("token");
  const headers = {
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options, headers,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
        data?.message || data?.error || `Request failed: ${response.status}`);
  }

  return data;
}
