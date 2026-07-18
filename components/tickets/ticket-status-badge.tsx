import Badge from "@/components/ui/badge/Badge";
import type { TicketStatus, TicketUrgency } from "@/lib/types";

type BadgeColor = "primary" | "success" | "error" | "warning" | "info" | "light" | "dark";

const STATUS_COLORS: Record<TicketStatus, BadgeColor> = {
  OPEN: "info",
  IN_PROGRESS: "primary",
  PENDING: "warning",
  RESOLVED: "success",
  CLOSED: "light",
  REOPENED: "dark",
};

const STATUS_LABELS: Record<TicketStatus, string> = {
  OPEN: "Open",
  IN_PROGRESS: "Dalam Proses",
  PENDING: "Pending",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
  REOPENED: "Dibuka Kembali",
};

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  return (
    <Badge size="sm" color={STATUS_COLORS[status]}>
      {STATUS_LABELS[status]}
    </Badge>
  );
}

const URGENCY_COLORS: Record<TicketUrgency, BadgeColor> = {
  LOW: "light",
  NORMAL: "info",
  HIGH: "warning",
  CRITICAL: "error",
};

const URGENCY_LABELS: Record<TicketUrgency, string> = {
  LOW: "Low",
  NORMAL: "Normal",
  HIGH: "High",
  CRITICAL: "Critical",
};

export function TicketUrgencyBadge({ urgency }: { urgency: TicketUrgency }) {
  return (
    <Badge size="sm" color={URGENCY_COLORS[urgency]}>
      {URGENCY_LABELS[urgency]}
    </Badge>
  );
}

export function TicketSlaBadge({
  slaBreached,
  slaDeadline,
  status,
}: {
  slaBreached: boolean;
  slaDeadline: string;
  status: TicketStatus;
}) {
  const isClosed = status === "CLOSED" || status === "RESOLVED";
  const deadline = new Date(slaDeadline);
  // eslint-disable-next-line react-hooks/purity -- badge intentionally reflects wall-clock time, not deferred state
  const isNear = !isClosed && !slaBreached && deadline.getTime() - Date.now() < 2 * 60 * 60 * 1000;

  if (slaBreached) {
    return (
      <Badge size="sm" variant="solid" color="error">
        Overdue
      </Badge>
    );
  }

  if (isNear) {
    return (
      <Badge size="sm" color="warning">
        Mendekati SLA
      </Badge>
    );
  }

  return null;
}
