import { z } from "zod";
import {
  CalculateInputSchema,
  CalculateResponseSchema,
} from "@shared/schema";

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  solarLoad: {
    calculate: {
      method: "POST" as const,
      path: "/api/solar-load/calculate" as const,
      input: CalculateInputSchema,
      responses: {
        200: CalculateResponseSchema,
        400: errorSchemas.validation,
        500: errorSchemas.internal,
      },
    },
  },
};

export function buildUrl(
  path: string,
  params?: Record<string, string | number>
): string {
  let url = path;
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      url = url.replace(`:${key}`, String(value));
    }
  }
  return url;
}

export type CalculateSolarLoadInput = z.infer<typeof api.solarLoad.calculate.input>;
export type CalculateSolarLoadResponse = z.infer<
  typeof api.solarLoad.calculate.responses[200]
>;
export type ValidationError = z.infer<typeof errorSchemas.validation>;
export type InternalError = z.infer<typeof errorSchemas.internal>;
