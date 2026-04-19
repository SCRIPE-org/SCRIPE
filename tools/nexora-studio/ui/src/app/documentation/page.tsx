"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  BookOpen, RefreshCw, Search, FileText, Globe, Heart,
  AlertTriangle, Clock, FolderTree, Download, Play,
  CheckCircle2, XCircle, BarChart3, Languages,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { engineApi } from "@/lib/engine-client";
import { useEngine } from "@/hooks/use-engine";
import { useRunCommand } from "@/hooks/use-run-command";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

// ── Types ─────────────────────────────────────────────────────────
interface DocsStats {
  totalPages: number;
  totalWords: number;
  totalFlowcharts: number;
  totalCodeBlocks: number;
  avgReadingTimeMin: number;
}

interface DocsHealthEntry {
  slug: string;
  score: number;
  grade: string;
  file: string;
}

interface DocsLang {
  code: string;
  synced: boolean;
  pageCount: number;
}

interface DocsTreeNode {
  name: string;
  path: string;
  type: "dir" | "file";
  size?: number;
  modified?: string;
  children?: DocsTreeNode[];
}

interface SearchResult {
  file: string;
  line: number;
  context: string;
}

// ── Stat Card ─────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, accent, delay = 0 }: {
  icon: any; label: string; value: string | number; accent: string; delay?: number;
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="glass-card p-5 flex items-center gap-4">
      <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center shrink-0", accent)}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-[rgb(var(--text-primary))]">{value}</p>
        <p className="text-xs text-[rgb(var(--text-muted))]">{label}</p>
      </div>
    </motion.div>
  );
}

// ── Action Button ─────────────────────────────────────────────────
function ActionBtn({ icon: Icon, title, desc, accent, onClick, disabled = false, delay = 0 }: {
  icon: any; title: string; desc: string; accent: string; onClick: () => void; disabled?: boolean; delay?: number;
}) {
  return (
    <motion.button initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }} whileHover={disabled ? {} : { y: -2 }}
      onClick={onClick} disabled={disabled}
      className={cn(
        "glass-card p-4 text-left w-full flex items-start gap-3 transition-all",
        disabled ? "opacity-50 cursor-not-allowed" : "hover:border-[rgb(var(--accent-primary))]"
      )}>
      <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center shrink-0", accent)}>
        <Icon className="w-4 h-4 text-white" />
      </div>
      <div>
        <h3 className="text-sm font-semibold text-[rgb(var(--text-primary))]">{title}</h3>
        <p className="text-[11px] text-[rgb(var(--text-muted))] mt-0.5">{desc}</p>
      </div>
    </motion.button>
  );
}

// ── Health Badge ──────────────────────────────────────────────────
function HealthBadge({ score }: { score: number }) {
  const color = score >= 80 ? "text-emerald-400" : score >= 60 ? "text-amber-400" : "text-red-400";
  const bg = score >= 80 ? "bg-emerald-500/10" : score >= 60 ? "bg-amber-500/10" : "bg-red-500/10";
  return (
    <span className={cn("px-2 py-0.5 rounded-full text-xs font-bold", color, bg)}>
      {score}
    </span>
  );
}

