import { lazy, Suspense, useState } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";

const DataGridPattern = lazy(() =>
  import("@/components/examples/c-data-grid-9").then((module) => ({ default: module.Pattern }))
);
const FiltersPattern = lazy(() =>
  import("@/components/examples/c-filters-5").then((module) => ({ default: module.Pattern }))
);

type View = "grid" | "filters";

export default function App() {
  const [view, setView] = useState<View>("grid");

  return (
    <TooltipProvider>
      <main className="min-h-screen bg-background text-foreground">
        <header className="border-b bg-card">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">MyComind · Reusable UI</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight">Component Foundry</h1>
              <p className="mt-1 text-sm text-muted-foreground">Imported ReUI components — isolated evaluation sandbox</p>
            </div>
            <div className="flex gap-2">
              <button className={view === "grid" ? "rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground" : "rounded-md border px-4 py-2 text-sm"} onClick={() => setView("grid")}>Advanced Data Grid</button>
              <button className={view === "filters" ? "rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground" : "rounded-md border px-4 py-2 text-sm"} onClick={() => setView("filters")}>Advanced Filters</button>
            </div>
          </div>
        </header>
        <section className="mx-auto max-w-7xl px-5 py-8">
          <div className="mb-5 rounded-lg border bg-card p-4">
            <p className="text-sm font-medium">Source: ReUI · MIT</p>
            <p className="mt-1 text-sm text-muted-foreground">Base UI / Nova. This is an evaluation sandbox, not the production MyComind component package.</p>
          </div>
          <Suspense fallback={<div className="rounded-lg border bg-card p-8 text-sm text-muted-foreground">Loading component example…</div>}>
            {view === "grid" ? <DataGridPattern /> : <FiltersPattern />}
          </Suspense>
        </section>
      </main>
    </TooltipProvider>
  );
}
