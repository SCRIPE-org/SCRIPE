"use client";

import { motion } from "framer-motion";
import { Database, Plus, RefreshCcw, Sprout, Trash2, ArrowUpCircle, WifiOff, HardDrive, RotateCcw } from "lucide-react";
import { engineApi, type NexoraConfig, type ModuleInfo } from "@/lib/engine-client";
import { useEngine } from "@/hooks/use-engine";
import { useRunCommand } from "@/hooks/use-run-command";
import { toast } from "sonner";
import { useState, useEffect, useCallback, useRef } from "react";

const DB_PROVIDERS = [
  { value: "", label: "All Providers (default)" },
  { value: "SqlServer", label: "SQL Server" },
  { value: "Oracle", label: "Oracle" },
  { value: "PostgreSql", label: "PostgreSQL" },
];

export default function DatabasePage() {
  const { connected } = useEngine({ pollInterval: 10_000 });
  const { run } = useRunCommand();
  const [config, setConfig] = useState<NexoraConfig | null>(null);
  const [modules, setModules] = useState<ModuleInfo[]>([]);

  // Migration form
  const [migrationName, setMigrationName] = useState("");
  const [selectedModule, setSelectedModule] = useState("");
  const [selectedProvider, setSelectedProvider] = useState("");
  const initializedRef = useRef(false);

  const fetchData = useCallback(async () => {
    try {
      const [cfg, mods] = await Promise.all([
        engineApi.getConfig(),
        engineApi.getModules(),
      ]);
      setConfig(cfg);
      setModules(mods);
      if (mods.length > 0 && !initializedRef.current) {
        setSelectedModule(mods[0].name);
        initializedRef.current = true;
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (connected) fetchData();
  }, [connected, fetchData]);

  const exec = async (fn: () => Promise<unknown>, name: string) => {
    if (!connected) { toast.error("Engine not connected"); return; }
    run(() => fn() as Promise<{ id: string }>, name);
  };

  const addMigration = () => {
    if (!migrationName.trim()) { toast.error("Enter migration name"); return; }
    if (!selectedModule) { toast.error("Select a module"); return; }
    exec(
      () => engineApi.addMigration(migrationName.trim(), selectedModule, selectedProvider || undefined),
      `Migration "${migrationName}" for ${selectedModule}${selectedProvider ? ` (${selectedProvider})` : ""}`
    );
    setMigrationName("");
  };

  const dbInfo = config
    ? `${config.databaseProvider ?? "Unknown"} · ${config.databaseMode ?? "?"} mode`
    : "Connect engine to see";

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[rgb(var(--text-primary))]">Database</h1>
          <p className="text-sm text-[rgb(var(--text-secondary))] mt-0.5">
            {connected ? dbInfo : "Migrations, seeding, backup & status"}
          </p>
        </div>
        {connected && config?.databaseMode === "Multi" && config.databaseModules.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-[rgb(var(--text-muted))]">
            <Database className="w-3.5 h-3.5 text-cyan-400" />
            {config.databaseModules.map(m => (
              <span key={m.name} className="px-2 py-1 rounded-lg bg-cyan-500/10 text-cyan-400 font-mono text-[10px]">
                {m.name}: {m.provider}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Connection Banner */}
      {!connected && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
          <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
          <div className="flex-1">
            <p className="text-sm text-amber-300 font-medium">Engine not connected</p>
            <p className="text-xs text-amber-400/70">Start the engine to manage migrations and seeding.</p>
          </div>
          <button onClick={fetchData} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-amber-400 border border-amber-500/30 hover:bg-amber-500/10 transition-all">
            <RefreshCcw className="w-3 h-3" /> Retry
          </button>
        </motion.div>
      )}

      {/* Module & Provider Selection Bar */}
      {connected && (
        <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl bg-[rgb(var(--bg-surface))] border border-[rgb(var(--border-subtle))]">
          <div className="flex items-center gap-2">
            <label className="text-xs text-[rgb(var(--text-muted))] font-medium">Module:</label>
            <select value={selectedModule} onChange={e => setSelectedModule(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[rgb(var(--bg-inset))] border border-[rgb(var(--border-subtle))] text-sm text-[rgb(var(--text-primary))] focus:outline-none focus:border-cyan-500/50">
              {modules.length === 0 && <option value="">No modules found</option>}
              {modules.map(m => <option key={m.name} value={m.name}>{m.name}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-[rgb(var(--text-muted))] font-medium">Provider:</label>
            <select value={selectedProvider} onChange={e => setSelectedProvider(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[rgb(var(--bg-inset))] border border-[rgb(var(--border-subtle))] text-sm text-[rgb(var(--text-primary))] focus:outline-none focus:border-cyan-500/50">
              {DB_PROVIDERS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </div>
          {selectedModule && modules.find(m => m.name === selectedModule) && (
            <div className="flex items-center gap-2 ml-auto text-xs text-[rgb(var(--text-muted))]">
              <span className="px-2 py-1 rounded bg-cyan-500/10 text-cyan-400">{modules.find(m => m.name === selectedModule)?.migrationCount ?? 0} migrations</span>
              {(modules.find(m => m.name === selectedModule)?.pendingMigrations ?? 0) > 0 && (
                <span className="px-2 py-1 rounded bg-amber-500/10 text-amber-400">{modules.find(m => m.name === selectedModule)?.pendingMigrations} pending</span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Add Migration */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="glass-card p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-cyan-600 flex items-center justify-center">
              <Plus className="w-5 h-5 text-white" />
            </div>
            <h3 className="font-semibold text-[rgb(var(--text-primary))]">Add Migration</h3>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-[rgb(var(--text-muted))] mb-1 block">Migration Name</label>
              <input value={migrationName} onChange={e => setMigrationName(e.target.value)}
                onKeyDown={e => e.key === "Enter" && addMigration()}
                placeholder="e.g. AddInvoiceTable"
                className="w-full px-3 py-2 rounded-lg bg-[rgb(var(--bg-inset))] border border-[rgb(var(--border-subtle))] text-sm text-[rgb(var(--text-primary))] placeholder:text-[rgb(var(--text-muted))]/50 focus:outline-none focus:border-cyan-500/50"
              />
            </div>
            <button onClick={addMigration} className="w-full py-2.5 rounded-xl text-sm font-medium bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600 transition-all">
              Add Migration {selectedProvider && `(${selectedProvider})`}
            </button>
          </div>
        </motion.div>

        {/* Apply Migrations */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
              <RefreshCcw className="w-5 h-5 text-white" />
            </div>
            <h3 className="font-semibold text-[rgb(var(--text-primary))]">Apply Migrations</h3>
          </div>
          <p className="text-xs text-[rgb(var(--text-muted))] mb-3">Apply pending migrations.</p>
          <div className="space-y-2">
            <button onClick={() => exec(() => engineApi.updateDatabase(undefined, true, selectedProvider || undefined), "Migrations (all)")}
              className="w-full py-2.5 rounded-xl text-sm font-medium bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:from-green-600 hover:to-emerald-600 transition-all">
              Apply All
            </button>
            {selectedModule && (
              <button onClick={() => exec(() => engineApi.updateDatabase(selectedModule, false, selectedProvider || undefined), `Migrations (${selectedModule})`)}
                className="w-full py-2 rounded-xl text-xs font-medium bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20 transition-all">
                Apply {selectedModule} Only
              </button>
            )}
          </div>
        </motion.div>

        {/* Seed Database */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-card p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
              <Sprout className="w-5 h-5 text-white" />
            </div>
            <h3 className="font-semibold text-[rgb(var(--text-primary))]">Seed Database</h3>
          </div>
          <p className="text-xs text-[rgb(var(--text-muted))] mb-3">Run production or dev seeders.</p>
          <div className="space-y-2">
            <button onClick={() => exec(() => engineApi.seed(), "Production seed")}
              className="w-full py-2.5 rounded-xl text-sm font-medium bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600 transition-all">
              Seed Production
            </button>
            <button onClick={() => exec(() => engineApi.seed({ dev: true }), "Dev seed")}
              className="w-full py-2 rounded-xl text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20 transition-all">
              Seed Dev Data
            </button>
            {selectedModule && (
              <button onClick={() => exec(() => engineApi.seed({ dev: true, module: selectedModule }), `Dev seed (${selectedModule})`)}
                className="w-full py-2 rounded-xl text-xs font-medium bg-amber-500/10 text-amber-400/70 border border-amber-500/10 hover:bg-amber-500/15 transition-all">
                Seed {selectedModule} (Dev)
              </button>
            )}
          </div>
        </motion.div>
      </div>

      {/* Additional Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="glass-card p-5 cursor-pointer hover:border-blue-500/20 transition-all"
          onClick={() => exec(() => engineApi.databaseStatus(selectedModule || undefined, !selectedModule), "DB status")}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
              <ArrowUpCircle className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-sm font-semibold text-[rgb(var(--text-primary))]">Status</h3>
          </div>
          <p className="text-xs text-[rgb(var(--text-muted))]">Applied vs pending</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="glass-card p-5 cursor-pointer hover:border-purple-500/20 transition-all"
          onClick={() => exec(() => engineApi.databaseBackup(selectedModule ? { module: selectedModule } : { all: true }), "DB backup")}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center">
              <HardDrive className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-sm font-semibold text-[rgb(var(--text-primary))]">Backup</h3>
          </div>
          <p className="text-xs text-[rgb(var(--text-muted))]">Backup databases</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="glass-card p-5 cursor-pointer hover:border-red-500/20 transition-all"
          onClick={() => {
            if (!selectedModule) { toast.error("Select module first"); return; }
            exec(() => engineApi.removeMigration(selectedModule, selectedProvider || undefined), `Remove migration (${selectedModule})`);
          }}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center">
              <Trash2 className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-sm font-semibold text-[rgb(var(--text-primary))]">Remove Last</h3>
          </div>
          <p className="text-xs text-[rgb(var(--text-muted))]">Undo last migration</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="glass-card p-5 cursor-pointer hover:border-rose-500/20 transition-all"
          onClick={() => {
            if (!selectedModule) { toast.error("Select module first"); return; }
            if (!confirm(`⚠️ This will DROP and recreate the ${selectedModule} database. Continue?`)) return;
            exec(() => engineApi.databaseReset(selectedModule), `Reset (${selectedModule})`);
          }}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-600 to-red-700 flex items-center justify-center">
              <RotateCcw className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-sm font-semibold text-[rgb(var(--text-primary))]">Reset DB</h3>
          </div>
          <p className="text-xs text-[rgb(var(--text-muted))]">Drop + recreate</p>
        </motion.div>
      </div>
    </div>
  );
}
