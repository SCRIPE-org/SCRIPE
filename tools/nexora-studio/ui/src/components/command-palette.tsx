"use client";

// ─── Command Palette ──────────────────────────────────────────────
// Full-featured command palette with search, navigation, and action execution
// Triggered by Ctrl+K or clicking the search bar

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Search, LayoutDashboard, Blocks, FolderTree, Play, Wand2, Terminal,
  Database, Container, KeyRound, Package, ShieldCheck, FlaskConical,
  Languages, Activity, Settings, ArrowRight, Zap, Command,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { engineApi } from "@/lib/engine-client";

interface PaletteItem {
  id: string;
  label: string;
  description?: string;
  icon: React.ElementType;
  category: "navigation" | "action" | "build" | "database" | "quality";
  action: () => void;
  keywords?: string[];
}

function usePaletteItems(): PaletteItem[] {
  const router = useRouter();

  return useMemo(() => [
    // ─── Navigation ────────────────────────────────────────
    { id: "nav-dashboard", label: "Dashboard", description: "Overview & health score", icon: LayoutDashboard, category: "navigation" as const, action: () => router.push("/"), keywords: ["home", "overview"] },
    { id: "nav-modules", label: "Modules", description: "Backend & frontend modules", icon: Blocks, category: "navigation" as const, action: () => router.push("/modules"), keywords: ["module", "create"] },
    { id: "nav-explorer", label: "Explorer", description: "Browse modules, permissions, endpoints", icon: FolderTree, category: "navigation" as const, action: () => router.push("/explorer"), keywords: ["browse", "search"] },
    { id: "nav-devserver", label: "Dev Server", description: "Start/stop development servers", icon: Play, category: "navigation" as const, action: () => router.push("/devserver"), keywords: ["dev", "start", "server"] },
    { id: "nav-generators", label: "Generators", description: "Code generators for events, specs, etc.", icon: Wand2, category: "navigation" as const, action: () => router.push("/generators"), keywords: ["generate", "scaffold", "create"] },
    { id: "nav-terminal", label: "Terminal", description: "Embedded terminal", icon: Terminal, category: "navigation" as const, action: () => router.push("/terminal"), keywords: ["console", "shell", "cmd"] },
    { id: "nav-database", label: "Database", description: "Migrations, seeding, backups", icon: Database, category: "navigation" as const, action: () => router.push("/database"), keywords: ["migration", "seed", "backup"] },
    { id: "nav-docker", label: "Docker", description: "Container management", icon: Container, category: "navigation" as const, action: () => router.push("/docker"), keywords: ["container", "compose"] },
    { id: "nav-environment", label: "Environment", description: "Config & environment variables", icon: KeyRound, category: "navigation" as const, action: () => router.push("/environment"), keywords: ["env", "config", "settings"] },
    { id: "nav-packages", label: "Packages", description: "npm & NuGet package management", icon: Package, category: "navigation" as const, action: () => router.push("/packages"), keywords: ["npm", "nuget", "dependency"] },
    { id: "nav-quality", label: "Quality", description: "Lint, format, build checks", icon: ShieldCheck, category: "navigation" as const, action: () => router.push("/quality"), keywords: ["lint", "format", "build"] },
    { id: "nav-testing", label: "Testing", description: "Unit, integration, E2E tests", icon: FlaskConical, category: "navigation" as const, action: () => router.push("/testing"), keywords: ["test", "e2e", "playwright"] },
    { id: "nav-localization", label: "Localization", description: "i18n key validation & sync", icon: Languages, category: "navigation" as const, action: () => router.push("/localization"), keywords: ["locale", "translate", "i18n"] },
    { id: "nav-monitoring", label: "Monitoring", description: "Health, logs, observability", icon: Activity, category: "navigation" as const, action: () => router.push("/monitoring"), keywords: ["health", "logs", "observe"] },
    { id: "nav-settings", label: "Settings", description: "Shortcuts, diagnostics, utilities", icon: Settings, category: "navigation" as const, action: () => router.push("/settings"), keywords: ["shortcut", "utility", "diagnose"] },

    // ─── Build Actions ────────────────────────────────────
    { id: "act-build-all", label: "Build All", description: "Build backend + frontend", icon: Zap, category: "build" as const, action: () => { engineApi.buildAll().catch(() => {}); toast.success("Build All started"); router.push("/terminal"); }, keywords: ["compile"] },
    { id: "act-build-backend", label: "Build Backend", description: "dotnet build", icon: Zap, category: "build" as const, action: () => { engineApi.buildBackend().catch(() => {}); toast.success("Backend build started"); router.push("/terminal"); }, keywords: ["dotnet"] },
    { id: "act-build-frontend", label: "Build Frontend", description: "pnpm run build", icon: Zap, category: "build" as const, action: () => { engineApi.buildFrontend().catch(() => {}); toast.success("Frontend build started"); router.push("/terminal"); }, keywords: ["next", "pnpm"] },
    { id: "act-build-cli", label: "Build CLI", description: "Rebuild nexora-cli", icon: Zap, category: "build" as const, action: () => { engineApi.buildCli().catch(() => {}); toast.success("CLI build started"); router.push("/terminal"); }, keywords: ["cli"] },

    // ─── Dev Actions ──────────────────────────────────────
    { id: "act-dev-all", label: "Dev All", description: "Start both dev servers", icon: Play, category: "action" as const, action: () => { engineApi.devAll().catch(() => {}); toast.success("Dev servers starting"); router.push("/terminal"); }, keywords: ["start", "dev"] },
    { id: "act-dev-frontend", label: "Dev Frontend", description: "Start Next.js dev server", icon: Play, category: "action" as const, action: () => { engineApi.devFrontend().catch(() => {}); toast.success("Frontend dev starting"); router.push("/terminal"); } },
    { id: "act-dev-backend", label: "Dev Backend", description: "Start .NET dev server", icon: Play, category: "action" as const, action: () => { engineApi.devBackend().catch(() => {}); toast.success("Backend dev starting"); router.push("/terminal"); } },

    // ─── Quality Actions ──────────────────────────────────
    { id: "act-lint", label: "Lint", description: "ESLint + dotnet format", icon: ShieldCheck, category: "quality" as const, action: () => { engineApi.lint({}).catch(() => {}); toast.success("Lint started"); router.push("/terminal"); }, keywords: ["eslint"] },
    { id: "act-lint-fix", label: "Lint + Fix", description: "Auto-fix lint issues", icon: ShieldCheck, category: "quality" as const, action: () => { engineApi.lint({ fix: true }).catch(() => {}); toast.success("Lint + Fix started"); router.push("/terminal"); } },
    { id: "act-format", label: "Format", description: "Prettier + dotnet format", icon: ShieldCheck, category: "quality" as const, action: () => { engineApi.format().catch(() => {}); toast.success("Format started"); router.push("/terminal"); } },
    { id: "act-check", label: "Full Check", description: "lint + format + build + test", icon: ShieldCheck, category: "quality" as const, action: () => { engineApi.check().catch(() => {}); toast.success("Full check started"); router.push("/terminal"); }, keywords: ["verify", "validate"] },
    { id: "act-doctor", label: "Doctor", description: "Prerequisite check", icon: ShieldCheck, category: "quality" as const, action: () => { engineApi.doctor().catch(() => {}); toast.success("Doctor started"); router.push("/terminal"); } },

    // ─── Database Actions ─────────────────────────────────
    { id: "act-seed", label: "Seed Database", description: "Run production seeders", icon: Database, category: "database" as const, action: () => { engineApi.seed().catch(() => {}); toast.success("Seeding started"); router.push("/terminal"); }, keywords: ["data"] },
    { id: "act-migrate", label: "Update Database", description: "Apply pending migrations", icon: Database, category: "database" as const, action: () => { engineApi.updateDatabase(undefined, true).catch(() => {}); toast.success("Migrations started"); router.push("/terminal"); }, keywords: ["migration"] },

    // ─── Misc Actions ─────────────────────────────────────
    { id: "act-install", label: "Install Dependencies", description: "pnpm install + dotnet restore", icon: Package, category: "action" as const, action: () => { engineApi.install().catch(() => {}); toast.success("Installing dependencies"); router.push("/terminal"); }, keywords: ["npm", "restore"] },
    { id: "act-restore", label: "Restore Dependencies", description: "dotnet restore + pnpm install", icon: Package, category: "action" as const, action: () => { engineApi.restore().catch(() => {}); toast.success("Restoring dependencies"); router.push("/terminal"); }, keywords: ["restore", "nuget"] },
    { id: "act-clean", label: "Clean Project", description: "Remove bin/ obj/ .next/", icon: Settings, category: "action" as const, action: () => { engineApi.clean({}).catch(() => {}); toast.success("Cleaning project"); router.push("/terminal"); }, keywords: ["clear", "reset"] },
    { id: "act-clean-deep", label: "Deep Clean", description: "Also remove node_modules", icon: Settings, category: "action" as const, action: () => { engineApi.clean({ deep: true }).catch(() => {}); toast.success("Deep clean started"); router.push("/terminal"); }, keywords: ["nuke", "purge"] },
    { id: "act-test", label: "Run Tests", description: "All test suites", icon: FlaskConical, category: "action" as const, action: () => { engineApi.runTests({}).catch(() => {}); toast.success("Tests started"); router.push("/terminal"); }, keywords: ["test", "jest"] },
    { id: "act-validate-locales", label: "Validate Locales", description: "Check EN↔AR key parity", icon: Languages, category: "action" as const, action: () => { engineApi.validateLocales({}).catch(() => {}); toast.success("Locale validation started"); router.push("/terminal"); }, keywords: ["i18n", "locale"] },
    { id: "act-audit", label: "Security Audit", description: "pnpm audit + dotnet vulnerable", icon: ShieldCheck, category: "quality" as const, action: () => { engineApi.audit({}).catch(() => {}); toast.success("Security audit started"); router.push("/terminal"); }, keywords: ["vulnerability", "scan"] },
    { id: "act-analyze", label: "Analyze Bundle", description: "Frontend bundle size analysis", icon: Zap, category: "quality" as const, action: () => { engineApi.analyze("frontend").catch(() => {}); toast.success("Bundle analysis started"); router.push("/terminal"); }, keywords: ["bundle", "size", "webpack"] },
    { id: "act-storybook", label: "Storybook", description: "Start component explorer", icon: Play, category: "action" as const, action: () => { engineApi.storybook({}).catch(() => {}); toast.success("Storybook starting"); router.push("/terminal"); }, keywords: ["component", "ui"] },
    { id: "act-docker-up", label: "Docker Up", description: "Start compose services", icon: Container, category: "action" as const, action: () => { engineApi.dockerAction("up").catch(() => {}); toast.success("Docker up"); router.push("/terminal"); }, keywords: ["container", "compose", "start"] },
    { id: "act-docker-down", label: "Docker Down", description: "Stop compose services", icon: Container, category: "action" as const, action: () => { engineApi.dockerAction("down").catch(() => {}); toast.success("Docker down"); router.push("/terminal"); }, keywords: ["container", "stop"] },
    { id: "act-docker-status", label: "Docker Status", description: "Container health table", icon: Container, category: "action" as const, action: () => { engineApi.dockerAction("status").catch(() => {}); toast.success("Fetching status"); router.push("/terminal"); }, keywords: ["container", "health"] },
    { id: "act-secrets", label: "Generate Secrets", description: "JWT + AES + Refresh keys", icon: KeyRound, category: "action" as const, action: () => { engineApi.generateSecrets({}).catch(() => {}); toast.success("Secrets generated"); router.push("/terminal"); }, keywords: ["jwt", "encryption"] },
    { id: "act-health", label: "Health Check", description: "Check /health endpoint", icon: Activity, category: "action" as const, action: () => { engineApi.healthCheck({}).catch(() => {}); toast.success("Health check started"); router.push("/terminal"); }, keywords: ["liveness", "readiness"] },
    { id: "act-logs", label: "View Logs", description: "Tail backend Serilog logs", icon: Activity, category: "action" as const, action: () => { engineApi.viewLogs({ target: "backend" }).catch(() => {}); toast.success("Fetching logs"); router.push("/terminal"); }, keywords: ["serilog", "tail"] },
    { id: "act-outdated", label: "Outdated Packages", description: "Check for updates", icon: Package, category: "action" as const, action: () => { engineApi.outdatedPackages().catch(() => {}); toast.success("Checking outdated"); router.push("/terminal"); }, keywords: ["upgrade", "update"] },
    { id: "act-info", label: "Platform Info", description: "nexora info dashboard", icon: Settings, category: "action" as const, action: () => { engineApi.getInfo().catch(() => {}); toast.success("Fetching info"); router.push("/terminal"); }, keywords: ["version", "platform"] },
    { id: "act-release", label: "Release Patch", description: "Bump patch version + changelog", icon: ArrowRight, category: "action" as const, action: () => { engineApi.release({ level: "patch" }).catch(() => {}); toast.success("Release started"); router.push("/terminal"); }, keywords: ["version", "bump", "changelog"] },
    { id: "act-rebrand", label: "Rebrand (Dry Run)", description: "Preview rebranding changes", icon: Wand2, category: "action" as const, action: () => { engineApi.rebrand("NewBrand", { dryRun: true }).catch(() => {}); toast.success("Rebrand preview started"); router.push("/terminal"); }, keywords: ["rename", "brand"] },
  ], [router]);
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const items = usePaletteItems();

  // Filter items by query
  const filtered = useMemo(() => {
    if (!query.trim()) return items;
    const q = query.toLowerCase().trim();
    return items.filter((item) => {
      const searchable = [item.label, item.description, ...(item.keywords ?? [])].join(" ").toLowerCase();
      return searchable.includes(q);
    });
  }, [items, query]);

  // Group filtered items by category
  const grouped = useMemo(() => {
    const groups: Record<string, PaletteItem[]> = {};
    for (const item of filtered) {
      const cat = item.category;
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    }
    return groups;
  }, [filtered]);

  const categoryLabels: Record<string, string> = {
    navigation: "Navigation",
    action: "Actions",
    build: "Build",
    database: "Database",
    quality: "Quality & Lint",
  };

  // Open/close handlers
  const openPalette = useCallback(() => {
    setOpen(true);
    setQuery("");
    setSelectedIndex(0);
    setTimeout(() => inputRef.current?.focus(), 50);
  }, []);

  const closePalette = useCallback(() => {
    setOpen(false);
    setQuery("");
    setSelectedIndex(0);
  }, []);

  // Global Ctrl+K listener
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        if (open) closePalette();
        else openPalette();
      }
      if (e.key === "Escape" && open) {
        e.preventDefault();
        closePalette();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, openPalette, closePalette]);

  // Arrow key navigation
  const handleInputKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[selectedIndex]) {
        filtered[selectedIndex].action();
        closePalette();
      }
    }
  }, [filtered, selectedIndex, closePalette]);

  // Scroll selected item into view
  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-index="${selectedIndex}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex]);

  // Reset index when query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Expose openPalette globally for the header search button
  useEffect(() => {
    (window as any).__openCommandPalette = openPalette;
    return () => { delete (window as any).__openCommandPalette; };
  }, [openPalette]);

  if (!open) return null;

  let flatIndex = 0;

  return (
    <AnimatePresence>
      {/* Backdrop */}
      <motion.div
        key="palette-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
        onClick={closePalette}
      />

      {/* Palette */}
      <motion.div
        key="palette-content"
        initial={{ opacity: 0, scale: 0.95, y: -20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: -20 }}
        transition={{ duration: 0.15 }}
        className="fixed left-1/2 top-[15%] -translate-x-1/2 z-50 w-full max-w-xl"
      >
        <div className="rounded-2xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] shadow-2xl overflow-hidden">
          {/* Search Input */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-[rgb(var(--border-subtle))]">
            <Search className="w-4 h-4 text-[rgb(var(--text-muted))] shrink-0" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Type a command or search..."
              className="flex-1 bg-transparent text-sm text-[rgb(var(--text-primary))] placeholder:text-[rgb(var(--text-muted))] outline-none"
              data-search-input
            />
            <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[rgb(var(--bg-surface-hover))] border border-[rgb(var(--border-subtle))] text-[rgb(var(--text-muted))]">
              ESC
            </kbd>
          </div>

          {/* Results */}
          <div ref={listRef} className="max-h-[400px] overflow-y-auto py-2">
            {filtered.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-[rgb(var(--text-muted))]">
                No commands found for &ldquo;{query}&rdquo;
              </div>
            ) : (
              Object.entries(grouped).map(([category, categoryItems]) => (
                <div key={category}>
                  <div className="px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[rgb(var(--text-muted))]">
                    {categoryLabels[category] ?? category}
                  </div>
                  {categoryItems.map((item) => {
                    const currentIndex = flatIndex++;
                    const isSelected = currentIndex === selectedIndex;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        data-index={currentIndex}
                        onClick={() => { item.action(); closePalette(); }}
                        onMouseEnter={() => setSelectedIndex(currentIndex)}
                        className={cn(
                          "flex items-center gap-3 w-full px-4 py-2.5 text-left transition-colors",
                          isSelected
                            ? "bg-blue-500/10 text-blue-400"
                            : "text-[rgb(var(--text-secondary))] hover:bg-[rgb(var(--bg-surface-hover))]"
                        )}
                      >
                        <Icon className={cn("w-4 h-4 shrink-0", isSelected ? "text-blue-400" : "text-[rgb(var(--text-muted))]")} />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium truncate">{item.label}</div>
                          {item.description && (
                            <div className="text-xs text-[rgb(var(--text-muted))] truncate">{item.description}</div>
                          )}
                        </div>
                        {isSelected && <ArrowRight className="w-3.5 h-3.5 text-blue-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-4 py-2 border-t border-[rgb(var(--border-subtle))] text-[10px] text-[rgb(var(--text-muted))]">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 rounded bg-[rgb(var(--bg-surface-hover))] border border-[rgb(var(--border-subtle))] font-mono">↑↓</kbd>
                navigate
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 rounded bg-[rgb(var(--bg-surface-hover))] border border-[rgb(var(--border-subtle))] font-mono">↵</kbd>
                select
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 rounded bg-[rgb(var(--bg-surface-hover))] border border-[rgb(var(--border-subtle))] font-mono">esc</kbd>
                close
              </span>
            </div>
            <span>{filtered.length} commands</span>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
