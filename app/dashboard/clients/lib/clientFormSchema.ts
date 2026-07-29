import { z } from "zod";


export const clientFormSchema = z.object({
  name: z.string().trim().min(1, "Client name is required").max(120, "Client name is too long"),
  company: z.string().trim().max(120, "Company name is too long").optional(),
 email: z
  .string()
  .trim() 
  .min(1, "Email is required")
  .email("Enter a valid email address")
  .max(160, "Email is too long"),
  phone: z.string().trim().max(30, "Phone number is too long").optional(),
  address: z.string().trim().max(300, "Address is too long.").optional(),
  notes: z.string().trim().max(1000, "Notes are too long").optional(),
  status: z.enum(["active", "inactive"]),
});

export type ClientFormValues = z.infer<typeof clientFormSchema>;

export const defaultClientFormValues: ClientFormValues = {
  name: "",
  company: "",
  email: "",
  phone: "",
  address: "",
  notes: "",
  status: "active",
};