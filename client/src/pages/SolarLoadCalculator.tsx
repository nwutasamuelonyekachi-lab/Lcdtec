import { useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Field } from "@/components/Field";
import { NumberInput } from "@/components/NumberInput";
import { ResultLine } from "@/components/ResultLine";
import { useCalculateSolarLoad } from "@/hooks/use-solar-load";
import type { ApplianceInput, BatteryType } from "@shared/schema";
import { BatteryTypeSchema } from "@shared/schema";
import { CalculateInputSchema } from "@shared/schema";
import { cn } from "@/lib/utils";
import {
  Calculator,
  CheckCircle2,
  CircuitBoard,
  PanelTop,
  Sparkles,
} from "lucide-react";

type RowErrors = Partial<Record<keyof ApplianceInput, string>>;

const PRELOAD: Omit<ApplianceInput, "quantity"> & { quantity?: number }[] = [
  { name: "Light Bulb", watts: 10, hoursUsed: 6 },
  { name: "Ceiling Fan", watts: 60, hoursUsed: 8 },
  { name: "Standing Fan", watts: 70, hoursUsed: 8 },
  { name: "Mobile Phone", watts: 10, hoursUsed: 2 },
  { name: "TV", watts: 100, hoursUsed: 6 },
  { name: "Freezer", watts: 200, hoursUsed: 24 },
  { name: "Water Pump", watts: 750, hoursUsed: 2 },
];

function safe2(n: unknown): string {
  const num = typeof n === "number" ? n : Number(n);
  if (!Number.isFinite(num)) return "0.00";
  return num.toFixed(2);
}

function clampNonNegative(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, n);
}

function validateRow(row: ApplianceInput): RowErrors {
  const errors: RowErrors = {};
  if (!row.name || row.name.trim().length === 0) errors.name = "Required.";
  if (!Number.isFinite(row.watts) || row.watts < 0) errors.watts = "Must be ≥ 0.";
  if (!Number.isFinite(row.quantity) || row.quantity < 0) errors.quantity = "Must be ≥ 0.";
  if (!Number.isFinite(row.hoursUsed) || row.hoursUsed < 0) errors.hoursUsed = "Must be ≥ 0.";
  return errors;
}