// ── Main Page ─────────────────────────────────────────────────────
export default function DocumentationPage() {
  const { connected } = useEngine();
  const { run } = useRunCommand();

  const [stats, setStats] = useState<DocsStats | null>(null);
  const [health, setHealth] = useState<DocsHealthEntry[]>([]);
  const [langs, setLangs] = useState<DocsLang[]>([]);
  const [tree, setTree] = useState<DocsTreeNode[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [fileContent, setFileContent] = useState("");
  const [activeTab, setActiveTab] = useState<"overview" | "browse" | "health" | "languages">("overview");

  // ── Data Loading ──────────────────────────────────────────────
  const loadData = useCallback(async () => {
    if (!connected) return;
    try {
      const [s, h, l, t] = await Promise.all([
        engineApi.getDocsStats(),
        engineApi.getDocsHealth(),
        engineApi.getDocsLanguages(),
        engineApi.getDocsTree(),
      ]);
      setStats(s);
      setHealth(h);
      setLangs(l);
      setTree(t);
    } catch { /* engine not ready */ }
  }, [connected]);

  useEffect(() => { loadData(); }, [loadData]);

  // ── Actions (all use run() → auto-navigate to Terminal) ────
  const handleSync = () =>
    run(() => engineApi.docsSync({ clean: false }), "Docs Sync");

  const handleSyncClean = () =>
    run(() => engineApi.docsSync({ clean: true }), "Docs Sync (clean)");

  const handleValidate = () =>
    run(() => engineApi.docsValidate({ strict: true }), "Docs Validate");

  const handleExport = () =>
    run(() => engineApi.docsExport({ toc: true, singleFile: true }), "Docs Export HTML");

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const res = await engineApi.searchDocs(searchQuery, { limit: 30 });
      setSearchResults(res);
    } catch { toast.error("Search failed"); }
    setSearching(false);
  };

  const handleFileClick = async (filePath: string) => {
    setSelectedFile(filePath);
    try {
      const res = await engineApi.getDocsFile(filePath);
      setFileContent(res.content);
      if (activeTab !== "browse") setActiveTab("browse");
    } catch { toast.error("Failed to load file"); }
  };

  // ── Computed ──────────────────────────────────────────────────
  const avgHealth = health.length > 0
    ? Math.round(health.reduce((s, h) => s + h.score, 0) / health.length)
    : 0;
  const lowHealth = health.filter(h => h.score < 60);
  const syncedLangs = langs.filter(l => l.synced).length;
  const healthColor = avgHealth >= 80 ? "text-emerald-400" : avgHealth >= 60 ? "text-amber-400" : avgHealth > 0 ? "text-red-400" : "";

  // ── Tabs ──────────────────────────────────────────────────────
  const tabs = [
    { key: "overview" as const, label: "Overview", icon: BarChart3 },
    { key: "browse" as const, label: "Browse", icon: FolderTree },
    { key: "health" as const, label: "Health", icon: Heart },
    { key: "languages" as const, label: "Languages", icon: Languages },
  ];

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[rgb(var(--text-primary))]">Documentation</h1>
            <p className="text-sm text-[rgb(var(--text-muted))]">Manage, browse & audit generated docs</p>
          </div>
        </div>
        <button onClick={loadData}
          className="glass-card px-3 py-2 text-xs flex items-center gap-1.5 hover:border-[rgb(var(--accent-primary))] transition-all">
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </motion.div>

      {/* Tab Bar */}
      <div className="flex gap-1 p-1 glass-card w-fit">
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={cn(
              "px-4 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-all",
              activeTab === tab.key
                ? "bg-[rgb(var(--accent-primary))] text-white shadow-lg"
                : "text-[rgb(var(--text-muted))] hover:text-[rgb(var(--text-primary))]"
            )}>
            <tab.icon className="w-3.5 h-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* ═══ OVERVIEW TAB ═══ */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <StatCard icon={FileText} label="Total Pages" value={stats?.totalPages ?? "—"} accent="bg-violet-500" delay={0} />
            <StatCard icon={BookOpen} label="Total Words" value={stats?.totalWords?.toLocaleString() ?? "—"} accent="bg-blue-500" delay={0.05} />
            <StatCard icon={Clock} label="Avg Read Time" value={stats?.avgReadingTimeMin ? `${stats.avgReadingTimeMin}m` : "—"} accent="bg-cyan-500" delay={0.1} />
            <StatCard icon={Heart} label="Avg Health" value={avgHealth > 0 ? avgHealth : "—"} accent="bg-emerald-500" delay={0.15} />
            <StatCard icon={Globe} label="Languages" value={`${syncedLangs}/${langs.length || 7}`} accent="bg-amber-500" delay={0.2} />
          </div>

          {/* Actions Grid */}
          <div>
            <h2 className="text-sm font-semibold text-[rgb(var(--text-primary))] mb-3">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <ActionBtn icon={Play} title="Sync Docs" desc="Generate from source" accent="bg-emerald-500" onClick={handleSync} delay={0.1} />
              <ActionBtn icon={RefreshCw} title="Sync Clean" desc="Clean rebuild all" accent="bg-teal-500" onClick={handleSyncClean} delay={0.12} />
              <ActionBtn icon={CheckCircle2} title="Validate" desc="Run quality audit" accent="bg-blue-500" onClick={handleValidate} delay={0.15} />
              <ActionBtn icon={Download} title="Export HTML" desc="Export with TOC" accent="bg-violet-500" onClick={handleExport} delay={0.2} />
            </div>
          </div>

          {/* Search */}
          <div>
            <h2 className="text-sm font-semibold text-[rgb(var(--text-primary))] mb-3">Search Documentation</h2>
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--text-muted))]" />
                <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleSearch()}
                  placeholder="Search across all docs..."
                  className="w-full pl-9 pr-3 py-2.5 bg-[rgb(var(--bg-secondary))] border border-[rgb(var(--border-primary))] rounded-lg text-sm text-[rgb(var(--text-primary))] placeholder:text-[rgb(var(--text-muted))] focus:outline-none focus:border-[rgb(var(--accent-primary))]" />
              </div>
              <button onClick={handleSearch} disabled={searching}
                className="glass-card px-4 py-2 text-xs font-medium hover:border-[rgb(var(--accent-primary))] transition-all">
                {searching ? "..." : "Search"}
              </button>
            </div>
            {searchResults.length > 0 && (
              <div className="mt-3 space-y-2 max-h-64 overflow-y-auto">
                {searchResults.map((r, i) => (
                  <div key={i} className="glass-card p-3 cursor-pointer hover:border-[rgb(var(--accent-primary))] transition-all"
                    onClick={() => handleFileClick(r.file)}>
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

          {/* Health Summary */}
          {lowHealth.length > 0 && avgHealth > 0 && (
            <div className="glass-card p-4 border-amber-500/30">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span className="text-sm font-semibold text-amber-400">{lowHealth.length} pages need attention</span>
              </div>
              <div className="space-y-1.5">
                {lowHealth.slice(0, 5).map(h => (
                  <div key={h.slug} className="flex items-center justify-between text-xs">
                    <span className="text-[rgb(var(--text-muted))]">{h.slug}</span>
                    <HealthBadge score={h.score} />
                  </div>
                ))}
                {lowHealth.length > 5 && (
                  <button onClick={() => setActiveTab("health")}
                    className="text-[11px] text-violet-400 hover:underline mt-1">
                    View all {lowHealth.length} pages →
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═══ BROWSE TAB ═══ */}
      {activeTab === "browse" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* File Tree */}
          <div className="glass-card p-4 md:col-span-1 max-h-[600px] overflow-y-auto">
            <h3 className="text-sm font-semibold text-[rgb(var(--text-primary))] mb-3">File Tree</h3>
            {tree.length === 0 ? (
              <p className="text-xs text-[rgb(var(--text-muted))]">No docs generated yet. Run sync first.</p>
            ) : (
              <TreeView nodes={tree} onFileClick={handleFileClick} selectedFile={selectedFile} depth={0} />
            )}
          </div>
          {/* Rendered Markdown Preview */}
          <div className="glass-card p-4 md:col-span-2 max-h-[600px] overflow-y-auto">
            <h3 className="text-sm font-semibold text-[rgb(var(--text-primary))] mb-3">
              {selectedFile ? selectedFile : "Select a file to preview"}
            </h3>
            {selectedFile ? (
              <div className="prose prose-invert prose-sm max-w-none
                prose-headings:text-[rgb(var(--text-primary))]
                prose-p:text-[rgb(var(--text-secondary))]
                prose-a:text-violet-400
                prose-strong:text-[rgb(var(--text-primary))]
                prose-code:text-emerald-400 prose-code:bg-[rgb(var(--bg-inset))] prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded
                prose-pre:bg-[rgb(var(--bg-inset))] prose-pre:border prose-pre:border-[rgb(var(--border-subtle))]
                prose-table:text-xs prose-th:text-[rgb(var(--text-primary))] prose-td:text-[rgb(var(--text-secondary))]
                prose-hr:border-[rgb(var(--border-subtle))]
                prose-li:text-[rgb(var(--text-secondary))]
                prose-blockquote:border-violet-500/50 prose-blockquote:text-[rgb(var(--text-muted))]">
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                  {fileContent}
                </ReactMarkdown>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-[rgb(var(--text-muted))]">
                <BookOpen className="w-10 h-10 mb-3 opacity-30" />
                <p className="text-xs">Click a .md file in the tree to preview its rendered content.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══ HEALTH TAB ═══ */}
      {activeTab === "health" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[rgb(var(--text-primary))]">
              Page Health Scores ({health.length} pages)
            </h2>
            <div className="flex items-center gap-2 text-[11px] text-[rgb(var(--text-muted))]">
              <span className="text-emerald-400">●</span> 80+ Good
              <span className="text-amber-400 ml-2">●</span> 60-79 Fair
              <span className="text-red-400 ml-2">●</span> &lt;60 Poor
            </div>
          </div>
          <div className="space-y-2">
            {health.map((h, i) => (
              <motion.div key={h.slug} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.02 }}
                className="glass-card p-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileText className="w-4 h-4 text-[rgb(var(--text-muted))]" />
                  <div>
                    <span className="text-xs font-medium text-[rgb(var(--text-primary))]">{h.slug}</span>
                    <span className="text-[10px] text-[rgb(var(--text-muted))] ml-2">{h.file}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-[rgb(var(--text-muted))]">{h.grade}</span>
                  <HealthBadge score={h.score} />
                </div>
              </motion.div>
            ))}
            {health.length === 0 && (
              <p className="text-xs text-[rgb(var(--text-muted))] text-center py-8">
                No health data available. Run sync first.
              </p>
            )}
          </div>
        </div>
      )}

      {/* ═══ LANGUAGES TAB ═══ */}
      {activeTab === "languages" && (
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-[rgb(var(--text-primary))]">Language Coverage</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {langs.map((l, i) => (
              <motion.div key={l.code} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Globe className="w-5 h-5 text-violet-400" />
                  <div>
                    <span className="text-sm font-semibold text-[rgb(var(--text-primary))] uppercase">{l.code}</span>
                    <p className="text-[11px] text-[rgb(var(--text-muted))]">{l.pageCount} pages</p>
                  </div>
                </div>
                {l.synced ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                ) : (
                  <XCircle className="w-5 h-5 text-[rgb(var(--text-muted))]/30" />
                )}
              </motion.div>
            ))}
            {langs.length === 0 && (
              <p className="text-xs text-[rgb(var(--text-muted))] col-span-full text-center py-8">
                No language data. Run sync first.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Tree View Component ───────────────────────────────────────────
function TreeView({ nodes, onFileClick, selectedFile, depth }: {
  nodes: DocsTreeNode[]; onFileClick: (p: string) => void; selectedFile: string | null; depth: number;
}) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-0.5" style={{ paddingLeft: depth * 12 }}>
      {nodes.map(node => (
        <div key={node.path}>
          {node.type === "dir" ? (
            <>
              <button onClick={() => setExpanded(p => ({ ...p, [node.path]: !p[node.path] }))}
                className="flex items-center gap-1.5 w-full text-left py-1 px-1.5 rounded hover:bg-[rgb(var(--bg-hover))] transition-colors">
                <FolderTree className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="text-xs text-[rgb(var(--text-secondary))] truncate">{node.name}</span>
              </button>
              {expanded[node.path] && node.children && (
                <TreeView nodes={node.children} onFileClick={onFileClick} selectedFile={selectedFile} depth={depth + 1} />
              )}
            </>
          ) : (
            <button onClick={() => onFileClick(node.path)}
              className={cn(
                "flex items-center gap-1.5 w-full text-left py-1 px-1.5 rounded transition-colors",
                selectedFile === node.path
                  ? "bg-[rgb(var(--accent-primary))]/10 text-[rgb(var(--accent-primary))]"
                  : "hover:bg-[rgb(var(--bg-hover))] text-[rgb(var(--text-muted))]"
              )}>
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span className="text-xs truncate">{node.name}</span>
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
