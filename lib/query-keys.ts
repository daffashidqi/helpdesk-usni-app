export const queryKeys = {
  roles: ["roles"] as const,
  divisions: ["divisions"] as const,
  categories: (params?: Record<string, unknown>) => ["categories", params ?? {}] as const,
  users: (params?: Record<string, unknown>) => ["users", params ?? {}] as const,
  tickets: (params?: Record<string, unknown>) => ["tickets", params ?? {}] as const,
  ticket: (id: string) => ["tickets", id] as const,
  faqs: (params?: Record<string, unknown>) => ["faqs", params ?? {}] as const,
  faq: (id: string) => ["faqs", id] as const,
  notifications: (params?: Record<string, unknown>) => ["notifications", params ?? {}] as const,
  dashboardSummary: (params?: Record<string, unknown>) => ["dashboard", "summary", params ?? {}] as const,
  dashboardMttr: (params?: Record<string, unknown>) => ["dashboard", "mttr", params ?? {}] as const,
  dashboardSlaBreach: (params?: Record<string, unknown>) => ["dashboard", "sla-breach-rate", params ?? {}] as const,
  dashboardCsat: (params?: Record<string, unknown>) => ["dashboard", "csat", params ?? {}] as const,
  ratings: (params?: Record<string, unknown>) => ["ratings", params ?? {}] as const,
  settings: ["settings"] as const,
  logs: (params?: Record<string, unknown>) => ["logs", params ?? {}] as const,
};

export function buildQueryString(params: Record<string, unknown> | undefined) {
  if (!params) return "";
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    search.set(key, String(value));
  });
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}
