import { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Field({
  label,
  hint,
  error,
  children,
  className,
  "data-testid": dataTestId,
}: {
  label: string;
  hint?: string;
  error?: string | null;
  children: ReactNode;
  className?: string;
  "data-testid"?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)} data-testid={dataTestId}>
      <div className="flex items-baseline justify-between gap-3">
        <div className="text-sm font-semibold text-foreground">{label}</div>
        {hint ? <div className="text-xs text-muted-foreground">{hint}</div> : null}
      </div>
      {children}
      <div className="min-h-[1.1rem]">
        {error ? (
          <p className="text-xs font-medium text-destructive">{error}</p>
        ) : (
          <p className="text-[11px] text-muted-foreground/80"> </p>
        )}
      </div>
    </div>
  );
}
