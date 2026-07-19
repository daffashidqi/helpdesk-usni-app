"use client";

import Alert from "@/components/ui/alert/Alert";
import { useAuth } from "@/lib/auth-context";

const AGENT_ROLE_CODES = ["IT", "AKADEMIK", "BUSP"];

export function AgentGuard({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  if (!user?.role || !AGENT_ROLE_CODES.includes(user.role)) {
    return <Alert variant="error" title="Akses ditolak" message="Halaman ini hanya bisa diakses oleh agen (IT/AKADEMIK/BUSP)." />;
  }

  return <>{children}</>;
}

export function AdminOrAgentGuard({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  if (!user?.role || (user.role !== "ADMIN" && !AGENT_ROLE_CODES.includes(user.role))) {
    return (
      <Alert
        variant="error"
        title="Akses ditolak"
        message="Halaman ini hanya bisa diakses oleh ADMIN atau agen (IT/AKADEMIK/BUSP)."
      />
    );
  }

  return <>{children}</>;
}
