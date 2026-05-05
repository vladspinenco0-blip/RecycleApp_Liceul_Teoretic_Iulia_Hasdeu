const API_BASE_URL = "http://192.168.0.12:4000/api";
let authToken = null;

export function setAuthToken(token) {
  authToken = token;
}

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method || "GET",
    headers: {
      "Content-Type": "application/json",
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }

  return data;
}

export const api = {
  login: (email) => apiRequest("/auth/login", {
    method: "POST",
    body: { email },
  }),
  getHome: () => apiRequest("/home"),
  getShops: () => apiRequest("/shops"),
  getPoints: () => apiRequest("/recycling-points"),
  getRecycledItems: (period) => apiRequest(`/recycled-items?period=${period}`),
  getImpact: (period) => apiRequest(`/impact?period=${period}`),
  createScan: (payload) => apiRequest("/scans", {
    method: "POST",
    body: payload,
  }),
};
