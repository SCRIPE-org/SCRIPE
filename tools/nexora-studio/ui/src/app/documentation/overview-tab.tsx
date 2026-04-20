"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, Play, RefreshCw, CheckCircle2, Download, Trash2, BarChart3, GitCompare, List, Shield, AlertTriangle, Clock, BookOpen, Search } from "lucide-react";
import { StatCard, ActionBtn, HealthBadge, HealthBar } from "./components";
import { engineApi } from "@/lib/engine-client";
import { useRunCommand } from "@/hooks/use-run-command";
import { toast } from "sonner";

interface OverviewProps {
  stats: any; health: any[]; langs: any[]; stale: any[];
  lang: string; setActiveTab: (t: string) => void;
  onSearch: (q: string) => void; searchResults: any[];
  searching: boolean; onFileClick: (f: string) => void;
}

export function OverviewTab({ stats, health, langs, stale, lang, setActiveTab, onSearch, searchResults, searching, onFileClick }: OverviewProps) {
  const { run } = useRunCommand();
  const avgHealth = stats?.avgHealth || (health.length > 0 ? Math.round(health.reduce((s, h) => s + h.score, 0) / health.length) : 0);
  const syncedLangs = langs.filter(l => l.synced).length;
  const excellent = health.filter(h => h.score >= 90).length;
  const good = health.filter(h => h.score >= 70 && h.score < 90).length;
  const needsWork = health.filter(h => h.score >= 50 && h.score < 70).length;
  const poor = health.filter(h => h.score < 50).length;
  const lowHealth = health.filter(h => h.score < 70);

  const [sq, setSq] = useState("");

  const handleSync = () => run(() => engineApi.docsSync({ lang }), `Docs Sync (${lang})`);
  const handleSyncClean = () => run(() => engineApi.docsSync({ clean: true, lang }), `Docs Sync Clean (${lang})`);
  const handleValidate = () => run(() => engineApi.docsValidate({ strict: true, lang }), `Docs Validate (${lang})`);
  const handleExport = () => run(() => engineApi.docsExport({ toc: true, singleFile: true, lang }), `Docs Export (${lang})`);
  const handleClean = () => run(() => engineApi.docsClean({ lang }), `Docs Clean (${lang})`);
  const handleCoverage = () => run(() => engineApi.docsCoverage({ lang }), `Docs Coverage (${lang})`);
  const handleDiff = () => run(() => engineApi.docsDiff({ lang }), `Docs Diff (${lang})`);
  const handleList = () => run(() => engineApi.docsList({ lang }), `Docs List (${lang})`);
  const handleCi = () => run(() => engineApi.docsCi({ lang }), `Docs CI Check (${lang})`);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <StatCard icon={FileText} label="Total Pages" value={stats?.totalPages ?? "—"} accent="bg-violet-500" delay={0} />
        <StatCard icon={BookOpen} label="Total Words" value={stats?.totalWords?.toLocaleString() ?? "—"} accent="bg-blue-500" delay={0.05} />
        <StatCard icon={Clock} label="Avg Read Time" value={stats?.avgReadingTimeMin ? `${stats.avgReadingTimeMin}m` : "—"} accent="bg-cyan-500" delay={0.1} />
        <StatCard icon={AlertTriangle} label="Avg Health" value={avgHealth > 0 ? avgHealth : "—"} accent="bg-emerald-500" delay={0.15} />
        <StatCard icon={FileText} label="Languages" value={`${syncedLangs}/${langs.length || 7}`} accent="bg-amber-500" delay={0.2} />
      </div>

      {health.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-5">
          <h2 className="text-sm font-semibold text-[rgb(var(--text-primary))] mb-3">Health Distribution</h2>
          <div className="space-y-2">
            <HealthBar label="Excellent (90+)" count={excellent} total={health.length} color="bg-emerald-500" />
            <HealthBar label="Good (70-89)" count={good} total={health.length} color="bg-amber-500" />
            <HealthBar label="Needs Work (50-69)" count={needsWork} total={health.length} color="bg-orange-500" />
            <HealthBar label="Poor (<50)" count={poor} total={health.length} color="bg-red-500" />
          </div>
        </motion.div>
      )}

      <div>
        <h2 className="text-sm font-semibold text-[rgb(var(--text-primary))] mb-3">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
          <ActionBtn icon={Play} title="Sync Docs" desc={`Generate (${lang})`} accent="bg-emerald-500" onClick={handleSync} delay={0.05} />
          <ActionBtn icon={RefreshCw} title="Sync Clean" desc={`Clean rebuild (${lang})`} accent="bg-teal-500" onClick={handleSyncClean} delay={0.07} />
          <ActionBtn icon={CheckCircle2} title="Validate" desc={`Quality audit (${lang})`} accent="bg-blue-500" onClick={handleValidate} delay={0.09} />
          <ActionBtn icon={Download} title="Export HTML" desc={`Export with TOC (${lang})`} accent="bg-violet-500" onClick={handleExport} delay={0.11} />
          <ActionBtn icon={Trash2} title="Clean Docs" desc={`Remove generated (${lang})`} accent="bg-red-500" onClick={handleClean} delay={0.13} />
        </div>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-[rgb(var(--text-primary))] mb-3">Analysis & Reports</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <ActionBtn icon={BarChart3} title="Coverage" desc="Nav vs generated pages" accent="bg-indigo-500" onClick={handleCoverage} delay={0.05} />
          <ActionBtn icon={GitCompare} title="Diff" desc="Changes since last sync" accent="bg-pink-500" onClick={handleDiff} delay={0.07} />
          <ActionBtn icon={List} title="List Pages" desc="All docs with filters" accent="bg-cyan-500" onClick={handleList} delay={0.09} />
          <ActionBtn icon={Shield} title="CI Check" desc="Full pipeline validation" accent="bg-orange-500" onClick={handleCi} delay={0.11} />
        </div>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-[rgb(var(--text-primary))] mb-3">Search Documentation</h2>
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--text-muted))]" />
            <input value={sq} onChange={e => setSq(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") onSearch(sq); }}
              placeholder="Search across all docs..."
              className="w-full pl-9 pr-3 py-2.5 bg-[rgb(var(--bg-secondary))] border border-[rgb(var(--border-primary))] rounded-lg text-sm text-[rgb(var(--text-primary))] placeholder:text-[rgb(var(--text-muted))] focus:outline-none focus:border-[rgb(var(--accent-primary))]" />
          </div>
          <button onClick={() => onSearch(sq)} disabled={searching}
            className="glass-card px-4 py-2 text-xs font-medium hover:border-[rgb(var(--accent-primary))] transition-all">
            {searching ? "..." : "Search"}
          </button>
        </div>
        {searchResults.length > 0 && (
          <div className="mt-3 space-y-2 max-h-64 overflow-y-auto">
            {searchResults.map((r, i) => (
              <div key={i} className="glass-card p-3 cursor-pointer hover:border-[rgb(var(--accent-primary))] transition-all"
                onClick={() => onFileClick(r.file)}>
                <div className="flex items-center gap-2 mb-1">
                  <FileText className="w-3.5 h-3.5 text-violet-400" />
                  <span className="text-xs font-medium text-[rgb(var(--text-primary))]">{r.file}</span>
                  <span className="text-[10px] text-[rgb(var(--text-muted))]">line {r.line}</span>
                </div>
                <pre className="text-[11px] text-[rgb(var(--text-muted))] whitespace-pre-wrap line-clamp-2">{r.context}</pre>
              </div>
            ))}
          </div>
        )}
      </div>

      {stale.length > 0 && (
        <div className="glass-card p-4 border-amber-500/30">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-semibold text-amber-400">{stale.length} stale pages (90+ days)</span>
          </div>
          <div className="space-y-1.5">
            {stale.slice(0, 5).map(s => (
              <div key={s.file} className="flex items-center justify-between text-xs">
                <span className="text-[rgb(var(--text-muted))]">{s.file}</span>
                <span className="text-amber-400">{s.daysSince}d ago</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {lowHealth.length > 0 && avgHealth > 0 && (
        <div className="glass-card p-4 border-orange-500/30">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-orange-400" />
            <span className="text-sm font-semibold text-orange-400">{lowHealth.length} pages need attention</span>
          </div>
          <div className="space-y-1.5">
            {lowHealth.slice(0, 5).map(h => (
              <div key={h.slug} className="flex items-center justify-between text-xs">
                <span className="text-[rgb(var(--text-muted))]">{h.slug}</span>
                <HealthBadge score={h.score} />
              </div>
            ))}
            {lowHealth.length > 5 && (
              <button onClick={() => setActiveTab("health")} className="text-[11px] text-violet-400 hover:underline mt-1">
                View all {lowHealth.length} pages →
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}


