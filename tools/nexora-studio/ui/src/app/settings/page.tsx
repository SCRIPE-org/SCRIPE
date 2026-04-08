"use client";

import { useState } from "react";
import { engineApi } from "@/lib/engine-client";
import { useMutation } from "@tanstack/react-query";
import {
  Settings, Keyboard, Shield, Trash2, Download,
  RefreshCw, Loader2, CheckCircle2, AlertCircle,
  Info, Wrench, Search, FileText
} from "lucide-react";

const shortcuts = [
  { keys: "Ctrl + 1-9", action: "Navigate to page by index" },
  { keys: "Ctrl + K", action: "Focus command palette / search" },
  { keys: "Ctrl + `", action: "Open Terminal" },
  { keys: "Ctrl + B", action: "Toggle Sidebar" },
  { keys: "Ctrl + Shift + B", action: "Build All" },
  { keys: "Ctrl + Shift + D", action: "Start Dev Servers" },
  { keys: "Ctrl + Shift + R", action: "Run Migrations (all)" },
  { keys: "Ctrl + Shift + P", action: "Run Doctor" },
  { keys: "Escape", action: "Close modals / dialogs" },
];

export default function SettingsPage() {
  const [lastResult, setLastResult] = useState<{ label: string } | null>(null);

  const cleanAction = useMutation({
    mutationFn: (opts: { deep?: boolean; dryRun?: boolean }) => engineApi.clean(opts),
    onSuccess: (_: { id: string }, vars: { deep?: boolean; dryRun?: boolean }) => setLastResult({ label: vars.dryRun ? "Clean (dry run)" : "Clean" }),
  });

  const installAction = useMutation({
    mutationFn: () => engineApi.install(),
    onSuccess: () => setLastResult({ label: "Install Dependencies" }),
  });

  const restoreAction = useMutation({
    mutationFn: (opts: { frozen?: boolean } | undefined) => engineApi.restore(opts),
    onSuccess: () => setLastResult({ label: "Restore" }),
  });

  const auditAction = useMutation({
    mutationFn: (opts: { target?: string; fix?: boolean } | undefined) => engineApi.audit(opts),
    onSuccess: () => setLastResult({ label: "Security Audit" }),
  });

  const infoAction = useMutation({
    mutationFn: () => engineApi.getInfo(),
    onSuccess: () => setLastResult({ label: "Platform Info" }),
  });

  const doctorAction = useMutation({
    mutationFn: () => engineApi.doctor(),
    onSuccess: () => setLastResult({ label: "Doctor Check" }),
  });

  const secretsAction = useMutation({
    mutationFn: (opts: { apply?: boolean; env?: boolean }) => engineApi.generateSecrets(opts),
    onSuccess: () => setLastResult({ label: "Generate Secrets" }),
  });

  const releaseAction = useMutation({
    mutationFn: (opts: { level: string; dryRun?: boolean }) => engineApi.release(opts),
    onSuccess: () => setLastResult({ label: "Release" }),
  });

  const anyPending = cleanAction.isPending || installAction.isPending || restoreAction.isPending ||
    auditAction.isPending || infoAction.isPending || doctorAction.isPending ||
    secretsAction.isPending || releaseAction.isPending;

  const anyError = cleanAction.error || installAction.error || restoreAction.error ||
    auditAction.error || infoAction.error || doctorAction.error ||
    secretsAction.error || releaseAction.error;

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-gradient-to-br from-slate-500/20 to-zinc-500/20 border border-slate-500/20">
          <Settings className="w-6 h-6 text-slate-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[rgb(var(--text-primary))]">Settings & Utilities</h1>
          <p className="text-sm text-[rgb(var(--text-muted))]">
            Shortcuts, diagnostics, cleanup, secrets, and release management
          </p>
        </div>
      </div>

      {/* Keyboard Shortcuts */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <Keyboard className="w-4 h-4 text-blue-400" />
          <h2 className="text-sm font-semibold text-[rgb(var(--text-secondary))] uppercase tracking-wider">
            Keyboard Shortcuts
          </h2>
        </div>
        <div className="rounded-2xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] overflow-hidden">
          {shortcuts.map((s, i) => (
            <div
              key={s.keys}
              className={`flex items-center justify-between px-5 py-3 ${
                i !== shortcuts.length - 1 ? "border-b border-[rgb(var(--border-subtle))]" : ""
              }`}
            >
              <span className="text-sm text-[rgb(var(--text-secondary))]">{s.action}</span>
              <kbd className="px-2.5 py-1 rounded-md bg-[rgb(var(--bg-base))] border border-[rgb(var(--border-subtle))] text-xs font-mono text-[rgb(var(--text-muted))]">
                {s.keys}
              </kbd>
            </div>
          ))}
        </div>
      </section>

      {/* Diagnostics & Utilities */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <Wrench className="w-4 h-4 text-violet-400" />
          <h2 className="text-sm font-semibold text-[rgb(var(--text-secondary))] uppercase tracking-wider">
            Diagnostics & Utilities
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { label: "Platform Info", desc: "nexora info --json", icon: Info, color: "from-blue-500 to-cyan-500", action: () => infoAction.mutate(), pending: infoAction.isPending },
            { label: "Doctor", desc: "Prerequisite check", icon: Search, color: "from-emerald-500 to-teal-500", action: () => doctorAction.mutate(), pending: doctorAction.isPending },
            { label: "Install Deps", desc: "nexora install", icon: Download, color: "from-violet-500 to-purple-500", action: () => installAction.mutate(), pending: installAction.isPending },
            { label: "Restore", desc: "dotnet restore + pnpm install", icon: RefreshCw, color: "from-sky-500 to-blue-500", action: () => restoreAction.mutate(undefined), pending: restoreAction.isPending },
            { label: "Clean Build", desc: "Remove bin/ obj/ .next/", icon: Trash2, color: "from-amber-500 to-orange-500", action: () => cleanAction.mutate({}), pending: cleanAction.isPending },
            { label: "Deep Clean", desc: "Also node_modules", icon: Trash2, color: "from-red-500 to-rose-500", action: () => cleanAction.mutate({ deep: true }), pending: cleanAction.isPending },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                onClick={item.action}
                disabled={anyPending}
                className="group flex flex-col p-4 rounded-2xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-[rgb(var(--border-default))] hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left"
              >
                <div className={`p-2 rounded-lg bg-gradient-to-br ${item.color} w-fit mb-2`}>
                  {item.pending ? <Loader2 className="w-4 h-4 text-white animate-spin" /> : <Icon className="w-4 h-4 text-white" />}
                </div>
                <div className="text-sm font-semibold text-[rgb(var(--text-primary))]">{item.label}</div>
                <div className="text-xs text-[rgb(var(--text-muted))] mt-0.5">{item.desc}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Security & Release */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <Shield className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-[rgb(var(--text-secondary))] uppercase tracking-wider">
            Security & Release
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { label: "Security Audit", desc: "Vulnerability scan", icon: Shield, color: "from-emerald-500 to-teal-500", action: () => auditAction.mutate({}), pending: auditAction.isPending },
            { label: "Generate Secrets", desc: "JWT + AES + Refresh keys", icon: Shield, color: "from-amber-500 to-orange-500", action: () => secretsAction.mutate({}), pending: secretsAction.isPending },
            { label: "Apply Secrets", desc: "Write to appsettings.json", icon: Shield, color: "from-violet-500 to-purple-500", action: () => secretsAction.mutate({ apply: true }), pending: secretsAction.isPending },
            { label: "Release Patch", desc: "Bump + changelog", icon: FileText, color: "from-blue-500 to-cyan-500", action: () => releaseAction.mutate({ level: "patch" }), pending: releaseAction.isPending },
            { label: "Release Minor", desc: "Feature release", icon: FileText, color: "from-sky-500 to-blue-500", action: () => releaseAction.mutate({ level: "minor" }), pending: releaseAction.isPending },
            { label: "Release (Dry Run)", desc: "Preview version bump", icon: FileText, color: "from-slate-500 to-zinc-500", action: () => releaseAction.mutate({ level: "patch", dryRun: true }), pending: releaseAction.isPending },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                onClick={item.action}
                disabled={anyPending}
                className="group flex flex-col p-4 rounded-2xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-[rgb(var(--border-default))] hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left"
              >
                <div className={`p-2 rounded-lg bg-gradient-to-br ${item.color} w-fit mb-2`}>
                  {item.pending ? <Loader2 className="w-4 h-4 text-white animate-spin" /> : <Icon className="w-4 h-4 text-white" />}
                </div>
                <div className="text-sm font-semibold text-[rgb(var(--text-primary))]">{item.label}</div>
                <div className="text-xs text-[rgb(var(--text-muted))] mt-0.5">{item.desc}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Result */}
      {lastResult && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-sm text-emerald-300">{lastResult.label} started! Check Terminal for output.</span>
        </div>
      )}
      {anyError && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          <span className="text-sm text-red-300">{(anyError as Error).message}</span>
        </div>
      )}
    </div>
  );
}