export default function SolarLoadCalculator() {
  const [batteryType, setBatteryType] = useState<BatteryType>("Lithium");
  const [rows, setRows] = useState<ApplianceInput[]>(
    PRELOAD.map((r) => ({
      name: r.name,
      watts: r.watts,
      hoursUsed: r.hoursUsed,
      quantity: 0,
    }))
  );
  const [touched, setTouched] = useState<Record<number, Partial<Record<keyof ApplianceInput, boolean>>>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const calc = useCalculateSolarLoad();

  const errorsByRow = useMemo(() => rows.map(validateRow), [rows]);
  const hasAnyErrors = useMemo(
    () => errorsByRow.some((e) => Object.keys(e).length > 0),
    [errorsByRow]
  );

  const derivedItemsToBePowered = useMemo(() => {
    const items = rows.filter((r) => clampNonNegative(r.quantity) > 0).map((r) => r.name);
    return items.length ? items.join(", ") : "-";
  }, [rows]);

  function setRow(i: number, next: Partial<ApplianceInput>) {
    setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, ...next } : r)));
  }

  function markTouched(i: number, key: keyof ApplianceInput) {
    setTouched((prev) => ({
      ...prev,
      [i]: { ...(prev[i] || {}), [key]: true },
    }));
  }

  function shouldShowError(i: number, key: keyof ApplianceInput) {
    if (submitAttempted) return true;
    return Boolean(touched[i]?.[key]);
  }

  async function onCalculate() {
    setSubmitAttempted(true);

    // Normalize numeric fields
    const normalized: ApplianceInput[] = rows.map((r) => ({
      name: r.name,
      watts: clampNonNegative(r.watts),
      quantity: clampNonNegative(r.quantity),
      hoursUsed: clampNonNegative(r.hoursUsed),
    }));

    const payload = {
      batteryType,
      appliances: normalized,
    };

    const parsed = CalculateInputSchema.safeParse(payload);
    if (!parsed.success) {
      console.error("[Zod] client CalculateInputSchema invalid:", parsed.error.format());
      return;
    }

    await calc.mutateAsync(payload);
  }

  const batteryTypeValid = BatteryTypeSchema.safeParse(batteryType).success;

  return (
    <AppShell>
      <div className="animate-float-in">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/60 backdrop-blur px-3 py-1.5 text-xs text-muted-foreground shadow-sm shadow-black/5">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Mobile-first calculator • responsive table → cards
            </div>
            <h2 className="mt-4 text-3xl sm:text-4xl leading-[1.05]">
              Household Items
            </h2>
            <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
              Enter the power ratings and usage details for your household appliances below.
            </p>
          </div>

          <div className="w-full lg:w-[320px]">
            <Field
              label="Battery Type"
              hint="Affects battery sizing"
              error={!batteryTypeValid ? "Choose a battery type." : null}
              data-testid="battery-type-field"
            >
              <Select
                value={batteryType}
                onValueChange={(v) => setBatteryType(v as BatteryType)}
              >
                <SelectTrigger
                  className={cn(
                    "focus-ring w-full rounded-xl border-2 bg-background/70 shadow-sm shadow-black/5",
                    "transition-all duration-200 hover:border-border/80"
                  )}
                  data-testid="battery-type-select"
                >
                  <SelectValue placeholder="Select battery type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Lithium">Lithium</SelectItem>
                  <SelectItem value="AGM">AGM</SelectItem>
                  <SelectItem value="Lead Acid">Lead Acid</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6">
          <Card className="relative overflow-hidden rounded-3xl border-border/60 bg-card/65 backdrop-blur p-4 sm:p-6 lift">
            <div className="grain absolute inset-0" />
            <div className="relative">
              {/* Desktop / tablet table */}
              <div className="hidden md:block">
                <div className="grid grid-cols-12 gap-3 px-3 pb-3">
                  <div className="col-span-5 text-xs font-semibold text-muted-foreground">
                    Appliance
                  </div>
                  <div className="col-span-2 text-xs font-semibold text-muted-foreground">
                    Watts (W)
                  </div>
                  <div className="col-span-2 text-xs font-semibold text-muted-foreground">
                    Quantity
                  </div>
                  <div className="col-span-3 text-xs font-semibold text-muted-foreground">
                    Hours Used
                  </div>
                </div>

                <div className="space-y-3">
                  {rows.map((r, i) => {
                    const e = errorsByRow[i];
                    return (
                      <div
                        key={`${r.name}-${i}`}
                        className={cn(
                          "rounded-2xl border border-border/60 bg-background/55 backdrop-blur px-3 py-3 shadow-sm shadow-black/5",
                          "transition-all duration-200 hover:shadow-md hover:shadow-black/10 hover:-translate-y-[1px]"
                        )}
                      >
                        <div className="grid grid-cols-12 gap-3 items-start">
                          <div className="col-span-5">
                            <Field
                              label="Appliance"
                              error={shouldShowError(i, "name") ? e.name : null}
                              className="space-y-1"
                            >
                              <input
                                data-testid={`appliance-name-${i}`}
                                value={r.name}
                                onChange={(ev) => setRow(i, { name: ev.target.value })}
                                onBlur={() => markTouched(i, "name")}
                                className={cn(
                                  "focus-ring w-full rounded-xl px-3 py-2.5 text-sm bg-background/70 border-2 shadow-sm shadow-black/5",
                                  "placeholder:text-muted-foreground/70 transition-all duration-200",
                                  "hover:border-border/80 focus:bg-background",
                                  shouldShowError(i, "name") && e.name
                                    ? "border-destructive/70 focus-visible:ring-destructive/15 focus-visible:border-destructive"
                                    : "border-border/70"
                                )}
                                placeholder="e.g., Light Bulb"
                              />
                            </Field>
                          </div>

                          <div className="col-span-2">
                            <Field
                              label="Watts"
                              error={shouldShowError(i, "watts") ? e.watts : null}
                              className="space-y-1"
                            >
                              <NumberInput
                                data-testid={`appliance-watts-${i}`}
                                value={r.watts}
                                onChange={(n) => setRow(i, { watts: n === "" ? 0 : n })}
                                onBlur={() => markTouched(i, "watts")}
                                invalid={Boolean(shouldShowError(i, "watts") && e.watts)}
                                ariaLabel={`Watts for ${r.name}`}
                              />
                            </Field>
                          </div>

                          <div className="col-span-2">
                            <Field
                              label="Quantity"
                              error={shouldShowError(i, "quantity") ? e.quantity : null}
                              className="space-y-1"
                            >
                              <NumberInput
                                data-testid={`appliance-quantity-${i}`}
                                value={r.quantity}
                                onChange={(n) => setRow(i, { quantity: n === "" ? 0 : n })}
                                onBlur={() => markTouched(i, "quantity")}
                                invalid={Boolean(shouldShowError(i, "quantity") && e.quantity)}
                                ariaLabel={`Quantity for ${r.name}`}
                                step={1}
                                inputMode="numeric"
                              />
                            </Field>
                          </div>

                          <div className="col-span-3">
                            <Field
                              label="Hours Used"
                              error={shouldShowError(i, "hoursUsed") ? e.hoursUsed : null}
                              className="space-y-1"
                            >
                              <NumberInput
                                data-testid={`appliance-hours-${i}`}
                                value={r.hoursUsed}
                                onChange={(n) => setRow(i, { hoursUsed: n === "" ? 0 : n })}
                                onBlur={() => markTouched(i, "hoursUsed")}
                                invalid={Boolean(shouldShowError(i, "hoursUsed") && e.hoursUsed)}
                                ariaLabel={`Hours used for ${r.name}`}
                              />
                            </Field>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Mobile stacked cards */}
              <div className="md:hidden space-y-4">
                {rows.map((r, i) => {
                  const e = errorsByRow[i];
                  return (
                    <div
                      key={`${r.name}-${i}`}
                      className={cn(
                        "rounded-3xl border border-border/60 bg-background/55 backdrop-blur p-4 shadow-sm shadow-black/5",
                        "transition-all duration-200 hover:shadow-md hover:shadow-black/10"
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-muted-foreground">
                            Appliance
                          </div>
                          <div className="mt-1 text-base font-bold tracking-tight truncate">
                            {r.name || "Untitled"}
                          </div>
                        </div>
                        <div className="rounded-2xl border border-border/60 bg-card/70 px-2.5 py-1 text-[11px] text-muted-foreground">
                          Row {i + 1}
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-3">
                        <Field
                          label="Appliance"
                          error={shouldShowError(i, "name") ? e.name : null}
                        >
                          <input
                            data-testid={`appliance-name-${i}`}
                            value={r.name}
                            onChange={(ev) => setRow(i, { name: ev.target.value })}
                            onBlur={() => markTouched(i, "name")}
                            className={cn(
                              "focus-ring w-full rounded-xl px-3 py-2.5 text-sm bg-background/70 border-2 shadow-sm shadow-black/5",
                              "placeholder:text-muted-foreground/70 transition-all duration-200",
                              "hover:border-border/80 focus:bg-background",
                              shouldShowError(i, "name") && e.name
                                ? "border-destructive/70 focus-visible:ring-destructive/15 focus-visible:border-destructive"
                                : "border-border/70"
                            )}
                            placeholder="e.g., Light Bulb"
                          />
                        </Field>

                        <div className="grid grid-cols-2 gap-3">
                          <Field
                            label="Watts (W)"
                            error={shouldShowError(i, "watts") ? e.watts : null}
                          >
                            <NumberInput
                              data-testid={`appliance-watts-${i}`}
                              value={r.watts}
                              onChange={(n) => setRow(i, { watts: n === "" ? 0 : n })}
                              onBlur={() => markTouched(i, "watts")}
                              invalid={Boolean(shouldShowError(i, "watts") && e.watts)}
                              ariaLabel={`Watts for ${r.name}`}
                            />
                          </Field>

                          <Field
                            label="Quantity"
                            error={shouldShowError(i, "quantity") ? e.quantity : null}
                          >
                            <NumberInput
                              data-testid={`appliance-quantity-${i}`}
                              value={r.quantity}
                              onChange={(n) => setRow(i, { quantity: n === "" ? 0 : n })}
                              onBlur={() => markTouched(i, "quantity")}
                              invalid={Boolean(shouldShowError(i, "quantity") && e.quantity)}
                              ariaLabel={`Quantity for ${r.name}`}
                              step={1}
                              inputMode="numeric"
                            />
                          </Field>
                        </div>

                        <Field
                          label="Hours Used"
                          error={shouldShowError(i, "hoursUsed") ? e.hoursUsed : null}
                        >
                          <NumberInput
                            data-testid={`appliance-hours-${i}`}
                            value={r.hoursUsed}
                            onChange={(n) => setRow(i, { hoursUsed: n === "" ? 0 : n })}
                            onBlur={() => markTouched(i, "hoursUsed")}
                            invalid={Boolean(shouldShowError(i, "hoursUsed") && e.hoursUsed)}
                            ariaLabel={`Hours used for ${r.name}`}
                          />
                        </Field>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 sm:mt-7 flex flex-col gap-3">
                <Button
                  data-testid="calculate-button"
                  onClick={onCalculate}
                  disabled={calc.isPending || hasAnyErrors || !batteryTypeValid}
                  className={cn(
                    "w-full h-12 rounded-2xl font-semibold",
                    "bg-gradient-to-r from-primary to-primary/85 text-primary-foreground",
                    "shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5",
                    "active:translate-y-0 active:shadow-md",
                    "disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none",
                    "transition-all duration-200 ease-out"
                  )}
                >
                  <span className="inline-flex items-center gap-2">
                    <Calculator className="h-4.5 w-4.5" />
                    {calc.isPending ? "Calculating..." : "Calculate"}
                  </span>
                </Button>

                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <div className="text-xs text-muted-foreground">
                    We only submit non-negative values. Quantity 0 means “exclude item”.
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Items selected: <span className="font-semibold text-foreground">{derivedItemsToBePowered}</span>
                  </div>
                </div>

                {calc.isError ? (
                  <div className="rounded-2xl border border-destructive/30 bg-destructive/8 p-4 text-sm text-foreground">
                    <div className="font-semibold">Couldn’t calculate</div>
                    <div className="mt-1 text-muted-foreground">
                      {calc.error instanceof Error ? calc.error.message : "Unknown error"}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </Card>

          {calc.data ? (
            <Card className="rounded-3xl border-border/60 bg-card/65 backdrop-blur p-4 sm:p-6 lift-lg">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl sm:text-2xl">Results</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    A quick, readable summary you can screenshot or share.
                  </p>
                </div>
                <div className="hidden sm:flex items-center gap-2 rounded-2xl border border-border/60 bg-secondary/50 px-3 py-2 text-xs text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-accent" />
                  Calculated
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3">
                <ResultLine
                  data-testid="result-items"
                  icon={<CircuitBoard className="h-4 w-4" />}
                  label="Items to be powered:"
                  value={(() => {
                    const items = rows.filter((r) => clampNonNegative(r.quantity) > 0).map((r) => r.name);
                    return items.length ? items.join(", ") : "-";
                  })()}
                  tone="default"
                />

                <ResultLine
                  data-testid="result-total-wh"
                  icon={<Sparkles className="h-4 w-4" />}
                  label="Total Watt-Hours (including surge):"
                  value={`${safe2(calc.data.totalWhIncludingSurge)} Wh.`}
                  tone="primary"
                />

                <ResultLine
                  data-testid="result-inverter"
                  icon={<Calculator className="h-4 w-4" />}
                  label="Recommended Inverter:"
                  value={`${Number.isFinite(calc.data.recommendedInverterKVA) ? calc.data.recommendedInverterKVA : 0}kVA.`}
                  tone="primary"
                />

                <ResultLine
                  data-testid="result-batteries"
                  icon={<CircuitBoard className="h-4 w-4" />}
                  label="Recommended Batteries:"
                  value={`${Number.isFinite(calc.data.batteryCount) ? calc.data.batteryCount : 0} pcs of ${calc.data.batteryType} Batteries.`}
                  tone="accent"
                />

                <ResultLine
                  data-testid="result-panels"
                  icon={<PanelTop className="h-4 w-4" />}
                  label="Recommended Panels:"
                  value={`${Number.isFinite(calc.data.panelCount) ? calc.data.panelCount : 0} pcs of 400W panels.`}
                  tone="accent"
                />
              </div>
            </Card>
          ) : null}
        </div>
      </div>
    </AppShell>
  );
}
