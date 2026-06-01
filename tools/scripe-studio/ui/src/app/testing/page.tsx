"use client";

import { engineApi } from "@/lib/engine-client";
import { useRunCommand } from "@/hooks/use-run-command";
import {
  FlaskConical, Play, Eye,
  FileCode, MonitorPlay, BarChart3
} from "lucide-react";

export default function TestingPage() {
  const { run } = useRunCommand();

  const testActions: Array<{
    id: string;
    title: string;
    description: string;
    icon: React.ElementType;
    color: string;
    action: () => void;
  }> = [
    {
      id: "all",
      title: "Run All Tests",
      description: "Backend (.NET) + Frontend (Jest/Vitest) test suites",
      icon: Play,
      color: "from-blue-500 to-cyan-500",
      action: () => run(() => engineApi.runTests({}), "All Tests"),
    },
    {
      id: "backend",
      title: "Backend Tests",
      description: ".NET test projects with xUnit/NUnit",
      icon: FileCode,
      color: "from-violet-500 to-purple-500",
      action: () => run(() => engineApi.runTests({ target: "backend" }), "Backend Tests"),
    },
    {
      id: "frontend",
      title: "Frontend Tests",
      description: "React component tests with Jest or Vitest",
      icon: MonitorPlay,
      color: "from-emerald-500 to-teal-500",
      action: () => run(() => engineApi.runTests({ target: "frontend" }), "Frontend Tests"),
    },
    {
      id: "frontend-coverage",
      title: "Frontend + Coverage",
      description: "Run frontend tests with code coverage report",
      icon: BarChart3,
      color: "from-amber-500 to-orange-500",
      action: () => run(() => engineApi.runTests({ target: "frontend", coverage: true }), "Frontend Tests + Coverage"),
    },
    {
      id: "frontend-watch",
      title: "Frontend Watch Mode",
      description: "Re-run tests on file changes (interactive)",
      icon: Eye,
      color: "from-sky-500 to-blue-500",
      action: () => run(() => engineApi.runTests({ target: "frontend", watch: true }), "Frontend Watch"),
    },
  ];

  const e2eActions: Array<{
    id: string;
    title: string;
    description: string;
    color: string;
    action: () => void;
  }> = [
    {
      id: "e2e",
      title: "Run E2E Tests",
      description: "Playwright end-to-end test suite (headless)",
      color: "from-pink-500 to-rose-500",
      action: () => run(() => engineApi.runE2e({}), "E2E Tests"),
    },
    {
      id: "e2e-headed",
      title: "E2E (Headed)",
      description: "Run E2E tests with visible browser",
      color: "from-fuchsia-500 to-pink-500",
      action: () => run(() => engineApi.runE2e({ headed: true }), "E2E (Headed)"),
    },
    {
      id: "e2e-ui",
      title: "Playwright UI",
      description: "Open Playwright interactive UI mode",
      color: "from-indigo-500 to-violet-500",
      action: () => run(() => engineApi.runE2e({ ui: true }), "Playwright UI"),
    },
  ];

  return (
    <div className="page-container page-container--lg">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/20">
          <FlaskConical className="w-6 h-6 text-emerald-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[rgb(var(--text-primary))]">Testing</h1>
          <p className="text-sm text-[rgb(var(--text-muted))]">
            Run unit tests, integration tests, and E2E suites
          </p>
        </div>
      </div>

      {/* Unit / Integration Tests */}
      <section>
        <h2 className="text-sm font-semibold text-[rgb(var(--text-secondary))] uppercase tracking-wider mb-3">
          Unit & Integration Tests
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {testActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={action.action}
                className="group flex flex-col p-5 rounded-2xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-[rgb(var(--border-default))] hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left"
              >
                <div className={`p-2.5 rounded-xl bg-gradient-to-br ${action.color} w-fit mb-3`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="text-sm font-semibold text-[rgb(var(--text-primary))]">{action.title}</div>
                <div className="text-xs text-[rgb(var(--text-muted))] mt-1">{action.description}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* E2E Tests */}
      <section>
        <h2 className="text-sm font-semibold text-[rgb(var(--text-secondary))] uppercase tracking-wider mb-3">
          End-to-End Tests (Playwright)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {e2eActions.map((action) => (
            <button
              key={action.id}
              onClick={action.action}
              className="group flex flex-col p-5 rounded-2xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-[rgb(var(--border-default))] hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left"
            >
              <div className={`p-2.5 rounded-xl bg-gradient-to-br ${action.color} w-fit mb-3`}>
                <FlaskConical className="w-5 h-5 text-white" />
              </div>
              <div className="text-sm font-semibold text-[rgb(var(--text-primary))]">{action.title}</div>
              <div className="text-xs text-[rgb(var(--text-muted))] mt-1">{action.description}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Storybook */}
      <section>
        <h2 className="text-sm font-semibold text-[rgb(var(--text-secondary))] uppercase tracking-wider mb-3">
          Storybook (Component Explorer)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { id: "storybook", title: "Start Storybook", description: "Launch interactive component explorer", color: "from-pink-500 to-rose-500", action: () => run(() => engineApi.storybook({}), "Storybook") },
            { id: "storybook-build", title: "Build Storybook", description: "Build static Storybook output", color: "from-fuchsia-500 to-pink-500", action: () => run(() => engineApi.storybook({ build: true }), "Storybook Build") },
          ].map((action) => (
            <button
              key={action.id}
              onClick={action.action}
              className="group flex flex-col p-5 rounded-2xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-[rgb(var(--border-default))] hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left"
            >
              <div className={`p-2.5 rounded-xl bg-gradient-to-br ${action.color} w-fit mb-3`}>
                <Play className="w-5 h-5 text-white" />
              </div>
              <div className="text-sm font-semibold text-[rgb(var(--text-primary))]">{action.title}</div>
              <div className="text-xs text-[rgb(var(--text-muted))] mt-1">{action.description}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Performance & Benchmark */}
      <section>
        <h2 className="text-sm font-semibold text-[rgb(var(--text-secondary))] uppercase tracking-wider mb-3">
          Performance & Benchmarking
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <button
            onClick={() => run(() => engineApi.benchmark(), "API Benchmark")}
            className="group flex flex-col p-5 rounded-2xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-[rgb(var(--border-default))] hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left"
          >
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 w-fit mb-3">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <div className="text-sm font-semibold text-[rgb(var(--text-primary))]">API Benchmark</div>
            <div className="text-xs text-[rgb(var(--text-muted))] mt-1">Load test your API endpoints</div>
          </button>
          <button
            onClick={() => run(() => engineApi.benchmark(undefined, { rps: "100", duration: "10s" }), "Load Test")}
            className="group flex flex-col p-5 rounded-2xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-[rgb(var(--border-default))] hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left"
          >
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-red-500 to-rose-500 w-fit mb-3">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <div className="text-sm font-semibold text-[rgb(var(--text-primary))]">Load Test (100 RPS)</div>
            <div className="text-xs text-[rgb(var(--text-muted))] mt-1">Stress test with 100 req/sec for 10 seconds</div>
          </button>
        </div>
      </section>
    </div>
  );
}
