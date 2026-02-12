import { useMutation } from "@tanstack/react-query";
import { api, type CalculateSolarLoadInput, type CalculateSolarLoadResponse } from "@shared/routes";
import { z } from "zod";

function parseWithLogging<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

export function useCalculateSolarLoad() {
  return useMutation({
    mutationFn: async (input: CalculateSolarLoadInput): Promise<CalculateSolarLoadResponse> => {
      const validated = parseWithLogging(api.solarLoad.calculate.input, input, "solarLoad.calculate.input");

      const res = await fetch(api.solarLoad.calculate.path, {
        method: api.solarLoad.calculate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (res.status === 400) {
        const err = parseWithLogging(api.solarLoad.calculate.responses[400], await res.json(), "solarLoad.calculate.400");
        throw new Error(err.field ? `${err.field}: ${err.message}` : err.message);
      }

      if (res.status === 500) {
        const err = parseWithLogging(api.solarLoad.calculate.responses[500], await res.json(), "solarLoad.calculate.500");
        throw new Error(err.message);
      }

      if (!res.ok) {
        const text = (await res.text()) || res.statusText;
        throw new Error(`${res.status}: ${text}`);
      }

      return parseWithLogging(api.solarLoad.calculate.responses[200], await res.json(), "solarLoad.calculate.200");
    },
  });
}
