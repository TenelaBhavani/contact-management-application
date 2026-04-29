import type { Contact, ContactInput } from "./types";

const API_KEY = "contact_api_base_url";
const LOCAL_KEY = "contacts_local_store";

export const getApiBase = () => localStorage.getItem(API_KEY) || "";
export const setApiBase = (url: string) => {
  if (url) localStorage.setItem(API_KEY, url.replace(/\/$/, ""));
  else localStorage.removeItem(API_KEY);
};

// Local fallback so the app works out-of-the-box before FastAPI is wired up.
const seed: Contact[] = [
  { id: crypto.randomUUID(), first_name: "Ada", last_name: "Lovelace", email: "ada@analytical.dev", phone: "+1 415 555 0101", address: "10 Computing Ln, London", created_at: new Date().toISOString() },
  { id: crypto.randomUUID(), first_name: "Alan", last_name: "Turing", email: "alan@enigma.io", phone: "+44 20 7946 0958", address: "22 Bletchley Park, UK", created_at: new Date().toISOString() },
  { id: crypto.randomUUID(), first_name: "Grace", last_name: "Hopper", email: "grace@cobol.org", phone: "+1 202 555 0144", address: "1 Compiler Ave, NY", created_at: new Date().toISOString() },
  { id: crypto.randomUUID(), first_name: "Linus", last_name: "Torvalds", email: "linus@kernel.org", phone: "+358 40 555 0199", address: "5 Penguin St, Helsinki", created_at: new Date().toISOString() },
];

const readLocal = (): Contact[] => {
  const raw = localStorage.getItem(LOCAL_KEY);
  if (!raw) {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(seed));
    return seed;
  }
  try { return JSON.parse(raw); } catch { return []; }
};
const writeLocal = (data: Contact[]) => localStorage.setItem(LOCAL_KEY, JSON.stringify(data));

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const base = getApiBase();
  const res = await fetch(`${base}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const msg = await res.text().catch(() => res.statusText);
    throw new Error(msg || `Request failed: ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  async list(): Promise<Contact[]> {
    if (!getApiBase()) return readLocal();
    return request<Contact[]>("/contacts");
  },
  async create(input: ContactInput): Promise<Contact> {
    if (!getApiBase()) {
      const data = readLocal();
      if (data.some(c => c.email.toLowerCase() === input.email.toLowerCase())) {
        throw new Error("A contact with this email already exists.");
      }
      const created: Contact = { ...input, id: crypto.randomUUID(), created_at: new Date().toISOString() };
      writeLocal([created, ...data]);
      return created;
    }
    return request<Contact>("/contacts", { method: "POST", body: JSON.stringify(input) });
  },
  async update(id: string, input: ContactInput): Promise<Contact> {
    if (!getApiBase()) {
      const data = readLocal();
      if (data.some(c => c.id !== id && c.email.toLowerCase() === input.email.toLowerCase())) {
        throw new Error("Another contact already uses this email.");
      }
      const next = data.map(c => c.id === id ? { ...c, ...input } : c);
      writeLocal(next);
      return next.find(c => c.id === id)!;
    }
    return request<Contact>(`/contacts/${id}`, { method: "PUT", body: JSON.stringify(input) });
  },
  async remove(id: string): Promise<void> {
    if (!getApiBase()) {
      writeLocal(readLocal().filter(c => c.id !== id));
      return;
    }
    return request<void>(`/contacts/${id}`, { method: "DELETE" });
  },
};
