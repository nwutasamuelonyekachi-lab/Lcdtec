import { cn } from "@/lib/utils";
import { ReactNode } from "react";

export function ResultLine({
  icon,
  label,
  value,
  tone = "default",
  "data-testid": dataTestId,
}: {
  icon?: ReactNode;
  label: string;
  value: ReactNode;
  tone?: "default" | "primary" | "accent";
  "data-testid"?: string;
}) {
  return (
    <div
      data-testid={dataTestId}
      className={cn(
        "flex items-start justify-between gap-4 rounded-2xl border border-border/60 bg-card/70 backdrop-blur p-4 sm:p-5",
        "shadow-sm shadow-black/5"
      )}
    >
      <div className="flex items-start gap-3 min-w-0">
        {icon ? (
          <div
            className={cn(
              "mt-0.5 h-9 w-9 rounded-xl grid place-items-center border shadow-sm",
              tone === "primary"
                ? "bg-primary/10 border-primary/20 text-primary"
                : tone === "accent"
                ? "bg-accent/10 border-accent/20 text-accent"
                : "bg-secondary/70 border-border/60 text-foreground"
            )}
          >
            {icon}
          </div>
        ) : null}
        <div className="min-w-0">
          <div className="text-sm font-semibold text-foreground">{label}</div>
          <div className="text-xs text-muted-foreground leading-relaxed"> </div>
        </div>
      </div>

      <div className="text-right">
        <div
          className={cn(
            "text-sm sm:text-base font-bold tracking-tight",
            tone === "primary" ? "text-primary" : tone === "accent" ? "text-accent" : "text-foreground"
          )}
        >
          {value}
        </div>
      </div>
    </div>
  );
}
