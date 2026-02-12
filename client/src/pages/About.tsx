import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Link } from "wouter";
import { ArrowLeft, Battery, PlugZap, SunMedium } from "lucide-react";

export default function About() {
  return (
    <AppShell className="py-8 sm:py-12">
      <div className="animate-float-in">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl sm:text-4xl leading-[1.05]">How it works</h2>
            <p className="mt-3 text-sm sm:text-base text-muted-foreground max-w-2xl">
              Enter your appliances, their wattage, quantity, and daily hours used. Then pick a battery chemistry.
              We’ll estimate inverter size, battery count, and 400W panel count.
            </p>
          </div>
          <Link
            href="/"
            className="focus-ring inline-flex items-center gap-2 rounded-2xl border border-border/60 bg-card/70 px-4 py-2.5 text-sm font-semibold shadow-sm shadow-black/5 transition-all duration-200 hover:bg-secondary/70 hover:-translate-y-0.5"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="rounded-3xl border-border/60 bg-card/65 backdrop-blur p-5 shadow-lg shadow-black/5">
            <div className="h-10 w-10 rounded-2xl bg-primary/10 border border-primary/20 grid place-items-center text-primary shadow-sm shadow-black/5">
              <PlugZap className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-xl">Load basics</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Total energy is driven by <span className="font-semibold text-foreground">Watts × Quantity × Hours</span>.
              Set quantity to 0 to ignore an item.
            </p>
          </Card>

          <Card className="rounded-3xl border-border/60 bg-card/65 backdrop-blur p-5 shadow-lg shadow-black/5">
            <div className="h-10 w-10 rounded-2xl bg-accent/10 border border-accent/20 grid place-items-center text-accent shadow-sm shadow-black/5">
              <Battery className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-xl">Battery type matters</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Lithium can typically support deeper discharge and better efficiency; AGM and Lead Acid often require more
              capacity for the same usable energy.
            </p>
          </Card>

          <Card className="rounded-3xl border-border/60 bg-card/65 backdrop-blur p-5 shadow-lg shadow-black/5">
            <div className="h-10 w-10 rounded-2xl bg-secondary/70 border border-border/60 grid place-items-center text-foreground shadow-sm shadow-black/5">
              <SunMedium className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-xl">Panels & inverter</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              We provide a recommended inverter rating and 400W panel count. Real-world setups also consider surge,
              location, shading, and system losses.
            </p>
          </Card>
        </div>

        <Card className="mt-6 rounded-3xl border-border/60 bg-card/65 backdrop-blur p-5 shadow-lg shadow-black/5">
          <h3 className="text-xl">Practical notes</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <span className="font-semibold text-foreground">No NaNs:</span> the UI clamps non-negative values and
              formats totals safely.
            </li>
            <li>
              <span className="font-semibold text-foreground">Mobile-first:</span> on small screens, the table becomes
              stacked cards with clear labels.
            </li>
            <li>
              <span className="font-semibold text-foreground">Fast iteration:</span> tweak quantities and hit Calculate
              again—no reloads.
            </li>
          </ul>
        </Card>
      </div>
    </AppShell>
  );
}
