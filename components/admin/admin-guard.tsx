"use client";

import Alert from "@/components/ui/alert/Alert";
import { useAuth } from "@/lib/auth-context";

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  if (user?.role !== "ADMIN") {
    return <Alert variant="error" title="Akses ditolak" message="Halaman ini hanya bisa diakses oleh ADMIN." />;
  }

  return <>{children}</>;
}
