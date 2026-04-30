import type { Contact, ContactInput } from "./types";

const API_BASE = "http://localhost:8000";

// ✅ Keep these for ApiSettings compatibility (prevents crash)
export const getApiBase = () => API_BASE;
export const setApiBase = (_url: string) => {};

// Generic request handler
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(errorText || "API request failed");
  }

  // Handle empty response (like DELETE)
  if (res.status === 204) return undefined as T;

  return res.json();
}

export const api = {
  async list(): Promise<Contact[]> {
    return request<Contact[]>("/contacts");
  },

  async create(input: ContactInput): Promise<Contact> {
    return request<Contact>("/contacts", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  async update(id: string, input: ContactInput): Promise<Contact> {
    return request<Contact>(`/contacts/${id}`, {
      method: "PUT",
      body: JSON.stringify(input),
    });
  },

  async remove(id: string): Promise<void> {
    await request(`/contacts/${id}`, {
      method: "DELETE",
    });
  },
};