export const WIDGET_ENDPOINTS = {
  LIST: `${V1}/widgets`,
  BY_ID: (id: string) => `${V1}/widgets/${id}`,
} as const;
