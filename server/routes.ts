import type { Express } from "express";
import type { Server } from "http";
import { z } from "zod";
import { api } from "@shared/routes";

import type { BatteryType, CalculateResponse } from "@shared/schema";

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
    case "Lithium":
      return 0.9;
    case "AGM":
      return 0.6;
    case "Lead Acid":
      return 0.5;
  }
}

function calculateSolarLoad(input: z.infer<typeof api.solarLoad.calculate.input>): CalculateResponse {
  const appliances = input.appliances;

  const rows = appliances.map((a) => {
    const watts = safeNumber(a.watts);
    const quantity = safeNumber(a.quantity);
    const hoursUsed = safeNumber(a.hoursUsed);

    const rowWatts = watts * quantity;
    const rowWhPerDay = rowWatts * hoursUsed;

    return {
      name: a.name,
      watts,
      quantity,
      hoursUsed,
      rowWatts,
      rowWhPerDay,
    };
  });

  const totalWatts = rows.reduce((sum, r) => sum + r.rowWatts, 0);
  const totalWhPerDay = rows.reduce((sum, r) => sum + r.rowWhPerDay, 0);

  const totalWhIncludingSurge = totalWhPerDay * 1.2;

  const totalWattsWithSurge = totalWatts * 1.2;
  let inverterKVA = 0;
  if (totalWattsWithSurge > 0) {
    inverterKVA = totalWattsWithSurge / (0.8 * 1000);
    inverterKVA *= 1.25;
  }
  const recommendedInverterKVA = roundUpToStandardKVA(Math.max(1, inverterKVA || 0));

  const systemVoltage = 12;
  const dod = getDoD(input.batteryType);
  const requiredWh = totalWhPerDay;
  const requiredAh = requiredWh > 0 ? requiredWh / (systemVoltage * dod) : 0;
  const batteryCount = requiredWh > 0 ? Math.ceil(requiredAh / 200) : 0;

  const panelWhPerDay = 400 * 4 * 0.8;
  const panelCount = totalWhPerDay > 0 ? Math.ceil(totalWhPerDay / panelWhPerDay) : 0;

  // New metrics:
  // 1. Inverter kW (assuming PF=1 for simplicity, matches kVA)
  const inverterSizeKW = Number(recommendedInverterKVA.toFixed(1));

  // 2. Battery Storage in kWh
  // One battery is 12V * 200Ah = 2.4kWh
  const batteryStorageKWh = Number((batteryCount * 12 * 200 / 1000).toFixed(1));

  // 3. Solar Array Size in kW
  const solarArraySizeKW = Number((panelCount * 400 / 1000).toFixed(1));

  const itemsToBePowered = rows
    .filter((r) => r.quantity > 0)
    .map((r) => r.name);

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
    batteryCount: Number.isFinite(batteryCount) && batteryCount > 0 ? batteryCount : 0,
    batteryStorageKWh,
    panelCount: Number.isFinite(panelCount) && panelCount > 0 ? panelCount : 0,
    solarArraySizeKW,
  };
}

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  app.post(api.solarLoad.calculate.path, async (req, res) => {
    try {
      const parsed = api.solarLoad.calculate.input.parse(req.body);
      const result = calculateSolarLoad(parsed);
      return res.status(200).json(result);
    } catch (err) {
      if (err instanceof z.ZodError) {
        const first = err.errors[0];
        return res.status(400).json({
          message: first?.message ?? "Invalid input",
          field: first?.path?.join("."),
        });
      }
      return res.status(500).json({ message: "Internal error" });
    }
  });

  return httpServer;
}
