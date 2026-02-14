import { z } from "zod";

export const BatteryTypeSchema = z.enum(["Lithium", "AGM", "Lead Acid"]);
export type BatteryType = z.infer<typeof BatteryTypeSchema>;

export const ApplianceInputSchema = z.object({
  name: z.string().min(1),
  watts: z.number().min(0),
  quantity: z.number().min(0),
  hoursUsed: z.number().min(0),
});
export type ApplianceInput = z.infer<typeof ApplianceInputSchema>;

export const CalculateInputSchema = z.object({
  batteryType: BatteryTypeSchema,
  appliances: z.array(ApplianceInputSchema),
});
export type CalculateInput = z.infer<typeof CalculateInputSchema>;

export const RowResultSchema = z.object({
  name: z.string(),
  watts: z.number(),
  quantity: z.number(),
  hoursUsed: z.number(),
  rowWatts: z.number(),
  rowWhPerDay: z.number(),
});
export type RowResult = z.infer<typeof RowResultSchema>;

export const CalculateResponseSchema = z.object({
  itemsToBePowered: z.array(z.string()),
  rows: z.array(RowResultSchema),
  totalWatts: z.number(),
  totalWhPerDay: z.number(),
  totalWhIncludingSurge: z.number(),
  inverterKVA: z.number(),
  recommendedInverterKVA: z.number(),
  inverterSizeKW: z.number(),
  batteryCount: z.number().int().min(0),
  batteryStorageKWh: z.number(),
  panelCount: z.number().int().min(0),
  solarArraySizeKW: z.number(),
  batteryType: BatteryTypeSchema,
});
export type CalculateResponse = z.infer<typeof CalculateResponseSchema>;
