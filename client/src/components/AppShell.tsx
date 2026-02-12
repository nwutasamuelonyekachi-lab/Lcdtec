import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Link, useLocation } from "wouter";
import { Bolt, Calculator, SunMedium } from "lucide-react";

import lcotecLogo from "@assets/Image_(1)_1770922342291.png";

function BrandMark() {
  return (
    <div className="relative h-10 px-2 rounded-xl bg-background/50 border border-border/40 shadow-sm shadow-black/5 flex items-center justify-center overflow-hidden">
      <div className="grain absolute inset-0" />
      <img src={lcotecLogo} alt="LCOTEC Logo" className="relative h-6 w-auto object-contain" />
    </div>
  );
}

function TopNav() {
  const [location] = useLocation();
  const active = (href: string) => location === href;

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/75 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <BrandMark />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold tracking-tight leading-none uppercase text-[#1C0269]">LCOTEC</h1>
                <span className="hidden sm:inline-flex items-center rounded-full border border-border/60 bg-card/70 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                  Solar Load Calculator
                </span>
              </div>
            </div>
          </div>

          <nav className="flex items-center gap-2">
            <Link
              href="/"
              className={cn(
                "focus-ring inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-200",
                active("/")
                  ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20"
                  : "text-foreground/80 hover:text-foreground hover:bg-secondary/70"
              )}
            >
              <Calculator className="h-4 w-4" />
              <span className="hidden sm:inline">Calculator</span>
            </Link>

            <Link
              href="/about"
              className={cn(
                "focus-ring inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-200",
                active("/about")
                  ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20"
                  : "text-foreground/80 hover:text-foreground hover:bg-secondary/70"
              )}
            >
              <Bolt className="h-4 w-4" />
              <span className="hidden sm:inline">How it works</span>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-10 border-t border-border/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">LCOTEC</span> — sized for real life, built with
            crisp UX.
          </div>
          <div className="text-xs text-muted-foreground">
            Tip: Start with essentials, then iterate. Oversizing is expensive; undersizing is frustrating.
          </div>
        </div>
      </div>
    </footer>
  );
}

export function AppShell({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className="min-h-screen page-shell grid-noise">
      <TopNav />
      <main className={cn("max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10", className)}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
