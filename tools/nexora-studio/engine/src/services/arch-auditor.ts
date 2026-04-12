/**
 * NEXORA Architecture Compliance Auditor — Main Orchestrator
 *
 * Entry point that coordinates frontend and backend rule engines,
 * handles auto-discovery, scope filtering, and report generation.
 * Automatically persists each audit run to .nexora/arch-history.json.
 */

import { discoverFrontendFeatures, auditFrontendFeature } from "./arch-rules/frontend-rules.js";
import { discoverBackendModules, auditBackendModule } from "./arch-rules/backend-rules.js";
import { buildReport, type ArchCheckReport } from "./arch-rules/report-builder.js";
import { saveToHistory } from "./arch-rules/history.js";
import type { Violation } from "./arch-rules/frontend-rules.js";

// ── Options ───────────────────────────────────────────

export interface ArchCheckOptions {
  target: "all" | "frontend" | "backend";
  depth: "quick" | "standard" | "deep";
  modules?: string[];
  exclude?: string[];
  features?: string[];
  rules?: string[];
}

// ── Public API ────────────────────────────────────────

export async function runArchCheck(
  nexoraRoot: string,
  options: Partial<ArchCheckOptions> = {},
): Promise<ArchCheckReport> {
  const opts: ArchCheckOptions = {
    target: options.target ?? "all",
    depth: options.depth ?? "deep",
    modules: options.modules,
    exclude: options.exclude,
    features: options.features,
    rules: options.rules,
  };

  const startTime = Date.now();

  // Separate rule filters by prefix
  const feRules = opts.rules?.filter(r => r.startsWith("FE-"));
  const beRules = opts.rules?.filter(r => r.startsWith("BE-"));
  // If rules are specified but none match a side, skip that side
  const skipFrontend = opts.rules && feRules?.length === 0;
  const skipBackend = opts.rules && beRules?.length === 0;

  // ── Frontend Audit ──
  const frontendViolations = new Map<string, Map<string, Violation[]>>();

  if ((opts.target === "all" || opts.target === "frontend") && !skipFrontend) {
    const features = discoverFrontendFeatures(nexoraRoot, {
      modules: opts.modules,
      exclude: opts.exclude,
      features: opts.features,
    });

    for (const feature of features) {
      const violations = auditFrontendFeature(feature, opts.depth, nexoraRoot, feRules);

      if (!frontendViolations.has(feature.module)) {
        frontendViolations.set(feature.module, new Map());
      }
      frontendViolations.get(feature.module)!.set(feature.feature, violations);
    }
  }

  // ── Backend Audit ──
  const backendViolations = new Map<string, Violation[]>();

  if ((opts.target === "all" || opts.target === "backend") && !skipBackend) {
    const modules = discoverBackendModules(nexoraRoot, {
      modules: opts.modules,
      exclude: opts.exclude,
    });

    for (const mod of modules) {
      const violations = auditBackendModule(mod, opts.depth, nexoraRoot, beRules);
      backendViolations.set(mod.module, violations);
    }
  }

  // ── Build Report ──
  const durationMs = Date.now() - startTime;
  const report = buildReport(frontendViolations, backendViolations, opts, durationMs);

  // ── Persist to History ──
  try {
    saveToHistory(nexoraRoot, report);
  } catch {
    // History save is best-effort — don't fail the audit
  }

  return report;
}

// Re-export types for consumers
export type { ArchCheckReport } from "./arch-rules/report-builder.js";
export type { Violation } from "./arch-rules/frontend-rules.js";
export { loadHistory, getRecentHistory, getModuleTrend, getScoreDelta } from "./arch-rules/history.js";
export type { ArchHistoryEntry, ArchHistory } from "./arch-rules/history.js";
