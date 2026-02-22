import type { VercelRequest, VercelResponse } from "@vercel/node";
import { z } from "zod";

// ── Inline schema (mirrors shared/schema.ts) ──────────────────────────────────
const BatteryTypeSchema = z.enum(["Lithium", "AGM", "Lead Acid"]);
type BatteryType = z.infer<typeof BatteryTypeSchema>;

const ApplianceInputSchema = z.object({
  name: z.string().min(1),
  watts: z.number().min(0),
  quantity: z.number().min(0),
  hoursUsed: z.number().min(0),
});

const CalculateInputSchema = z.object({
  batteryType: BatteryTypeSchema,
  appliances: z.array(ApplianceInputSchema),
});

// ── Calculation helpers ───────────────────────────────────────────────────────
function safeNumber(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  return 0;
}

function roundUpToStandardKVA(kva: number): number {
  const standards = [1, 1.5, 2, 3.5, 5, 7.5, 10];
  for (const s of standards) {
    if (kva <= s) return s;
  }
  return standards[standards.length - 1];
}

function getDoD(batteryType: BatteryType): number {
  switch (batteryType) {
    case "Lithium":   return 0.9;
    case "AGM":       return 0.6;
    case "Lead Acid": return 0.5;
  }
}

// ── Core calculation (mirrors server/routes.ts) ───────────────────────────────
function calculateSolarLoad(input: z.infer<typeof CalculateInputSchema>) {
  const appliances = input.appliances;

  const rows = appliances.map((a) => {
    const watts     = safeNumber(a.watts);
    const quantity  = safeNumber(a.quantity);
    const hoursUsed = safeNumber(a.hoursUsed);
    return {
      name: a.name,
      watts,
      quantity,
      hoursUsed,
      rowWatts:    watts * quantity,
      rowWhPerDay: watts * quantity * hoursUsed,
    };
  });

  const totalWatts    = rows.reduce((s, r) => s + r.rowWatts,    0);
  const totalWhPerDay = rows.reduce((s, r) => s + r.rowWhPerDay, 0);

  const totalWhIncludingSurge = totalWhPerDay * 1.2;

  const totalWattsWithSurge = totalWatts * 1.2;
  let inverterKVA = 0;
  if (totalWattsWithSurge > 0) {
    inverterKVA = (totalWattsWithSurge / (0.8 * 1000)) * 1.25;
  }
  const recommendedInverterKVA = roundUpToStandardKVA(Math.max(1, inverterKVA || 0));

  const systemVoltage = 12;
  const dod           = getDoD(input.batteryType);
  const requiredAh    = totalWhPerDay > 0 ? totalWhPerDay / (systemVoltage * dod) : 0;
  const batteryCount  = totalWhPerDay > 0 ? Math.ceil(requiredAh / 200) : 0;

  const panelWhPerDay = 400 * 4 * 0.8;
  const panelCount    = totalWhPerDay > 0 ? Math.ceil(totalWhPerDay / panelWhPerDay) : 0;

  const inverterSizeKW    = Number(recommendedInverterKVA.toFixed(1));
  const batteryStorageKWh = Number((batteryCount * 12 * 200 / 1000).toFixed(1));
  const solarArraySizeKW  = Number((panelCount * 400 / 1000).toFixed(1));

  const itemsToBePowered = rows.filter((r) => r.quantity > 0).map((r) => r.name);

  return {
    batteryType: input.batteryType,
    itemsToBePowered,
    rows,
    totalWatts,
    totalWhPerDay,
    totalWhIncludingSurge,
    inverterKVA,
    recommendedInverterKVA,
    inverterSizeKW,
    batteryCount:  Number.isFinite(batteryCount)  && batteryCount  > 0 ? batteryCount  : 0,
    batteryStorageKWh,
    panelCount:    Number.isFinite(panelCount)    && panelCount    > 0 ? panelCount    : 0,
    solarArraySizeKW,
  };
}

// ── Vercel handler ────────────────────────────────────────────────────────────
export default function handler(req: VercelRequest, res: VercelResponse) {
  // CORS headers (allow browser requests from any origin)
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  try {
    const parsed = CalculateInputSchema.parse(req.body);
    const result = calculateSolarLoad(parsed);
    return res.status(200).json(result);
  } catch (err) {
    if (err instanceof z.ZodError) {
      const first = err.errors[0];
      return res.status(400).json({
        message: first?.message ?? "Invalid input",
        field:   first?.path?.join("."),
      });
    }
    console.error("Internal error:", err);
    return res.status(500).json({ message: "Internal error" });
  }
}
