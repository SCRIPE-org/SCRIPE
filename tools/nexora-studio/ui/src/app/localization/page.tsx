"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { engineApi, type ModuleInfo } from "@/lib/engine-client";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Languages, CheckCircle2, AlertCircle, Loader2,
  FileCheck, FilePlus, RefreshCw, BookOpen
} from "lucide-react";

export default function LocalizationPage() {
  const router = useRouter();
  const [lastResult, setLastResult] = useState<{ id: string; label: string } | null>(null);
  const [newLang, setNewLang] = useState("");
  const [syncModule, setSyncModule] = useState("");
  const [includeDocs, setIncludeDocs] = useState(false);

  const { data: modules = [] } = useQuery<ModuleInfo[]>({
    queryKey: ["modules"],
    queryFn: () => engineApi.getModules(),
  });

  const validateLocales = useMutation({
    mutationFn: (opts: { fix?: boolean; docs?: boolean }) => engineApi.validateLocales(opts),
    onSuccess: (data: { id: string }) => setLastResult({ id: data.id, label: "Validate Locales" }),
  });

  const addLocale = useMutation({
    mutationFn: () => engineApi.addLocale(newLang, includeDocs),
    onSuccess: (data: { id: string }) => {
      setLastResult({ id: data.id, label: `Add locale: ${newLang}` });
      setNewLang("");
    },
  });

  const syncLocales = useMutation({
    mutationFn: () => engineApi.syncLocales(syncModule || undefined),
    onSuccess: (data: { id: string }) => setLastResult({ id: data.id, label: "Sync Locales" }),
  });

  const anyPending = validateLocales.isPending || addLocale.isPending || syncLocales.isPending;
  const anyError = validateLocales.error || addLocale.error || syncLocales.error;

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/20">
          <Languages className="w-6 h-6 text-amber-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[rgb(var(--text-primary))]">Localization</h1>
          <p className="text-sm text-[rgb(var(--text-muted))]">
            Validate, add, and sync translation keys across EN/AR and all supported languages
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={() => validateLocales.mutate({})}
          disabled={anyPending}
          className="group flex flex-col p-5 rounded-2xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-[rgb(var(--border-default))] hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left"
        >
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 w-fit mb-3">
            {validateLocales.isPending ? <Loader2 className="w-5 h-5 text-white animate-spin" /> : <FileCheck className="w-5 h-5 text-white" />}
          </div>
          <div className="text-sm font-semibold text-[rgb(var(--text-primary))]">Validate</div>
          <div className="text-xs text-[rgb(var(--text-muted))] mt-1">Check EN↔AR parity</div>
        </button>

        <button
          onClick={() => validateLocales.mutate({ fix: true })}
          disabled={anyPending}
          className="group flex flex-col p-5 rounded-2xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-[rgb(var(--border-default))] hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left"
        >
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 w-fit mb-3">
            {validateLocales.isPending ? <Loader2 className="w-5 h-5 text-white animate-spin" /> : <FileCheck className="w-5 h-5 text-white" />}
          </div>
          <div className="text-sm font-semibold text-[rgb(var(--text-primary))]">Validate + Fix</div>
          <div className="text-xs text-[rgb(var(--text-muted))] mt-1">Add [MISSING] placeholders</div>
        </button>

        <button
          onClick={() => validateLocales.mutate({ docs: true })}
          disabled={anyPending}
          className="group flex flex-col p-5 rounded-2xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-[rgb(var(--border-default))] hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left"
        >
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 w-fit mb-3">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div className="text-sm font-semibold text-[rgb(var(--text-primary))]">Validate Docs</div>
          <div className="text-xs text-[rgb(var(--text-muted))] mt-1">Include 7-language docs</div>
        </button>

        <button
          onClick={() => syncLocales.mutate()}
          disabled={anyPending}
          className="group flex flex-col p-5 rounded-2xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-[rgb(var(--border-default))] hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left"
        >
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 w-fit mb-3">
            {syncLocales.isPending ? <Loader2 className="w-5 h-5 text-white animate-spin" /> : <RefreshCw className="w-5 h-5 text-white" />}
          </div>
          <div className="text-sm font-semibold text-[rgb(var(--text-primary))]">Sync All</div>
          <div className="text-xs text-[rgb(var(--text-muted))] mt-1">Sync missing keys across languages</div>
        </button>
      </div>

      {/* Add Language & Sync Module */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Add Language */}
        <div className="rounded-2xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <FilePlus className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-semibold text-[rgb(var(--text-primary))]">Add Language</h2>
          </div>
          <p className="text-xs text-[rgb(var(--text-muted))]">
            Scaffold locale files for a new language (e.g., fr, de, es, ru, zh)
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={newLang}
              onChange={(e) => setNewLang(e.target.value.toLowerCase())}
              placeholder="Language code (e.g. fr)"
              maxLength={5}
              className="flex-1 px-3 py-2 rounded-lg bg-[rgb(var(--bg-base))] border border-[rgb(var(--border-subtle))] text-sm text-[rgb(var(--text-primary))] placeholder:text-[rgb(var(--text-muted))] focus:outline-none focus:ring-1 focus:ring-blue-500/50"
            />
            <label className="flex items-center gap-1.5 text-xs text-[rgb(var(--text-secondary))]">
              <input
                type="checkbox"
                checked={includeDocs}
                onChange={(e) => setIncludeDocs(e.target.checked)}
                className="rounded"
              />
              + Docs
            </label>
          </div>
          <button
            onClick={() => addLocale.mutate()}
            disabled={!newLang || addLocale.isPending}
            className="w-full py-2 px-4 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-sm font-semibold hover:from-blue-600 hover:to-cyan-600 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            {addLocale.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <FilePlus className="w-4 h-4" />}
            Add Language
          </button>
        </div>

        {/* Sync Module */}
        <div className="rounded-2xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-violet-400" />
            <h2 className="text-base font-semibold text-[rgb(var(--text-primary))]">Sync Module Locales</h2>
          </div>
          <p className="text-xs text-[rgb(var(--text-muted))]">
            Sync missing keys for a specific module across all languages
          </p>
          <select
            value={syncModule}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSyncModule(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[rgb(var(--bg-base))] border border-[rgb(var(--border-subtle))] text-sm text-[rgb(var(--text-primary))] focus:outline-none focus:ring-1 focus:ring-blue-500/50"
          >
            <option value="">All Modules</option>
            {modules.map((m: ModuleInfo) => (
              <option key={m.name} value={m.name}>{m.name}</option>
            ))}
          </select>
          <button
            onClick={() => syncLocales.mutate()}
            disabled={syncLocales.isPending}
            className="w-full py-2 px-4 rounded-xl bg-gradient-to-r from-violet-500 to-purple-500 text-white text-sm font-semibold hover:from-violet-600 hover:to-purple-600 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            {syncLocales.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            Sync Locales
          </button>
        </div>
      </div>

      {/* Result */}
      {lastResult && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-sm text-emerald-300">
            {lastResult.label} started! Track in{" "}
            <button onClick={() => router.push("/terminal")} className="underline font-medium">Terminal</button>
          </span>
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
