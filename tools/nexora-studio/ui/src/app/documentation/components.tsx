"use client";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { FileText, FolderTree } from "lucide-react";
import { useState } from "react";

export function StatCard({ icon: Icon, label, value, accent, delay = 0 }: {
  icon: any; label: string; value: string | number; accent: string; delay?: number;
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }} className="glass-card p-5 flex items-center gap-4">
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

export function ActionBtn({ icon: Icon, title, desc, accent, onClick, disabled = false, delay = 0 }: {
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

export function HealthBadge({ score }: { score: number }) {
  const color = score >= 90 ? "text-emerald-400" : score >= 70 ? "text-amber-400" : "text-red-400";
  const bg = score >= 90 ? "bg-emerald-500/10" : score >= 70 ? "bg-amber-500/10" : "bg-red-500/10";
  return <span className={cn("px-2 py-0.5 rounded-full text-xs font-bold", color, bg)}>{score}</span>;
}

export function HealthBar({ label, count, total, color }: { label: string; count: number; total: number; color: string }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-3 text-xs">
      <span className={cn("w-2 h-2 rounded-full shrink-0", color)} />
      <span className="text-[rgb(var(--text-muted))] w-20">{label}</span>
      <div className="flex-1 h-2 bg-[rgb(var(--bg-inset))] rounded-full overflow-hidden">
        <div className={cn("h-full rounded-full transition-all", color)} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-[rgb(var(--text-primary))] font-bold w-8 text-right">{count}</span>
    </div>
  );
}

export function LangSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const langs = [
    { code: "en", label: "English" }, { code: "ar", label: "Arabic" },
    { code: "fr", label: "French" }, { code: "ru", label: "Russian" },
    { code: "zh", label: "Chinese" }, { code: "es", label: "Spanish" },
    { code: "de", label: "German" }, { code: "all", label: "All Languages" },
  ];
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      className="bg-[rgb(var(--bg-secondary))] border border-[rgb(var(--border-primary))] rounded-lg px-3 py-2 text-xs text-[rgb(var(--text-primary))] focus:outline-none focus:border-[rgb(var(--accent-primary))]">
      {langs.map(l => <option key={l.code} value={l.code}>{l.label} ({l.code})</option>)}
    </select>
  );
}

export function TreeView({ nodes, onFileClick, selectedFile, depth }: {
  nodes: any[]; onFileClick: (p: string) => void; selectedFile: string | null; depth: number;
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
