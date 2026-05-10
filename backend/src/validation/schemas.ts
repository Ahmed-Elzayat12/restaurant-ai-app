import { z } from "zod";

export const chatRequestSchema = z.object({
  sessionId: z.string().min(1),
  customerId: z.string().optional(),
  message: z.string().min(1).max(2000),
  preferences: z
    .object({
      maxPriceCents: z.number().int().nonnegative().optional(),
      dietaryTags: z.array(z.string()).default([]),
      excludedIngredients: z.array(z.string()).default([]),
      category: z.string().optional()
    })
    .optional()
});

export const cartAdditionSchema = z.object({
  sessionId: z.string().min(1),
  customerId: z.string().optional(),
  items: z
    .array(
      z.object({
        menuItemId: z.string().uuid(),
        quantity: z.number().int().positive(),
        sourceChatLogId: z.string().uuid().optional()
      })
    )
    .min(1)
});

export const metricQuerySchema = z.object({
  from: z.string().datetime(),
  to: z.string().datetime(),
  category: z.string().optional()
});

export const searchMenuArgsSchema = z.object({
  query: z.string().min(1),
  category: z.string().optional(),
  minPriceCents: z.number().int().nonnegative().optional(),
  maxPriceCents: z.number().int().nonnegative().optional(),
  includeIngredients: z.array(z.string()).default([]),
  excludeIngredients: z.array(z.string()).default([]),
  dietaryTags: z.array(z.string()).default([]),
  activeOfferOnly: z.boolean().optional(),
  availableOnly: z.boolean().optional()
}).refine(
  (value) =>
    value.minPriceCents === undefined ||
    value.maxPriceCents === undefined ||
    value.minPriceCents <= value.maxPriceCents,
  { message: "minPriceCents cannot be greater than maxPriceCents" }
);

export const operationalAdviceStatusSchema = z.enum(["generated", "reviewed", "archived"]);

export type ChatRequest = z.infer<typeof chatRequestSchema>;
export type CartAdditionRequest = z.infer<typeof cartAdditionSchema>;
export type MetricQuery = z.infer<typeof metricQuerySchema>;
export type SearchMenuArgs = z.infer<typeof searchMenuArgsSchema>;
