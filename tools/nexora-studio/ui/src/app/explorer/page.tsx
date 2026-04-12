"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FolderTree, ChevronRight, ChevronDown, Blocks, Shield, Globe, WifiOff, RefreshCcw, Search,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { engineApi, getEnginePort, type ModuleInfo, type EndpointInfo, type PermissionDef } from "@/lib/engine-client";
import { useEngine } from "@/hooks/use-engine";
import { useRunCommand } from "@/hooks/use-run-command";
import { toast } from "sonner";

type ExplorerTab = "modules" | "permissions" | "endpoints" | "features";

export default function ExplorerPage() {
  const { connected, enginePort } = useEngine({ pollInterval: 10_000 });
  const { run } = useRunCommand();
  const [tab, setTab] = useState<ExplorerTab>("modules");
  const [modules, setModules] = useState<ModuleInfo[]>([]);
  const [permissions, setPermissions] = useState<PermissionDef[]>([]);
  const [endpoints, setEndpoints] = useState<EndpointInfo[]>([]);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!connected) return;
    let mounted = true;

    const loadData = async () => {
      try {
        const [mods, perms, eps] = await Promise.all([
          engineApi.getModules(),
          engineApi.getPermissions(),
          engineApi.getEndpoints(),
        ]);
        if (mounted) { setModules(mods); setPermissions(perms); setEndpoints(eps); }
      } catch {}
    };

    loadData();
    return () => { mounted = false; };
  }, [connected]);

  const toggleModule = (name: string) => {
    setExpandedModules(prev => {
      const next = new Set(prev);
      next.has(name) ? next.delete(name) : next.add(name);
      return next;
    });
  };

  // Group permissions by category
  const permsByCategory = permissions.reduce<Record<string, PermissionDef[]>>((acc, p) => {
    const cat = p.category || "Other";
    (acc[cat] ??= []).push(p);
    return acc;
  }, {});

  // Filter
  const filteredEndpoints = search
    ? endpoints.filter(e => e.route.toLowerCase().includes(search.toLowerCase()) || e.controller.toLowerCase().includes(search.toLowerCase()))
    : endpoints;

  const filteredPermKeys = search
    ? Object.entries(permsByCategory).reduce<Record<string, PermissionDef[]>>((acc, [cat, perms]) => {
        const f = perms.filter(p => p.key.includes(search.toLowerCase()) || (p.nameEn ?? "").toLowerCase().includes(search.toLowerCase()));
        if (f.length) acc[cat] = f;
        return acc;
      }, {})
    : permsByCategory;

  const tabs: { id: ExplorerTab; label: string; icon: any; count: number }[] = [
    { id: "modules", label: "Modules", icon: Blocks, count: modules.length },
    { id: "permissions", label: "Permissions", icon: Shield, count: permissions.length },
    { id: "endpoints", label: "API Endpoints", icon: Globe, count: endpoints.length },
    { id: "features", label: "Features", icon: Blocks, count: 0 },
  ];

  return (
    <div className="p-6 space-y-4 animate-fade-in">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center">
          <FolderTree className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[rgb(var(--text-primary))]">Solution Explorer</h1>
          <p className="text-sm text-[rgb(var(--text-secondary))]">Browse modules, permissions &amp; API endpoints</p>
        </div>
      </motion.div>

      {!connected && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
          <WifiOff className="w-4 h-4 text-amber-400" />
          <p className="text-sm text-amber-300">Start the engine on port {enginePort} to explore the solution.</p>
        </motion.div>
      )}

      {/* Tab Bar + Search */}
      <div className="flex items-center gap-2">
        <div className="flex gap-1">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer",
                tab === t.id
                  ? "bg-[rgb(var(--surface-elevated))] text-[rgb(var(--text-primary))] border border-[rgb(var(--border-subtle))]"
                  : "text-[rgb(var(--text-muted))] hover:text-[rgb(var(--text-secondary))]"
              )}>
              <t.icon className="w-3.5 h-3.5" />
              {t.label}
              {connected && <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded-full bg-[rgb(var(--surface-base))]">{t.count}</span>}
            </button>
          ))}
        </div>
        {tab !== "modules" && (
          <div className="flex-1 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[rgb(var(--surface-elevated))] border border-[rgb(var(--border-subtle))] max-w-xs ml-auto">
            <Search className="w-3.5 h-3.5 text-[rgb(var(--text-muted))]" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder={`Search ${tab}...`}
              className="flex-1 bg-transparent text-xs text-[rgb(var(--text-primary))] outline-none placeholder:text-[rgb(var(--text-muted))]" />
          </div>
        )}
      </div>

      {/* Content */}
      <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card divide-y divide-[rgb(var(--border-subtle))]">
        {!connected ? (
          <div className="flex flex-col items-center justify-center py-12 text-[rgb(var(--text-muted))]">
            <FolderTree className="w-10 h-10 opacity-20 mb-3" />
            <p className="text-sm">Connect engine to browse</p>
          </div>
        ) : tab === "modules" ? (
          modules.length === 0 ? (
            <div className="p-8 text-center text-sm text-[rgb(var(--text-muted))]">No modules found</div>
          ) : modules.map(mod => (
            <div key={mod.name}>
              <button onClick={() => toggleModule(mod.name)}
                className="w-full flex items-center gap-3 px-5 py-3.5 hover:bg-[rgb(var(--surface-hover))] transition-colors text-left cursor-pointer">
                {expandedModules.has(mod.name)
                  ? <ChevronDown className="w-4 h-4 text-[rgb(var(--text-muted))]" />
                  : <ChevronRight className="w-4 h-4 text-[rgb(var(--text-muted))]" />}
                <span className="text-sm font-semibold text-[rgb(var(--text-primary))]">{mod.name}</span>
                <span className="text-xs text-[rgb(var(--text-muted))]">{mod.entityCount} entities · {mod.migrationCount} migrations</span>
              </button>
              {expandedModules.has(mod.name) && mod.entities.length > 0 && (
                <div className="pl-12 pb-3 space-y-1">
                  {mod.entities.map(e => (
                    <div key={e} className="text-xs text-[rgb(var(--text-secondary))] py-0.5">📄 {e}</div>
                  ))}
                </div>
              )}
            </div>
          ))
        ) : tab === "permissions" ? (
          Object.keys(filteredPermKeys).length === 0 ? (
            <div className="p-8 text-center text-sm text-[rgb(var(--text-muted))]">No permissions found</div>
          ) : (
            <div className="p-5 space-y-4">
              {Object.entries(filteredPermKeys).map(([category, perms]) => (
                <div key={category}>
                  <h4 className="text-[10px] font-semibold text-[rgb(var(--text-muted))] uppercase tracking-wider mb-2">{category}</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {perms.map(p => (
                      <div key={p.key} className="flex items-center gap-2 text-xs bg-[rgb(var(--surface-base))] px-3 py-2 rounded-lg hover:bg-[rgb(var(--surface-hover))] transition-colors">
                        <Shield className="w-3 h-3 text-amber-400 shrink-0" />
                        <div className="min-w-0">
                          <span className="text-[rgb(var(--text-secondary))] font-mono">{p.key}</span>
                          {p.nameEn && <span className="text-[rgb(var(--text-muted))] ml-2 text-[10px]">— {p.nameEn}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : tab === "endpoints" ? (
          filteredEndpoints.length === 0 ? (
            <div className="p-8 text-center text-sm text-[rgb(var(--text-muted))]">No endpoints found</div>
          ) : (
            <div className="divide-y divide-[rgb(var(--border-subtle))]">
              {filteredEndpoints.map((ep, i) => (
                <div key={i} className="flex items-center gap-3 px-5 py-2.5">
                  <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded uppercase", {
                    "bg-green-500/10 text-green-400": ep.method === "GET",
                    "bg-blue-500/10 text-blue-400": ep.method === "POST",
                    "bg-amber-500/10 text-amber-400": ep.method === "PUT",
                    "bg-red-500/10 text-red-400": ep.method === "DELETE",
                    "bg-purple-500/10 text-purple-400": ep.method === "PATCH",
                  })}>{ep.method}</span>
                  <span className="text-xs text-[rgb(var(--text-primary))] font-mono">{ep.route}</span>
                  <span className="text-[10px] text-[rgb(var(--text-muted))] ml-auto">{ep.controller}</span>
                </div>
              ))}
            </div>
          )
        ) : tab === "features" ? (
          <div className="p-5 space-y-3">
            <p className="text-xs text-[rgb(var(--text-muted))] mb-3">Discover features, architecture graph, and project stats.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <button onClick={() => run(() => engineApi.getFeatures(), "Feature List")}
                className="flex flex-col p-4 rounded-xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-emerald-500/20 hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left">
                <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 mb-2" />
                <span className="text-xs font-semibold text-[rgb(var(--text-primary))]">Feature Flags</span>
                <span className="text-[10px] text-[rgb(var(--text-muted))]">List all registered features</span>
              </button>
              <button onClick={() => run(() => engineApi.getGraph(), "Architecture Graph")}
                className="flex flex-col p-4 rounded-xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-violet-500/20 hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left">
                <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-violet-500 to-purple-500 mb-2" />
                <span className="text-xs font-semibold text-[rgb(var(--text-primary))]">Architecture Graph</span>
                <span className="text-[10px] text-[rgb(var(--text-muted))]">Module dependency graph</span>
              </button>
              <button onClick={() => run(() => engineApi.getStats(), "Project Stats")}
                className="flex flex-col p-4 rounded-xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-blue-500/20 hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left">
                <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 mb-2" />
                <span className="text-xs font-semibold text-[rgb(var(--text-primary))]">Project Stats</span>
                <span className="text-[10px] text-[rgb(var(--text-muted))]">Lines of code, file counts, etc.</span>
              </button>
              <button onClick={() => {
                const name = prompt("Feature name to toggle:");
                if (name) run(() => engineApi.toggleFeature(name), `Toggle: ${name}`);
              }}
                className="flex flex-col p-4 rounded-xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-amber-500/20 hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left">
                <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 mb-2" />
                <span className="text-xs font-semibold text-[rgb(var(--text-primary))]">Toggle Feature</span>
                <span className="text-[10px] text-[rgb(var(--text-muted))]">Enable/disable a feature flag</span>
              </button>
              <button onClick={() => {
                const query = prompt("Search query:");
                if (query) run(() => engineApi.searchCodebase(query), `Search: ${query}`);
              }}
                className="flex flex-col p-4 rounded-xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-pink-500/20 hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left">
                <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 mb-2" />
                <span className="text-xs font-semibold text-[rgb(var(--text-primary))]">Search Codebase</span>
                <span className="text-[10px] text-[rgb(var(--text-muted))]">Full-text search across all code</span>
              </button>
              <button onClick={() => {
                const mod = prompt("Module name to inspect:");
                if (mod) run(() => engineApi.inspectModule(mod), `Inspect: ${mod}`);
              }}
                className="flex flex-col p-4 rounded-xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-sky-500/20 hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left">
                <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-sky-500 to-blue-500 mb-2" />
                <span className="text-xs font-semibold text-[rgb(var(--text-primary))]">Inspect Module</span>
                <span className="text-[10px] text-[rgb(var(--text-muted))]">Deep-dive module structure</span>
              </button>
            </div>
            <h4 className="text-[10px] font-semibold text-[rgb(var(--text-muted))] uppercase tracking-wider mt-4 mb-2">Tenant Management</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <button onClick={async () => {
                try {
                  const tenants = await engineApi.getTenants();
                  const list = Array.isArray(tenants) ? tenants : (tenants as any)?.items ?? [];
                  toast.success(`${list.length} tenants found`);
                } catch { toast.error("Failed to load tenants"); }
              }}
                className="flex flex-col p-4 rounded-xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-teal-500/20 hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left">
                <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 mb-2" />
                <span className="text-xs font-semibold text-[rgb(var(--text-primary))]">List Tenants</span>
                <span className="text-[10px] text-[rgb(var(--text-muted))]">View all registered tenants</span>
              </button>
              <button onClick={() => {
                const id = prompt("Tenant ID to clone:");
                if (id) run(() => engineApi.cloneTenant(id), `Clone tenant: ${id}`);
              }}
                className="flex flex-col p-4 rounded-xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-cyan-500/20 hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left">
                <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 mb-2" />
                <span className="text-xs font-semibold text-[rgb(var(--text-primary))]">Clone Tenant</span>
                <span className="text-[10px] text-[rgb(var(--text-muted))]">Duplicate tenant with all data</span>
              </button>
              <button onClick={() => {
                const id = prompt("Tenant ID to export:");
                if (id) run(() => engineApi.exportTenant(id), `Export tenant: ${id}`);
              }}
                className="flex flex-col p-4 rounded-xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-indigo-500/20 hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left">
                <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 mb-2" />
                <span className="text-xs font-semibold text-[rgb(var(--text-primary))]">Export Tenant</span>
                <span className="text-[10px] text-[rgb(var(--text-muted))]">Export tenant data to file</span>
              </button>
            </div>
          </div>
        ) : null}
      </motion.div>

      {/* Quick Discover — all nexora list types */}
      {connected && (
        <section>
          <h2 className="text-xs font-semibold text-[rgb(var(--text-muted))] uppercase tracking-wider mb-3">
            Quick Discover (nexora list)
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              { type: "modules", label: "Modules", color: "from-violet-500 to-purple-500" },
              { type: "features", label: "Features", color: "from-blue-500 to-cyan-500" },
              { type: "routes", label: "Routes", color: "from-teal-500 to-emerald-500" },
              { type: "permissions", label: "Permissions", color: "from-amber-500 to-orange-500" },
              { type: "endpoints", label: "Endpoints", color: "from-green-500 to-emerald-500" },
              { type: "events", label: "Events", color: "from-pink-500 to-rose-500" },
              { type: "middleware", label: "Middleware", color: "from-indigo-500 to-violet-500" },
              { type: "seeders", label: "Seeders", color: "from-sky-500 to-blue-500" },
              { type: "bg-jobs", label: "BG Jobs", color: "from-red-500 to-rose-500" },
            ].map((item) => (
              <button
                key={item.type}
                onClick={() => run(() => engineApi.listDiagnostics(item.type), `List ${item.label}`)}
                className="flex flex-col items-center p-3.5 rounded-xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-[rgb(var(--border-default))] hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-center"
              >
                <div className={`w-2.5 h-2.5 rounded-full bg-gradient-to-r ${item.color} mb-2`} />
                <span className="text-xs font-semibold text-[rgb(var(--text-primary))]">{item.label}</span>
                <span className="text-[10px] text-[rgb(var(--text-muted))]">nexora list</span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
