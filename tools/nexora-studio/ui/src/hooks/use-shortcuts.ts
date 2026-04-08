"use client";

import { useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

// ─── Global Keyboard Shortcuts ────────────────────────────────────
// Provides studio-wide keyboard shortcuts for navigation, actions, etc.

interface ShortcutConfig {
  /** Called to toggle sidebar */
  onToggleSidebar?: () => void;
  /** Called to focus command palette / search */
  onOpenSearch?: () => void;
}

// Page index mapping for Ctrl+1-9
const PAGE_ROUTES = [
  "/",
  "/modules",
  "/database",
  "/devserver",
  "/quality",
  "/docker",
  "/environment",
  "/monitoring",
  "/packages",
  "/explorer",
  "/terminal",
];

export function useShortcuts(config: ShortcutConfig = {}) {
  const router = useRouter();

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const target = e.target as HTMLElement;
    const isInput = target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable;
    const ctrl = e.ctrlKey || e.metaKey;

    // ─── Navigation shortcuts (Ctrl+1-9) ────────────────────
    if (ctrl && !e.shiftKey && e.key >= "1" && e.key <= "9") {
      const idx = parseInt(e.key) - 1;
      if (idx < PAGE_ROUTES.length) {
        e.preventDefault();
        router.push(PAGE_ROUTES[idx]);
      }
      return;
    }

    // ─── Ctrl+K — Open search / command palette ──────────────
    if (ctrl && e.key === "k") {
      e.preventDefault();
      config.onOpenSearch?.();
      // Focus the search input in the header
      const searchInput = document.querySelector("[data-search-input]") as HTMLInputElement;
      searchInput?.focus();
      return;
    }

    // ─── Ctrl+B — Toggle sidebar ─────────────────────────────
    if (ctrl && !e.shiftKey && e.key === "b") {
      e.preventDefault();
      config.onToggleSidebar?.();
      // Click the sidebar toggle button
      const toggleBtn = document.querySelector("[data-sidebar-toggle]") as HTMLButtonElement;
      toggleBtn?.click();
      return;
    }

    // ─── Ctrl+T — New terminal tab (when on terminal page) ───
    if (ctrl && !e.shiftKey && e.key === "t") {
      // Only prevent default if we're on terminal page
      if (window.location.pathname === "/terminal") {
        e.preventDefault();
        const addBtn = document.querySelector("[data-add-tab]") as HTMLButtonElement;
        addBtn?.click();
      }
      return;
    }

    // ─── Ctrl+W — Close terminal tab (when on terminal) ──────
    if (ctrl && e.key === "w") {
      if (window.location.pathname === "/terminal") {
        e.preventDefault();
        const closeBtn = document.querySelector("[data-close-tab]") as HTMLButtonElement;
        closeBtn?.click();
      }
      return;
    }

    // ─── Escape — Close any open modal/dialog ────────────────
    if (e.key === "Escape") {
      const closeBtn = document.querySelector("[data-modal-close]") as HTMLButtonElement;
      closeBtn?.click();
      return;
    }

    // ─── Ctrl+Shift+B — Build all ────────────────────────────
    if (ctrl && e.shiftKey && e.key === "B") {
      e.preventDefault();
      import("@/lib/engine-client").then(({ engineApi }) => {
        engineApi.buildAll().catch(() => {});
      });
      return;
    }

    // ─── Ctrl+Shift+D — Start dev servers ────────────────────
    if (ctrl && e.shiftKey && e.key === "D") {
      e.preventDefault();
      import("@/lib/engine-client").then(({ engineApi }) => {
        engineApi.executeCommand("nexora", ["dev", "all"]).catch(() => {});
      });
      return;
    }

    // ─── Ctrl+Shift+R — Run migrations ───────────────────────
    if (ctrl && e.shiftKey && e.key === "R") {
      e.preventDefault();
      import("@/lib/engine-client").then(({ engineApi }) => {
        engineApi.updateDatabase(undefined, true).catch(() => {});
      });
      return;
    }

    // ─── Ctrl+` — Jump to terminal ───────────────────────────
    if (ctrl && e.key === "`") {
      e.preventDefault();
      router.push("/terminal");
      return;
    }

    // ─── Ctrl+Shift+P — Quick command (focus terminal input) ─
    if (ctrl && e.shiftKey && e.key === "P") {
      e.preventDefault();
      router.push("/terminal");
      setTimeout(() => {
        const termInput = document.querySelector("[data-terminal-input]") as HTMLInputElement;
        termInput?.focus();
      }, 300);
      return;
    }
  }, [router, config]);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);
}

// ─── Shortcut Display Helper ────────────────────────────────────
export const SHORTCUTS = [
  { keys: "Ctrl+1-9", description: "Navigate to page" },
  { keys: "Ctrl+K", description: "Open search" },
  { keys: "Ctrl+B", description: "Toggle sidebar" },
  { keys: "Ctrl+`", description: "Jump to terminal" },
  { keys: "Ctrl+T", description: "New terminal tab" },
  { keys: "Ctrl+W", description: "Close terminal tab" },
  { keys: "Ctrl+Shift+B", description: "Build all" },
  { keys: "Ctrl+Shift+D", description: "Start dev servers" },
  { keys: "Ctrl+Shift+R", description: "Run migrations" },
  { keys: "Ctrl+Shift+P", description: "Quick command" },
  { keys: "Escape", description: "Close modal" },
] as const;
