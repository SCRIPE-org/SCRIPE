"use client";

import { engineApi } from "@/lib/engine-client";
import { useRunCommand } from "@/hooks/use-run-command";
import {
  Settings, Keyboard, Shield, Trash2, Download,
  RefreshCw, Loader2,
  Info, Wrench, Search, FileText
} from "lucide-react";

import { SHORTCUTS } from "@/hooks/use-shortcuts";

const shortcutGroups = [
  { title: "Navigation", items: SHORTCUTS.navigation },
  { title: "Actions", items: SHORTCUTS.actions },
  { title: "Terminal", items: SHORTCUTS.terminal },
  { title: "System", items: SHORTCUTS.system },
];

export default function SettingsPage() {
  const { run } = useRunCommand();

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
        <div className="space-y-4">
          {shortcutGroups.map((group) => (
            <div key={group.title}>
              <h3 className="text-xs font-medium text-[rgb(var(--text-muted))] uppercase tracking-wider mb-1.5 px-1">
                {group.title}
              </h3>
              <div className="rounded-2xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] overflow-hidden">
                {group.items.map((s, i) => (
                  <div
                    key={s.keys}
                    className={`flex items-center justify-between px-5 py-2.5 ${
                      i !== group.items.length - 1 ? "border-b border-[rgb(var(--border-subtle))]" : ""
                    }`}
                  >
                    <span className="text-sm text-[rgb(var(--text-secondary))]">{s.description}</span>
                    <kbd className="px-2.5 py-1 rounded-md bg-[rgb(var(--bg-base))] border border-[rgb(var(--border-subtle))] text-xs font-mono text-[rgb(var(--text-muted))]">
                      {s.keys}
                    </kbd>
                  </div>
                ))}
              </div>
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
            { label: "Platform Info", desc: "nexora info --json", icon: Info, color: "from-blue-500 to-cyan-500", action: () => run(() => engineApi.getInfo(), "Platform Info") },
            { label: "Doctor", desc: "Prerequisite check", icon: Search, color: "from-emerald-500 to-teal-500", action: () => run(() => engineApi.doctor(), "Doctor") },
            { label: "Install Deps", desc: "nexora install", icon: Download, color: "from-violet-500 to-purple-500", action: () => run(() => engineApi.install(), "Install") },
            { label: "Restore", desc: "dotnet restore + pnpm install", icon: RefreshCw, color: "from-sky-500 to-blue-500", action: () => run(() => engineApi.restore(), "Restore") },
            { label: "Clean Build", desc: "Remove bin/ obj/ .next/", icon: Trash2, color: "from-amber-500 to-orange-500", action: () => run(() => engineApi.clean({}), "Clean") },
            { label: "Deep Clean", desc: "Also node_modules", icon: Trash2, color: "from-red-500 to-rose-500", action: () => run(() => engineApi.clean({ deep: true }), "Deep Clean") },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                onClick={item.action}
                className="group flex flex-col p-4 rounded-2xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-[rgb(var(--border-default))] hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left"
              >
                <div className={`p-2 rounded-lg bg-gradient-to-br ${item.color} w-fit mb-2`}>
                  <Icon className="w-4 h-4 text-white" />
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
            { label: "Security Audit", desc: "Vulnerability scan", icon: Shield, color: "from-emerald-500 to-teal-500", action: () => run(() => engineApi.audit({}), "Security Audit") },
            { label: "Audit Frontend + Fix", desc: "Auto-fix frontend vulnerabilities", icon: Shield, color: "from-teal-500 to-emerald-500", action: () => run(() => engineApi.audit({ target: "frontend", fix: true }), "Audit Frontend Fix") },
            { label: "Generate Secrets", desc: "JWT + AES + Refresh keys", icon: Shield, color: "from-amber-500 to-orange-500", action: () => run(() => engineApi.generateSecrets({}), "Generate Secrets") },
            { label: "Apply Secrets", desc: "Write to appsettings.json", icon: Shield, color: "from-violet-500 to-purple-500", action: () => run(() => engineApi.generateSecrets({ apply: true }), "Apply Secrets") },
            { label: "Secrets → .env", desc: "Write secrets to .env file", icon: Shield, color: "from-fuchsia-500 to-pink-500", action: () => run(() => engineApi.generateSecrets({ env: true }), "Secrets to .env") },
            { label: "Release Patch", desc: "Bump patch + changelog", icon: FileText, color: "from-blue-500 to-cyan-500", action: () => run(() => engineApi.release({ level: "patch" }), "Release Patch") },
            { label: "Release Minor", desc: "Feature release", icon: FileText, color: "from-sky-500 to-blue-500", action: () => run(() => engineApi.release({ level: "minor" }), "Release Minor") },
            { label: "Release Major", desc: "Breaking change release", icon: FileText, color: "from-red-500 to-rose-500", action: () => run(() => engineApi.release({ level: "major" }), "Release Major") },
            { label: "Release + Tag", desc: "Bump minor + git tag + push", icon: FileText, color: "from-indigo-500 to-violet-500", action: () => run(() => engineApi.release({ level: "minor", tag: true }), "Release + Tag") },
            { label: "Changelog Only", desc: "Update CHANGELOG.md only", icon: FileText, color: "from-slate-500 to-zinc-500", action: () => run(() => engineApi.release({ level: "patch", changelogOnly: true }), "Changelog Only") },
            { label: "Release (Dry Run)", desc: "Preview version bump", icon: FileText, color: "from-gray-500 to-slate-500", action: () => run(() => engineApi.release({ level: "patch", dryRun: true }), "Release Dry Run") },
            { label: "Restore (Frozen)", desc: "CI mode — frozen lockfile", icon: RefreshCw, color: "from-cyan-500 to-sky-500", action: () => run(() => engineApi.restore({ frozen: true }), "Restore Frozen") },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                onClick={item.action}
                className="group flex flex-col p-4 rounded-2xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-[rgb(var(--border-default))] hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left"
              >
                <div className={`p-2 rounded-lg bg-gradient-to-br ${item.color} w-fit mb-2`}>
                  <Icon className="w-4 h-4 text-white" />
                </div>
                <div className="text-sm font-semibold text-[rgb(var(--text-primary))]">{item.label}</div>
                <div className="text-xs text-[rgb(var(--text-muted))] mt-0.5">{item.desc}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Rebrand */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <Wrench className="w-4 h-4 text-pink-400" />
          <h2 className="text-sm font-semibold text-[rgb(var(--text-secondary))] uppercase tracking-wider">
            Rebrand
          </h2>
        </div>
        <div className="rounded-2xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] p-6 space-y-4">
          <p className="text-xs text-[rgb(var(--text-muted))]">
            Rename the entire platform (namespaces, configs, package names). Always preview with Dry Run first.
          </p>
          <div className="flex gap-3">
            <input
              id="rebrand-name"
              type="text"
              placeholder="New brand name"
              className="flex-1 px-3 py-2 rounded-lg bg-[rgb(var(--bg-base))] border border-[rgb(var(--border-subtle))] text-sm text-[rgb(var(--text-primary))] placeholder:text-[rgb(var(--text-muted))] focus:outline-none focus:ring-1 focus:ring-pink-500/50"
            />
            <button
              onClick={() => {
                const name = (document.getElementById("rebrand-name") as HTMLInputElement)?.value;
                if (name) run(() => engineApi.rebrand(name, { dryRun: true }), `Rebrand Dry Run → ${name}`);
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-slate-500 to-zinc-500 text-white text-sm font-semibold hover:from-slate-600 hover:to-zinc-600 transition-all"
            >
              Dry Run
            </button>
            <button
              onClick={() => {
                const name = (document.getElementById("rebrand-name") as HTMLInputElement)?.value;
                if (name && confirm(`Are you sure you want to rebrand to "${name}"? This modifies many files.`))
                  run(() => engineApi.rebrand(name, { confirm: true }), `Rebrand → ${name}`);
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-white text-sm font-semibold hover:from-pink-600 hover:to-rose-600 transition-all"
            >
              Rebrand
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
