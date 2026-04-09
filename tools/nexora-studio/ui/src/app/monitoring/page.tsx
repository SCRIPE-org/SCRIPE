"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Activity, Filter, Pause, Play, Trash2, CheckCircle2, XCircle, AlertTriangle, Zap, WifiOff, RefreshCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { engineApi, getEnginePort, type ActivityItem } from "@/lib/engine-client";
import { useEngine } from "@/hooks/use-engine";
import { useRunCommand } from "@/hooks/use-run-command";
import { toast } from "sonner";

type StatusFilter = "all" | "success" | "failed" | "warning" | "info";

export default function MonitoringPage() {
  const { connected, onActivity, enginePort } = useEngine({ enableSocket: true, pollInterval: 10_000 });
  const { run } = useRunCommand();
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [paused, setPaused] = useState(false);

  // H6 — Fetch activity with polling
  const fetchActivity = useCallback(async () => {
    if (!connected || paused) return;
    try {
      const data = await engineApi.getActivity(100);
      setActivity(data);
    } catch {}
  }, [connected, paused]);

  useEffect(() => {
    fetchActivity();
    const id = setInterval(fetchActivity, 5_000); // Poll every 5 seconds
    return () => clearInterval(id);
  }, [fetchActivity]);

  // H6 — Also subscribe to WebSocket for instant updates
  useEffect(() => {
    if (paused) return;
    const unsubscribe = onActivity((item) => {
      setActivity(prev => [item, ...prev].slice(0, 200));
    });
    return unsubscribe;
  }, [onActivity, paused]);

  // H5 — Wire the Clear button
  const clearActivity = () => {
    setActivity([]);
    toast.success("Activity log cleared");
  };

  // H5 — Filtered results
  const filtered = filter === "all" ? activity : activity.filter(a => a.status === filter);

  const statusIcons: Record<string, React.ReactNode> = {
    success: <CheckCircle2 className="w-4 h-4 text-green-400" />,
    failed: <XCircle className="w-4 h-4 text-red-400" />,
    warning: <AlertTriangle className="w-4 h-4 text-amber-400" />,
    info: <Zap className="w-4 h-4 text-blue-400" />,
  };

  const filterButtons: { value: StatusFilter; label: string; color: string }[] = [
    { value: "all", label: "All", color: "text-[rgb(var(--text-primary))]" },
    { value: "success", label: "Success", color: "text-green-400" },
    { value: "failed", label: "Failed", color: "text-red-400" },
    { value: "warning", label: "Warning", color: "text-amber-400" },
    { value: "info", label: "Info", color: "text-blue-400" },
  ];

  return (
    <div className="p-6 space-y-4 animate-fade-in">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-rose-600 flex items-center justify-center">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[rgb(var(--text-primary))]">Monitoring</h1>
            <p className="text-sm text-[rgb(var(--text-secondary))]">Real-time activity feed &amp; command history</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-[rgb(var(--text-muted))]">
          {connected && !paused && <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" /> Live</span>}
          {paused && <span className="text-amber-400">Paused</span>}
        </div>
      </motion.div>

      {!connected && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
          <WifiOff className="w-4 h-4 text-amber-400" />
          <p className="text-sm text-amber-300">Connect the engine on port {enginePort} to monitor activity.</p>
        </motion.div>
      )}

      {/* H5 — Toolbar: Filter + Pause + Clear (fully wired) */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Filter buttons */}
        {filterButtons.map(btn => (
          <button key={btn.value} onClick={() => setFilter(btn.value)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border",
              filter === btn.value
                ? `${btn.color} bg-[rgb(var(--surface-elevated))] border-[rgb(var(--border-subtle))]`
                : "text-[rgb(var(--text-muted))] border-transparent hover:bg-[rgb(var(--surface-elevated))]"
            )}>
            {btn.value === "all" ? <Filter className="w-3 h-3" /> : statusIcons[btn.value]}
            {btn.label}
            {btn.value !== "all" && (
              <span className="ml-1 text-[10px] opacity-60">
                ({activity.filter(a => a.status === btn.value).length})
              </span>
            )}
          </button>
        ))}

        <div className="flex-1" />

        {/* Pause button */}
        <button onClick={() => setPaused(!paused)}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border border-[rgb(var(--border-subtle))]",
            paused ? "text-green-400 bg-green-500/10" : "text-amber-400 hover:bg-amber-500/10"
          )}>
          {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
          {paused ? "Resume" : "Pause"}
        </button>

        {/* Clear button */}
        <button onClick={clearActivity}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-400 hover:bg-red-500/10 transition-all border border-[rgb(var(--border-subtle))]">
          <Trash2 className="w-3 h-3" /> Clear
        </button>
      </div>

      {/* ─── Ops Actions (Health Check, Logs, Storybook) ──────── */}
      {connected && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: "Health Check", desc: "nexora health", color: "from-emerald-500 to-teal-500", action: () => run(() => engineApi.healthCheck({}), "Health Check") },
            { label: "Readiness Check", desc: "nexora health --ready", color: "from-green-500 to-emerald-500", action: () => run(() => engineApi.healthCheck({ ready: true }), "Readiness Check") },
            { label: "Backend Logs", desc: "nexora logs backend", color: "from-blue-500 to-cyan-500", action: () => run(() => engineApi.viewLogs({ target: "backend" }), "Backend Logs") },
            { label: "Docker Logs", desc: "nexora logs docker", color: "from-violet-500 to-purple-500", action: () => run(() => engineApi.viewLogs({ target: "docker" }), "Docker Logs") },
            { label: "Error Logs", desc: "nexora logs backend --level Error", color: "from-red-500 to-rose-500", action: () => run(() => engineApi.viewLogs({ target: "backend", level: "Error" }), "Error Logs") },
            { label: "Recent Logs (1h)", desc: "nexora logs docker --since 1h", color: "from-amber-500 to-orange-500", action: () => run(() => engineApi.viewLogs({ target: "docker", since: "1h" }), "Recent Docker Logs") },
            { label: "Health Watch", desc: "nexora health --watch", color: "from-sky-500 to-blue-500", action: () => run(() => engineApi.healthCheck({ watch: true }), "Health Watch") },
            { label: "Storybook", desc: "nexora storybook", color: "from-pink-500 to-rose-500", action: () => run(() => engineApi.storybook({}), "Storybook") },
          ].map((item) => (
            <button key={item.label} onClick={item.action}
              className="flex flex-col p-3.5 rounded-xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-[rgb(var(--border-default))] hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left">
              <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${item.color} mb-2`} />
              <div className="text-xs font-semibold text-[rgb(var(--text-primary))]">{item.label}</div>
              <div className="text-[10px] text-[rgb(var(--text-muted))] mt-0.5">{item.desc}</div>
            </button>
          ))}
        </div>
      )}

      {/* Activity List */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="glass-card divide-y divide-[rgb(var(--border-subtle))]">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-[rgb(var(--text-muted))]">
            <Activity className="w-10 h-10 mb-3 opacity-20" />
            <p className="text-sm">{filter !== "all" ? `No ${filter} activities` : "No activity recorded yet"}</p>
            <p className="text-xs mt-1">Run commands from Dashboard, Terminal, or DevServer to see activity here</p>
          </div>
        ) : (
          filtered.map((item, i) => (
            <div key={item.id ?? i} className="flex items-start gap-3 px-5 py-3.5 hover:bg-[rgb(var(--surface-hover))] transition-colors">
              <div className="mt-0.5">{statusIcons[item.status] ?? statusIcons.info}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-[rgb(var(--text-primary))] font-medium">{item.title}</p>
                {item.detail && <p className="text-xs text-[rgb(var(--text-muted))] mt-0.5">{item.detail}</p>}
              </div>
              <span className="text-[10px] text-[rgb(var(--text-muted))] shrink-0">
                {item.created_at ?? item.createdAt ?? "just now"}
              </span>
            </div>
          ))
        )}
      </motion.div>
    </div>
  );
}
