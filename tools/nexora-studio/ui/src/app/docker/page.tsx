"use client";

import { motion } from "framer-motion";
import {
  Container, ArrowUp, ArrowDown, Hammer, ScrollText, Activity, Trash2, RefreshCcw, WifiOff,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { engineApi, getEnginePort, type NexoraConfig } from "@/lib/engine-client";
import { useEngine } from "@/hooks/use-engine";
import { useRunCommand } from "@/hooks/use-run-command";
import { ConfirmationDialog } from "@/components/confirmation-dialog";
import { toast } from "sonner";
import { useEffect, useState } from "react";

function ActionCard({ icon: Icon, title, description, accent, delay = 0, onClick }: {
  icon: any; title: string; description: string; accent: string; delay?: number; onClick: () => void;
}) {
  return (
    <motion.button initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }} whileHover={{ y: -2, scale: 1.01 }}
      onClick={onClick}
      className="glass-card p-5 text-left w-full flex items-start gap-4 hover:border-[rgb(var(--accent-primary))] transition-all">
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

export default function DockerPage() {
  const { connected, enginePort } = useEngine({ pollInterval: 10_000 });
  const { run: runCmd } = useRunCommand();
  const [config, setConfig] = useState<NexoraConfig | null>(null);
  const [showDestroyVolumes, setShowDestroyVolumes] = useState(false);

  useEffect(() => {
    if (!connected) return;
    engineApi.getConfig().then(setConfig).catch(() => {});
  }, [connected]);

  const run = (action: string, services?: string[], flags?: string[]) => {
    if (!connected) { toast.error("Engine not connected"); return; }
    runCmd(() => engineApi.dockerAction(action, services, flags), `Docker ${action}`);
  };

  return (
    <div className="p-6 space-y-4 animate-fade-in">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-sky-600 flex items-center justify-center">
          <Container className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[rgb(var(--text-primary))]">Docker</h1>
          <p className="text-sm text-[rgb(var(--text-secondary))]">Container orchestration &amp; service management</p>
        </div>
      </motion.div>

      {!connected && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
          <WifiOff className="w-4 h-4 text-amber-400" />
          <p className="text-sm text-amber-300">Start the engine on port {enginePort} to manage Docker services.</p>
        </motion.div>
      )}

      {/* Config Info */}
      {connected && config && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="glass-card p-4 flex items-center gap-4 text-xs text-[rgb(var(--text-muted))]">
          <span>DB: <strong className="text-[rgb(var(--text-secondary))]">{config.databaseProvider ?? "?"}</strong></span>
          <span>Mode: <strong className="text-[rgb(var(--text-secondary))]">{config.databaseMode ?? "?"}</strong></span>
          {config.backgroundJobsProvider && <span>Jobs: <strong className="text-[rgb(var(--text-secondary))]">{config.backgroundJobsProvider}</strong></span>}
          {config.cacheMode && <span>Cache: <strong className="text-[rgb(var(--text-secondary))]">{config.cacheMode}</strong></span>}
        </motion.div>
      )}

      {/* Actions Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <ActionCard icon={ArrowUp} title="Start All Services" description="docker compose up -d" accent="bg-gradient-to-br from-green-500 to-green-600" delay={0.05}
          onClick={() => run("up")} />
        <ActionCard icon={ArrowDown} title="Stop All Services" description="docker compose down" accent="bg-gradient-to-br from-red-500 to-red-600" delay={0.1}
          onClick={() => run("down")} />
        {/* C5 — Fixed: now passes -v flag properly */}
        <ActionCard icon={Trash2} title="Stop + Remove Volumes" description="docker compose down -v" accent="bg-gradient-to-br from-rose-600 to-rose-700" delay={0.15}
          onClick={() => setShowDestroyVolumes(true)} />
        <ActionCard icon={Hammer} title="Build Images" description="docker compose build" accent="bg-gradient-to-br from-blue-500 to-blue-600" delay={0.2}
          onClick={() => run("build")} />
        <ActionCard icon={RefreshCcw} title="Rebuild (No Cache)" description="docker compose build --no-cache" accent="bg-gradient-to-br from-amber-500 to-amber-600" delay={0.25}
          onClick={() => run("build", undefined, ["--no-cache"])} />
        <ActionCard icon={ScrollText} title="View Logs" description="docker compose logs" accent="bg-gradient-to-br from-purple-500 to-purple-600" delay={0.3}
          onClick={() => run("logs")} />
        <ActionCard icon={Activity} title="Container Status" description="docker compose ps" accent="bg-gradient-to-br from-cyan-500 to-cyan-600" delay={0.35}
          onClick={() => run("status")} />
      </div>

      {/* Destroy Volumes Confirmation (Critical tier) */}
      <ConfirmationDialog
        open={showDestroyVolumes}
        onClose={() => setShowDestroyVolumes(false)}
        onConfirm={() => {
          run("down", undefined, ["-v"]);
          setShowDestroyVolumes(false);
        }}
        severity="critical"
        title="Stop Containers & Remove Volumes"
        description={<>You are about to <strong className="text-red-400">stop all Docker containers</strong> and <strong className="text-red-400">permanently delete all volumes</strong>.</>}
        consequences={[
          "Stop all running Docker containers",
          "Permanently delete all Docker volumes",
          "Destroy all persisted database data in containers",
          "Destroy all cached data (Redis, RabbitMQ, etc.)",
          "You will need to re-seed databases after restart",
        ]}
        confirmText="DESTROY"
        confirmLabel="Stop & Destroy Volumes"
      />
    </div>
  );
}
