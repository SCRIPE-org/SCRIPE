"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck, Wand2, FileCode, Stethoscope, CheckSquare, WifiOff,
  FlaskConical, BookOpen, Braces, Trash2, GitCompare, SearchCode, BarChart3, Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { engineApi, getEnginePort, type ModuleInfo } from "@/lib/engine-client";
import { useEngine } from "@/hooks/use-engine";
import { useRunCommand } from "@/hooks/use-run-command";
import { useEffect, useCallback } from "react";

function QualityAction({ icon: Icon, title, description, accent, delay = 0, onClick, disabled = false }: {
  icon: any; title: string; description: string; accent: string; delay?: number; onClick: () => void; disabled?: boolean;
}) {
  return (
    <motion.button initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }} whileHover={disabled ? {} : { y: -2 }}
      onClick={onClick} disabled={disabled}
      className={cn(
        "glass-card p-5 text-left w-full flex items-start gap-4 transition-all",
        disabled ? "opacity-50 cursor-not-allowed" : "hover:border-[rgb(var(--accent-primary))]"
      )}>
      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", accent)}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div>
        <h3 className="text-sm font-semibold text-[rgb(var(--text-primary))]">{title}</h3>
        <p className="text-xs text-[rgb(var(--text-muted))] mt-0.5">{description}</p>
      </div>
    </motion.button>
  );
}

