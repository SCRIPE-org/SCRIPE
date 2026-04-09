"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft, Blocks, Server, Globe, Layers, Database, Plus, Hammer,
  WifiOff, FileCode, ChevronRight, X, Trash2, Loader2, Component,
  Layout, Eye, Workflow, BookOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { engineApi, type ModuleInfo, type FrontendModuleDetail } from "@/lib/engine-client";
import { useEngine } from "@/hooks/use-engine";
import { useRunCommand } from "@/hooks/use-run-command";
import { toast } from "sonner";

type DetailTab = "entities" | "frontend" | "actions";

export default function ModuleDetailPage() {
  const { name } = useParams<{ name: string }>();
  const router = useRouter();
  const { connected, enginePort } = useEngine({ pollInterval: 10_000 });
  const { run } = useRunCommand();
  const [module, setModule] = useState<ModuleInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<DetailTab>("entities");

  // Add Feature form state
  const [showAddFeature, setShowAddFeature] = useState(false);
  const [featureEntity, setFeatureEntity] = useState("");
  const [featureProps, setFeatureProps] = useState("");
  const [addingFeature, setAddingFeature] = useState(false);

  useEffect(() => {
    if (!connected || !name) { setLoading(false); return; }
    let mounted = true;
    engineApi.getModules().then(mods => {
      if (!mounted) return;
      const m = mods.find(mod => mod.name.toLowerCase() === name.toLowerCase());
      setModule(m ?? null);
      setLoading(false);
    }).catch(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [connected, name]);

  const act = (fn: () => Promise<unknown>, label: string) => {
    if (!connected) { toast.error("Engine not connected"); return; }
    run(() => fn() as Promise<{ id: string }>, label);
  };

  const handleAddFeature = async () => {
    if (!featureEntity.trim()) { toast.error("Entity name is required"); return; }
    if (!featureProps.trim()) { toast.error("Properties are required"); return; }
    if (!/^[A-Za-z][A-Za-z0-9]*$/.test(featureEntity)) {
      toast.error("Entity name must be alphanumeric and start with a letter");
      return;
    }
    setAddingFeature(true);
    try {
      await engineApi.addFeature(name!, featureEntity.trim(), featureProps.trim());
      toast.success(`Feature "${featureEntity}" creation started`);
      setShowAddFeature(false);
      setFeatureEntity("");
      setFeatureProps("");
      // Refresh
      setTimeout(async () => {
        const mods = await engineApi.getModules();
        const m = mods.find(mod => mod.name.toLowerCase() === name!.toLowerCase());
        if (m) setModule(m);
      }, 3000);
    } catch (e: any) { toast.error(e.message); }
    finally { setAddingFeature(false); }
  };

  const handleRemoveFeature = async (entity: string) => {
    if (!confirm(`Remove feature "${entity}" from ${name}? This cannot be undone.`)) return;
    try {
      await engineApi.removeFeature(name!, entity);
      toast.success(`Remove feature "${entity}" started`);
    } catch (e: any) { toast.error(e.message); }
  };

  const fe = module?.frontend;
  const feTotal = fe ? fe.pages.length + fe.components.length + fe.hooks.length + fe.views.length + fe.services.length : 0;

  const tabs: { id: DetailTab; label: string; count: number }[] = [
    { id: "entities", label: "Entities", count: module?.entities.length ?? 0 },
    { id: "frontend", label: "Frontend", count: feTotal },
    { id: "actions", label: "Actions", count: 0 },
  ];

  return (
    <div className="p-6 space-y-4 animate-fade-in">
      {/* Back + Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => router.push("/modules")} className="p-2 rounded-lg hover:bg-[rgb(var(--surface-hover))] cursor-pointer transition-colors">
            <ArrowLeft className="w-5 h-5 text-[rgb(var(--text-muted))]" />
          </button>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-violet-600 flex items-center justify-center">
            <Blocks className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[rgb(var(--text-primary))]">{name}</h1>
            <p className="text-sm text-[rgb(var(--text-secondary))]">Module details &amp; operations</p>
          </div>
        </div>
        {connected && module && (
          <button onClick={() => setShowAddFeature(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-violet-500 text-white hover:bg-violet-600 transition-all">
            <Plus className="w-4 h-4" /> Add Feature
          </button>
        )}
      </motion.div>

      {!connected && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
          <WifiOff className="w-4 h-4 text-amber-400" />
          <p className="text-sm text-amber-300">Start the engine on port {enginePort} to view module details.</p>
        </div>
      )}

      {/* Add Feature Form */}
      {showAddFeature && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[rgb(var(--text-primary))]">Add Feature to {name}</h3>
            <button onClick={() => setShowAddFeature(false)} className="text-[rgb(var(--text-muted))] hover:text-[rgb(var(--text-primary))]">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-[rgb(var(--text-muted))] mb-1 block">Entity Name</label>
              <input type="text" value={featureEntity} onChange={e => setFeatureEntity(e.target.value)}
                placeholder="e.g. Invoice, Product, Report"
                className="w-full px-3 py-2 rounded-lg bg-[rgb(var(--surface-base))] border border-[rgb(var(--border-subtle))] text-sm text-[rgb(var(--text-primary))] outline-none focus:border-violet-500" />
            </div>
            <div>
              <label className="text-xs text-[rgb(var(--text-muted))] mb-1 block">Properties</label>
              <textarea value={featureProps} onChange={e => setFeatureProps(e.target.value)}
                placeholder={"Title:string:required:max(200),Amount:decimal:required:min(0),\nStatus:enum(Draft|Sent|Paid):required:default(Draft)"}
                rows={3}
                className="w-full px-3 py-2 rounded-lg bg-[rgb(var(--surface-base))] border border-[rgb(var(--border-subtle))] text-sm text-[rgb(var(--text-primary))] outline-none focus:border-violet-500 font-mono resize-none" />
              <p className="text-[10px] text-[rgb(var(--text-muted))] mt-1">
                Format: Name:Type[:modifier] — Types: string, int, decimal, bool, datetime, guid, FK:Entity, enum(Val1|Val2)
              </p>
            </div>
            <button onClick={handleAddFeature} disabled={addingFeature || !featureEntity.trim() || !featureProps.trim()}
              className="w-full py-2 rounded-lg bg-violet-500 text-white text-sm font-medium hover:bg-violet-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2">
              {addingFeature ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating...</> : `Create ${featureEntity || "Feature"}`}
            </button>
          </div>
        </motion.div>
      )}

      {loading ? (
        <div className="glass-card p-12 text-center text-sm text-[rgb(var(--text-muted))]">Loading...</div>
      ) : !module ? (
        <div className="glass-card p-12 text-center">
          <Blocks className="w-12 h-12 text-[rgb(var(--text-muted))] opacity-20 mx-auto mb-3" />
          <p className="text-sm text-[rgb(var(--text-muted))]">Module &quot;{name}&quot; not found</p>
        </div>
      ) : (
        <>
          {/* Stats Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
              className="glass-card p-4 text-center">
              <Layers className="w-5 h-5 text-blue-400 mx-auto mb-1" />
              <p className="text-2xl font-bold text-[rgb(var(--text-primary))]">{module.entityCount}</p>
              <p className="text-[10px] text-[rgb(var(--text-muted))]">Entities</p>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="glass-card p-4 text-center">
              <Database className="w-5 h-5 text-cyan-400 mx-auto mb-1" />
              <p className="text-2xl font-bold text-[rgb(var(--text-primary))]">{module.migrationCount}</p>
              <p className="text-[10px] text-[rgb(var(--text-muted))]">Migrations</p>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
              className="glass-card p-4 text-center">
              <Server className="w-5 h-5 text-green-400 mx-auto mb-1" />
              <p className="text-sm font-bold text-[rgb(var(--text-primary))]">{module.hasBackend ? "Yes" : "No"}</p>
              <p className="text-[10px] text-[rgb(var(--text-muted))]">Backend</p>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="glass-card p-4 text-center">
              <Globe className="w-5 h-5 text-purple-400 mx-auto mb-1" />
              <p className="text-sm font-bold text-[rgb(var(--text-primary))]">{module.hasFrontend ? "Yes" : "No"}</p>
              <p className="text-[10px] text-[rgb(var(--text-muted))]">Frontend</p>
            </motion.div>
          </div>

          {/* Tab Bar */}
          <div className="flex gap-1">
            {tabs.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer",
                  tab === t.id
                    ? "bg-[rgb(var(--surface-elevated))] text-[rgb(var(--text-primary))] border border-[rgb(var(--border-subtle))]"
                    : "text-[rgb(var(--text-muted))] hover:text-[rgb(var(--text-secondary))]"
                )}>
                {t.label}
                {t.count > 0 && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[rgb(var(--surface-base))]">{t.count}</span>}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            {tab === "entities" ? (
              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-[rgb(var(--text-primary))] mb-3">
                  Entities ({module.entities.length})
                </h3>
                {module.entities.length === 0 ? (
                  <p className="text-xs text-[rgb(var(--text-muted))] text-center py-4">No entities found — add a feature to get started</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {module.entities.map(entity => (
                      <div key={entity}
                        className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-[rgb(var(--surface-base))] hover:bg-[rgb(var(--surface-hover))] transition-colors text-xs group">
                        <FileCode className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <span className="text-[rgb(var(--text-secondary))] font-medium flex-1">{entity}</span>
                        <button onClick={() => handleRemoveFeature(entity)} title={`Remove ${entity}`}
                          className="p-1 rounded hover:bg-red-500/10 text-[rgb(var(--text-muted))] hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : tab === "frontend" ? (
              <div className="glass-card p-5 space-y-4">
                {!module.hasFrontend ? (
                  <p className="text-xs text-[rgb(var(--text-muted))] text-center py-4">No frontend module found</p>
                ) : !fe || feTotal === 0 ? (
                  <p className="text-xs text-[rgb(var(--text-muted))] text-center py-4">Frontend module exists but no files discovered yet</p>
                ) : (
                  <>
                    {fe.pages.length > 0 && (
                      <FrontendSection icon={Layout} label="Pages" items={fe.pages} color="text-blue-400" />
                    )}
                    {fe.views.length > 0 && (
                      <FrontendSection icon={Eye} label="Views" items={fe.views} color="text-purple-400" />
                    )}
                    {fe.components.length > 0 && (
                      <FrontendSection icon={Component} label="Components" items={fe.components} color="text-cyan-400" />
                    )}
                    {fe.hooks.length > 0 && (
                      <FrontendSection icon={Workflow} label="ViewModels / Hooks" items={fe.hooks} color="text-amber-400" />
                    )}
                    {fe.services.length > 0 && (
                      <FrontendSection icon={BookOpen} label="Services" items={fe.services} color="text-green-400" />
                    )}
                  </>
                )}
              </div>
            ) : (
              /* Actions tab */
              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-[rgb(var(--text-primary))] mb-3">Quick Actions</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <ActionButton label="Build Module" icon={Hammer} color="blue" disabled={!connected}
                    onClick={() => act(() => engineApi.executeCommand("nexora", ["build", "backend"]), "Build Backend")} />
                  <ActionButton label="Add Migration" icon={Database} color="cyan" disabled={!connected}
                    onClick={() => act(() => engineApi.addMigration("Auto", name!), "Add Migration")} />
                  <ActionButton label="Update DB" icon={Database} color="green" disabled={!connected}
                    onClick={() => act(() => engineApi.updateDatabase(name!), "Update DB")} />
                  <ActionButton label="DB Status" icon={Database} color="amber" disabled={!connected}
                    onClick={() => act(() => engineApi.databaseStatus(name!), "DB Status")} />
                  <ActionButton label="Add BG Service" icon={Workflow} color="violet" disabled={!connected}
                    onClick={() => act(() => engineApi.addBgService(name!), "Add BG Service")} />
                  <ActionButton label="Remove BG Service" icon={Trash2} color="orange" disabled={!connected}
                    onClick={() => act(() => engineApi.removeBgService(name!), "Remove BG Service")} />
                  <ActionButton label="Seed Module" icon={Database} color="emerald" disabled={!connected}
                    onClick={() => act(() => engineApi.seed({ module: name!, dev: true }), "Seed Module")} />
                  <ActionButton label="Sync Locales" icon={Globe} color="teal" disabled={!connected}
                    onClick={() => act(() => engineApi.syncLocales(name!), "Sync Locales")} />
                  <ActionButton label="List Features" icon={Layers} color="sky" disabled={!connected}
                    onClick={() => act(() => engineApi.listDiagnostics("features", name!), "List Features")} />
                  <ActionButton label="DB Backup" icon={Database} color="slate" disabled={!connected}
                    onClick={() => act(() => engineApi.databaseBackup({ module: name! }), "DB Backup")} />
                  <ActionButton label="Remove Module" icon={Blocks} color="red" disabled={!connected}
                    onClick={() => {
                      if (confirm(`Permanently remove module "${name}"?`)) {
                        act(() => engineApi.deleteModule(name!), "Delete Module");
                      }
                    }} />
                </div>

                {/* Sync API Section */}
                <div className="mt-4 pt-4 border-t border-[rgb(var(--border-subtle))]">
                  <h4 className="text-xs font-semibold text-[rgb(var(--text-secondary))] mb-2">Swagger → TypeScript Sync</h4>
                  <div className="flex gap-2">
                    <input
                      id={`sync-api-url-${name}`}
                      type="text"
                      placeholder="https://localhost:5001/swagger/v1/swagger.json"
                      className="flex-1 px-3 py-1.5 rounded-lg bg-[rgb(var(--surface-base))] border border-[rgb(var(--border-subtle))] text-xs text-[rgb(var(--text-primary))] placeholder:text-[rgb(var(--text-muted))] focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                    />
                    <button
                      disabled={!connected}
                      onClick={() => {
                        const url = (document.getElementById(`sync-api-url-${name}`) as HTMLInputElement)?.value;
                        if (url) act(() => engineApi.syncApi(url, name!), `Sync API → ${name}`);
                        else toast.error("Enter a Swagger JSON URL");
                      }}
                      className="px-3 py-1.5 rounded-lg bg-blue-500 text-white text-xs font-medium hover:bg-blue-600 transition-all disabled:opacity-50"
                    >
                      Sync
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </div>
  );
}

// ─── Reusable Sub-Components ──────────────────────────────────────

function FrontendSection({ icon: Icon, label, items, color }: {
  icon: React.ElementType; label: string; items: string[]; color: string;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <Icon className={cn("w-4 h-4", color)} />
        <h4 className="text-xs font-semibold text-[rgb(var(--text-secondary))]">{label}</h4>
        <span className="text-[10px] text-[rgb(var(--text-muted))] ml-auto">{items.length}</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
        {items.map((item, idx) => (
          <div key={`${idx}-${item}`} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[rgb(var(--surface-base))] text-xs">
            <ChevronRight className="w-3 h-3 text-[rgb(var(--text-muted))]" />
            <span className="text-[rgb(var(--text-secondary))] font-medium truncate">{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ActionButton({ label, icon: Icon, color, disabled, onClick }: {
  label: string; icon: React.ElementType; color: string; disabled: boolean;
  onClick: () => void;
}) {
  // Static color map — Tailwind cannot tree-shake dynamic template literals
  const colorClasses: Record<string, string> = {
    blue: "hover:bg-blue-500/10 hover:text-blue-400 hover:border-blue-500/30",
    cyan: "hover:bg-cyan-500/10 hover:text-cyan-400 hover:border-cyan-500/30",
    green: "hover:bg-green-500/10 hover:text-green-400 hover:border-green-500/30",
    amber: "hover:bg-amber-500/10 hover:text-amber-400 hover:border-amber-500/30",
    violet: "hover:bg-violet-500/10 hover:text-violet-400 hover:border-violet-500/30",
    orange: "hover:bg-orange-500/10 hover:text-orange-400 hover:border-orange-500/30",
    emerald: "hover:bg-emerald-500/10 hover:text-emerald-400 hover:border-emerald-500/30",
    red: "hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30",
  };
  return (
    <button onClick={onClick} disabled={disabled}
      className={cn(
        "flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium border border-[rgb(var(--border-subtle))] text-[rgb(var(--text-secondary))]",
        colorClasses[color] ?? colorClasses.blue,
        "disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-all"
      )}>
      <Icon className="w-3.5 h-3.5" /> {label}
    </button>
  );
}
