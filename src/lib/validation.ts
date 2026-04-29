import { z } from "zod";

export const contactSchema = z.object({
  first_name: z.string().trim().min(1, "First name is required").max(60),
  last_name: z.string().trim().min(1, "Last name is required").max(60),
  email: z.string().trim().email("Invalid email address").max(255),
  phone: z.string().trim().regex(/^[+]?[\d\s\-().]{7,20}$/, "Invalid phone number"),
  address: z.string().trim().min(1, "Address is required").max(255),
});

export type ContactFormValues = z.output<typeof contactSchema>;
