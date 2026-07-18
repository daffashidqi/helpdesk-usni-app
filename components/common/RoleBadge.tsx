import Badge from "@/components/ui/badge/Badge";

type BadgeColor = "primary" | "success" | "error" | "warning" | "info" | "light" | "dark";

const ROLE_COLORS: Record<string, BadgeColor> = {
  ADMIN: "primary",
  IT: "info",
  AKADEMIK: "success",
  BUSP: "warning",
  PELAPOR: "light",
};

export function RoleBadge({ code, name }: { code: string; name?: string }) {
  return (
    <Badge size="sm" color={ROLE_COLORS[code] ?? "light"}>
      {name ?? code}
    </Badge>
  );
}
