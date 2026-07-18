"use client";

import { FaqForm } from "@/components/faq/faq-form";
import { useAuth } from "@/lib/auth-context";
import Alert from "@/components/ui/alert/Alert";

const ALLOWED = ["ADMIN", "IT", "AKADEMIK", "BUSP"];

export default function NewFaqPage() {
  const { user } = useAuth();

  if (!user?.role || !ALLOWED.includes(user.role)) {
    return <Alert variant="error" title="Akses ditolak" message="Kamu tidak punya akses untuk membuat artikel FAQ." />;
  }

  return (
    <div className="mx-auto max-w-2xl">
      <FaqForm />
    </div>
  );
}
