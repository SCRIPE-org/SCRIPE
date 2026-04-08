"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Wand2, FileCode, Stethoscope, CheckSquare, WifiOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { engineApi, getEnginePort } from "@/lib/engine-client";
import { useEngine } from "@/hooks/use-engine";
import { toast } from "sonner";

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

  const run = async (fn: () => Promise<unknown>, name: string) => {
    if (!connected) { toast.error("Engine not connected"); return; }
    try {
      await fn();
      toast.success(`${name} started — check Terminal or Monitoring for output`);
    } catch (err: any) {
      toast.error(`Failed: ${err.message}`);
    }
  };

  return (
    <div className="p-6 space-y-4 animate-fade-in">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
          <ShieldCheck className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[rgb(var(--text-primary))]">Code Quality</h1>
          <p className="text-sm text-[rgb(var(--text-secondary))]">Lint, format, test &amp; validate your platform</p>
        </div>
      </motion.div>

      {/* H9 — Connection banner */}
      {!connected && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
          <WifiOff className="w-4 h-4 text-amber-400" />
          <p className="text-sm text-amber-300">Start the engine on port {enginePort} to run quality checks.</p>
        </motion.div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <QualityAction icon={CheckSquare} title="Full Quality Check" description="nexora check — lint, format, build, test, locales" accent="bg-gradient-to-br from-emerald-500 to-emerald-600" delay={0.05} disabled={!connected}
          onClick={() => run(() => engineApi.check(), "Quality check")} />
        <QualityAction icon={CheckSquare} title="Quick Check" description="nexora check --quick — lint + build only" accent="bg-gradient-to-br from-green-500 to-green-600" delay={0.08} disabled={!connected}
          onClick={() => run(() => engineApi.check({ quick: true }), "Quick check")} />
        <QualityAction icon={CheckSquare} title="Check + Auto-Fix" description="nexora check --fix — auto-fix then verify" accent="bg-gradient-to-br from-teal-500 to-teal-600" delay={0.1} disabled={!connected}
          onClick={() => run(() => engineApi.check({ fix: true }), "Check fix")} />
        <QualityAction icon={Wand2} title="Lint (Auto-fix)" description="nexora lint --fix — ESLint + dotnet format" accent="bg-gradient-to-br from-amber-500 to-amber-600" delay={0.12} disabled={!connected}
          onClick={() => run(() => engineApi.lint({ fix: true }), "Lint fix")} />
        <QualityAction icon={FileCode} title="Format Code" description="nexora format — Prettier + dotnet format" accent="bg-gradient-to-br from-blue-500 to-blue-600" delay={0.15} disabled={!connected}
          onClick={() => run(() => engineApi.format(), "Format")} />
        <QualityAction icon={FileCode} title="Format (Verify)" description="nexora format --check — verify-only for CI" accent="bg-gradient-to-br from-cyan-500 to-cyan-600" delay={0.18} disabled={!connected}
          onClick={() => run(() => engineApi.formatCheck(), "Format check")} />
        <QualityAction icon={Stethoscope} title="Run Doctor" description="nexora doctor — prerequisites and health check" accent="bg-gradient-to-br from-violet-500 to-violet-600" delay={0.2} disabled={!connected}
          onClick={() => run(() => engineApi.doctor(), "Doctor")} />
        <QualityAction icon={ShieldCheck} title="Security Audit" description="nexora audit — pnpm audit + dotnet vulnerable" accent="bg-gradient-to-br from-red-500 to-red-600" delay={0.22} disabled={!connected}
          onClick={() => run(() => engineApi.audit(), "Security audit")} />
        <QualityAction icon={Wand2} title="Analyze Bundle" description="nexora analyze frontend — bundle size analysis" accent="bg-gradient-to-br from-pink-500 to-pink-600" delay={0.25} disabled={!connected}
          onClick={() => run(() => engineApi.analyze("frontend"), "Bundle analysis")} />
        <QualityAction icon={FileCode} title="Clean Artifacts" description="nexora clean --deep — remove build caches" accent="bg-gradient-to-br from-slate-500 to-slate-600" delay={0.28} disabled={!connected}
          onClick={() => run(() => engineApi.clean({ deep: true }), "Deep clean")} />
      </div>
    </div>
  );
}
