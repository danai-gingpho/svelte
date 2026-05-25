export const API_BASE_URL = "http://localhost:5000/api";

export async function fetchWithAuth(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers as any),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ message: "Unknown error" }));
    throw new Error(error.message || "API request failed");
  }

  return response.json();
}

export const api = {
  auth: {
    login: (data: any) =>
      fetchWithAuth("/auth/login", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    register: (data: any) =>
      fetchWithAuth("/auth/register", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },
  users: {
    me: () => fetchWithAuth("/users/me"),
    list: (query: string = "") => fetchWithAuth(`/users${query}`),
  },
  visits: {
    list: (query: string = "") => fetchWithAuth(`/visits${query}`),
    record: (data: any) =>
      fetchWithAuth("/visits", { method: "POST", body: JSON.stringify(data) }),
    delete: (id: string) =>
      fetchWithAuth(`/visits/${id}`, { method: "DELETE" }),
  },
  comments: {
    list: () => fetchWithAuth("/comments"),
    listByVisit: (visitId: string) =>
      fetchWithAuth(`/comments/visit/${visitId}`),
    add: (data: { visit_id: string; content: string }) =>
      fetchWithAuth("/comments", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      fetchWithAuth(`/comments/${id}`, { method: "DELETE" }),
  },
};