export default function QualityPage() {
  const { connected, enginePort } = useEngine({ pollInterval: 10_000 });
  const { run } = useRunCommand();
  const [modules, setModules] = useState<ModuleInfo[]>([]);
  const [diagModule, setDiagModule] = useState("");
  const [diffSince, setDiffSince] = useState("7d");

  const fetchModules = useCallback(async () => {
    try {
      const mods = await engineApi.getModules();
      setModules(mods);
      if (mods.length > 0 && !diagModule) setDiagModule(mods[0].name);
    } catch {}
  }, [diagModule]);

  useEffect(() => {
    if (connected) fetchModules();
  }, [connected, fetchModules]);

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
          <ShieldCheck className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[rgb(var(--text-primary))]">Code Quality</h1>
          <p className="text-sm text-[rgb(var(--text-secondary))]">Lint, format, test, diagnose & validate your platform</p>
        </div>
      </motion.div>

      {!connected && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
          <WifiOff className="w-4 h-4 text-amber-400" />
          <p className="text-sm text-amber-300">Start the engine on port {enginePort} to run quality checks.</p>
        </motion.div>
      )}

      {/* ── Quality Gate ── */}
      <section>
        <h2 className="text-xs font-semibold text-[rgb(var(--text-muted))] uppercase tracking-wider mb-3 flex items-center gap-2">
          <CheckSquare className="w-3.5 h-3.5" /> Quality Gate
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <QualityAction icon={CheckSquare} title="Full Quality Check" description="nexora check — lint, format, build, test, locales" accent="bg-gradient-to-br from-emerald-500 to-emerald-600" delay={0.05} disabled={!connected}
            onClick={() => run(() => engineApi.check(), "Quality check")} />
          <QualityAction icon={CheckSquare} title="Quick Check" description="nexora check --quick — lint + build only" accent="bg-gradient-to-br from-green-500 to-green-600" delay={0.08} disabled={!connected}
            onClick={() => run(() => engineApi.check({ quick: true }), "Quick check")} />
          <QualityAction icon={CheckSquare} title="Check + Auto-Fix" description="nexora check --fix — auto-fix then verify" accent="bg-gradient-to-br from-teal-500 to-teal-600" delay={0.1} disabled={!connected}
            onClick={() => run(() => engineApi.check({ fix: true }), "Check fix")} />
        </div>
      </section>

      {/* ── Lint & Format ── */}
      <section>
        <h2 className="text-xs font-semibold text-[rgb(var(--text-muted))] uppercase tracking-wider mb-3 flex items-center gap-2">
          <Wand2 className="w-3.5 h-3.5" /> Lint & Format
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <QualityAction icon={Wand2} title="Lint (Auto-fix)" description="nexora lint --fix — ESLint + dotnet format" accent="bg-gradient-to-br from-amber-500 to-amber-600" delay={0.12} disabled={!connected}
            onClick={() => run(() => engineApi.lint({ fix: true }), "Lint fix")} />
          <QualityAction icon={FileCode} title="Format Code" description="nexora format — Prettier + dotnet format" accent="bg-gradient-to-br from-blue-500 to-blue-600" delay={0.15} disabled={!connected}
            onClick={() => run(() => engineApi.format(), "Format")} />
          <QualityAction icon={FileCode} title="Format (Verify)" description="nexora format --check — verify-only for CI" accent="bg-gradient-to-br from-cyan-500 to-cyan-600" delay={0.18} disabled={!connected}
            onClick={() => run(() => engineApi.formatCheck(), "Format check")} />
        </div>
      </section>

      {/* ── Testing ── */}
      <section>
        <h2 className="text-xs font-semibold text-[rgb(var(--text-muted))] uppercase tracking-wider mb-3 flex items-center gap-2">
          <FlaskConical className="w-3.5 h-3.5" /> Testing
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <QualityAction icon={FlaskConical} title="Run E2E Tests" description="nexora e2e — Run Playwright end-to-end tests" accent="bg-gradient-to-br from-violet-500 to-violet-600" delay={0.2} disabled={!connected}
            onClick={() => run(() => engineApi.runE2e({}), "E2E Tests")} />
          <QualityAction icon={FlaskConical} title="E2E Headed" description="nexora e2e --headed — visible browser mode" accent="bg-gradient-to-br from-purple-500 to-purple-600" delay={0.22} disabled={!connected}
            onClick={() => run(() => engineApi.runE2e({ headed: true }), "E2E Headed")} />
          <QualityAction icon={FlaskConical} title="E2E UI Mode" description="nexora e2e --ui — Playwright interactive UI" accent="bg-gradient-to-br from-fuchsia-500 to-fuchsia-600" delay={0.24} disabled={!connected}
            onClick={() => run(() => engineApi.runE2e({ ui: true }), "E2E UI")} />
          <QualityAction icon={BookOpen} title="Storybook" description="nexora storybook — Start component explorer" accent="bg-gradient-to-br from-pink-500 to-rose-500" delay={0.26} disabled={!connected}
            onClick={() => run(() => engineApi.storybook({}), "Storybook")} />
          <QualityAction icon={BookOpen} title="Build Storybook" description="nexora storybook --build — Static output" accent="bg-gradient-to-br from-rose-500 to-red-500" delay={0.28} disabled={!connected}
            onClick={() => run(() => engineApi.storybook({ build: true }), "Storybook Build")} />
          <QualityAction icon={Layers} title="Merge Coverage" description="Merge coverage reports from multiple test runs" accent="bg-gradient-to-br from-indigo-500 to-indigo-600" delay={0.3} disabled={!connected}
            onClick={() => run(() => engineApi.mergeCoverage(), "Coverage Merge")} />
        </div>
      </section>

      {/* ── Diagnostics ── */}
      <section>
        <h2 className="text-xs font-semibold text-[rgb(var(--text-muted))] uppercase tracking-wider mb-3 flex items-center gap-2">
          <BarChart3 className="w-3.5 h-3.5" /> Diagnostics
        </h2>

        {/* Module selector for diagnostics */}
        {connected && modules.length > 0 && (
          <div className="flex items-center gap-3 mb-4 p-3 rounded-xl bg-[rgb(var(--bg-surface))] border border-[rgb(var(--border-subtle))]">
            <label className="text-xs text-[rgb(var(--text-muted))] font-medium">Module:</label>
            <select value={diagModule} onChange={e => setDiagModule(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[rgb(var(--bg-inset))] border border-[rgb(var(--border-subtle))] text-sm text-[rgb(var(--text-primary))] focus:outline-none focus:border-violet-500/50">
              {modules.map(m => <option key={m.name} value={m.name}>{m.name}</option>)}
            </select>
            <div className="flex items-center gap-2 ml-auto">
              <label className="text-xs text-[rgb(var(--text-muted))] font-medium">Diff Since:</label>
              <select value={diffSince} onChange={e => setDiffSince(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-[rgb(var(--bg-inset))] border border-[rgb(var(--border-subtle))] text-sm text-[rgb(var(--text-primary))] focus:outline-none focus:border-violet-500/50">
                {["1d","3d","7d","14d","30d","90d"].map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <QualityAction icon={Braces} title="Code Complexity" description={`Analyze cyclomatic complexity${diagModule ? ` — ${diagModule}` : ""}`} accent="bg-gradient-to-br from-orange-500 to-orange-600" delay={0.32} disabled={!connected}
            onClick={() => run(() => engineApi.getComplexity(diagModule || undefined), `Complexity (${diagModule})`)} />
          <QualityAction icon={SearchCode} title="Find Unused Code" description="Dead code detection — unused exports & imports" accent="bg-gradient-to-br from-yellow-500 to-amber-600" delay={0.34} disabled={!connected}
            onClick={() => run(() => engineApi.scanUnused({ module: diagModule || undefined }), `Unused Code (${diagModule})`)} />
          <QualityAction icon={GitCompare} title="Module Diff" description={`Changes since ${diffSince}${diagModule ? ` — ${diagModule}` : ""}`} accent="bg-gradient-to-br from-sky-500 to-blue-600" delay={0.36} disabled={!connected}
            onClick={() => run(() => engineApi.getDiff(diagModule, diffSince), `Diff (${diagModule})`)} />
          <QualityAction icon={Stethoscope} title="Run Doctor" description="nexora doctor — prerequisites and health check" accent="bg-gradient-to-br from-emerald-500 to-teal-600" delay={0.38} disabled={!connected}
            onClick={() => run(() => engineApi.doctor(), "Doctor")} />
          <QualityAction icon={ShieldCheck} title="Security Audit" description="nexora audit — pnpm audit + dotnet vulnerable" accent="bg-gradient-to-br from-red-500 to-red-600" delay={0.4} disabled={!connected}
            onClick={() => run(() => engineApi.audit(), "Security audit")} />
          <QualityAction icon={Wand2} title="Analyze Bundle" description="nexora analyze frontend — bundle size analysis" accent="bg-gradient-to-br from-pink-500 to-pink-600" delay={0.42} disabled={!connected}
            onClick={() => run(() => engineApi.analyze("frontend"), "Bundle analysis")} />
          <QualityAction icon={Trash2} title="Clean Artifacts" description="nexora clean --deep — remove build caches" accent="bg-gradient-to-br from-slate-500 to-slate-600" delay={0.44} disabled={!connected}
            onClick={() => run(() => engineApi.clean({ deep: true }), "Deep clean")} />
        </div>
      </section>
    </div>
  );
}
