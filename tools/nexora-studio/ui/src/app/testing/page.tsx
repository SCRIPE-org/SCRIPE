"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { engineApi } from "@/lib/engine-client";
import { useMutation } from "@tanstack/react-query";
import {
  FlaskConical, Play, Eye, Loader2, CheckCircle2,
  AlertCircle, FileCode, MonitorPlay, BarChart3
} from "lucide-react";

type TestTarget = "all" | "backend" | "frontend";

export default function TestingPage() {
  const router = useRouter();
  const [lastResult, setLastResult] = useState<{ id: string } | null>(null);

  const runTest = useMutation({
    mutationFn: (opts: { target?: string; coverage?: boolean; watch?: boolean }) =>
      engineApi.runTests(opts),
    onSuccess: (data) => setLastResult(data),
  });

  const runE2e = useMutation({
    mutationFn: (opts: { headed?: boolean; ui?: boolean; file?: string }) =>
      engineApi.runE2e(opts),
    onSuccess: (data) => setLastResult(data),
  });

  const testActions: Array<{
    id: string;
    title: string;
    description: string;
    icon: React.ElementType;
    color: string;
    action: () => void;
    isPending: boolean;
  }> = [
    {
      id: "all",
      title: "Run All Tests",
      description: "Backend (.NET) + Frontend (Jest/Vitest) test suites",
      icon: Play,
      color: "from-blue-500 to-cyan-500",
      action: () => runTest.mutate({}),
      isPending: runTest.isPending,
    },
    {
      id: "backend",
      title: "Backend Tests",
      description: ".NET test projects with xUnit/NUnit",
      icon: FileCode,
      color: "from-violet-500 to-purple-500",
      action: () => runTest.mutate({ target: "backend" }),
      isPending: runTest.isPending,
    },
    {
      id: "frontend",
      title: "Frontend Tests",
      description: "React component tests with Jest or Vitest",
      icon: MonitorPlay,
      color: "from-emerald-500 to-teal-500",
      action: () => runTest.mutate({ target: "frontend" }),
      isPending: runTest.isPending,
    },
    {
      id: "frontend-coverage",
      title: "Frontend + Coverage",
      description: "Run frontend tests with code coverage report",
      icon: BarChart3,
      color: "from-amber-500 to-orange-500",
      action: () => runTest.mutate({ target: "frontend", coverage: true }),
      isPending: runTest.isPending,
    },
    {
      id: "frontend-watch",
      title: "Frontend Watch Mode",
      description: "Re-run tests on file changes (interactive)",
      icon: Eye,
      color: "from-sky-500 to-blue-500",
      action: () => runTest.mutate({ target: "frontend", watch: true }),
      isPending: runTest.isPending,
    },
  ];

  const e2eActions: Array<{
    id: string;
    title: string;
    description: string;
    color: string;
    action: () => void;
    isPending: boolean;
  }> = [
    {
      id: "e2e",
      title: "Run E2E Tests",
      description: "Playwright end-to-end test suite (headless)",
      color: "from-pink-500 to-rose-500",
      action: () => runE2e.mutate({}),
      isPending: runE2e.isPending,
    },
    {
      id: "e2e-headed",
      title: "E2E (Headed)",
      description: "Run E2E tests with visible browser",
      color: "from-fuchsia-500 to-pink-500",
      action: () => runE2e.mutate({ headed: true }),
      isPending: runE2e.isPending,
    },
    {
      id: "e2e-ui",
      title: "Playwright UI",
      description: "Open Playwright interactive UI mode",
      color: "from-indigo-500 to-violet-500",
      action: () => runE2e.mutate({ ui: true }),
      isPending: runE2e.isPending,
    },
  ];

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8">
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
                disabled={action.isPending}
                className="group flex flex-col p-5 rounded-2xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-[rgb(var(--border-default))] hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left"
              >
                <div className={`p-2.5 rounded-xl bg-gradient-to-br ${action.color} w-fit mb-3`}>
                  {action.isPending ? (
                    <Loader2 className="w-5 h-5 text-white animate-spin" />
                  ) : (
                    <Icon className="w-5 h-5 text-white" />
                  )}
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
              disabled={action.isPending}
              className="group flex flex-col p-5 rounded-2xl border border-[rgb(var(--border-subtle))] bg-[rgb(var(--bg-surface))] hover:border-[rgb(var(--border-default))] hover:bg-[rgb(var(--bg-surface-hover))] transition-all text-left"
            >
              <div className={`p-2.5 rounded-xl bg-gradient-to-br ${action.color} w-fit mb-3`}>
                {action.isPending ? (
                  <Loader2 className="w-5 h-5 text-white animate-spin" />
                ) : (
                  <FlaskConical className="w-5 h-5 text-white" />
                )}
              </div>
              <div className="text-sm font-semibold text-[rgb(var(--text-primary))]">{action.title}</div>
              <div className="text-xs text-[rgb(var(--text-muted))] mt-1">{action.description}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Result */}
      {lastResult && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-sm text-emerald-300">
            Test started! Track output in{" "}
            <button onClick={() => router.push("/terminal")} className="underline font-medium">Terminal</button>
          </span>
        </div>
      )}
      {(runTest.isError || runE2e.isError) && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          <span className="text-sm text-red-300">{runTest.error?.message || runE2e.error?.message}</span>
        </div>
      )}
    </div>
  );
}
