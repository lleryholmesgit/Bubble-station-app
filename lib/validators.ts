import { z } from "zod";

export const localeLabelSchema = z.object({
  en: z.string(),
  zh: z.string()
});

export const choiceOptionSchema = z.object({
  id: z.string(),
  label: localeLabelSchema
});

export const cartItemSchema = z.object({
  id: z.string(),
  menuItemId: z.string(),
  name: localeLabelSchema,
  size: z.object({
    id: z.string(),
    label: localeLabelSchema,
    price: z.number()
  }),
  addons: z.array(
    z.object({
      id: z.string(),
      name: localeLabelSchema,
      price: z.number()
    })
  ),
  sugarLevel: choiceOptionSchema,
  iceLevel: choiceOptionSchema,
  notes: z.string(),
  quantity: z.number().int().positive(),
  unitPrice: z.number(),
  totalPrice: z.number()
});

export const createOrderSchema = z.object({
  customerName: z.string().min(1),
  phone: z.string().min(1),
  pickupTime: choiceOptionSchema,
  note: z.string().default(""),
  items: z.array(cartItemSchema).min(1)
});

export const orderStatusSchema = z.enum(["new", "preparing", "completed", "cancelled"]);