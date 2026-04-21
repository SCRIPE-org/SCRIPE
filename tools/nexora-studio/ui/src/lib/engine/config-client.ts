// ─── Config & Health Client ──────────────────────────────────────
import { request } from "./http";
import type { NexoraConfig, EnvConfig, HealthScore } from "./types";

export const configClient = {
  health: () => request<{ status: string; version: string; uptime: number }>("/health"),
  getConfig: () => request<NexoraConfig>("/config"),
  getEnvConfig: () => request<EnvConfig>("/config/env"),
  showConfig: () => request<{ id: string }>("/config/show"),
  getPreference: (key: string) => request<{ key: string; value: string | null }>(`/preferences/${key}`),
  setPreference: (key: string, value: unknown) =>
    request<{ success: boolean }>(`/preferences/${key}`, {
      method: "PUT",
      body: JSON.stringify({ value }),
    }),
  getHealthScore: () => request<HealthScore>("/health-score/current"),
  getHealthHistory: (limit = 50) => request<HealthScore[]>(`/health-score/history?limit=${limit}`),
};
