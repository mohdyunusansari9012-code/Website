import { z } from "zod";
import { BillingCycle, OrderStatus } from "@prisma/client";

export const createOrderSchema = z.object({
  planId: z.string().min(1),
  billingCycle: z.nativeEnum(BillingCycle),
  customerName: z.string().min(2).max(120),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(10).max(15),
  companyName: z.string().min(2).max(160).optional().or(z.literal("")),
  notes: z.string().max(500).optional(),
  redirectUrl: z.string().url().optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export const verifyPaymentSchema = z.object({
  orderId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

export type VerifyPaymentInput = z.infer<typeof verifyPaymentSchema>;

export const upsertPlanSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(3).max(120),
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/, { message: "Slug can only include lowercase letters, numbers, and hyphens." }),
  description: z.string().min(10).max(500),
  cpuCores: z.coerce.number().int().positive(),
  memoryGB: z.coerce.number().int().positive(),
  storageGB: z.coerce.number().int().positive(),
  bandwidthTB: z.coerce.number().positive(),
  priceMonthly: z.coerce.number().int().positive(),
  priceYearly: z.coerce.number().int().positive(),
  isActive: z.coerce.boolean(),
  features: z.preprocess((val) => {
    if (Array.isArray(val)) return val;
    if (typeof val === "string") {
      return val
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean);
    }
    return [];
  }, z.array(z.string().min(2))).optional(),
});

export type UpsertPlanInput = z.infer<typeof upsertPlanSchema>;

export const updateOrderStatusSchema = z.object({
  status: z.nativeEnum(OrderStatus),
  notes: z.string().max(500).optional(),
});

export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
