export interface Contact {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  created_at?: string;
}

export type ContactInput = Omit<Contact, "id" | "created_at">;
