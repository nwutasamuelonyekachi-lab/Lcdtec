import { cn } from "@/lib/utils";

export function NumberInput({
  value,
  onChange,
  placeholder,
  min = 0,
  step = "any",
  inputMode = "decimal",
  className,
  "data-testid": dataTestId,
  ariaLabel,
  invalid,
  ...props
}: {
  value: number | "";
  onChange: (next: number | "") => void;
  placeholder?: string;
  min?: number;
  step?: number | "any";
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  className?: string;
  "data-testid"?: string;
  ariaLabel?: string;
  invalid?: boolean;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      data-testid={dataTestId}
      aria-label={ariaLabel}
      inputMode={inputMode}
      type="number"
      step={step}
      min={min}
      value={value}
      onChange={(e) => {
        const raw = e.target.value;
        if (raw === "") return onChange("");
        const n = Number(raw);
        onChange(Number.isFinite(n) ? n : "");
      }}
      className={cn(
        "focus-ring w-full rounded-xl px-3 py-2.5 text-sm bg-background/70 border-2 shadow-sm shadow-black/5",
        "placeholder:text-muted-foreground/70 transition-all duration-200",
        "hover:border-border/80 focus:bg-background",
        invalid ? "border-destructive/70 focus-visible:ring-destructive/15 focus-visible:border-destructive" : "border-border/70",
        className
      )}
      placeholder={placeholder}
      {...props}
    />
  );
}
