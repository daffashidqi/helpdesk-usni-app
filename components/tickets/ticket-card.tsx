import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { Card, CardContent } from "@/components/ui/card/Card";
import {
  TicketSlaBadge,
  TicketStatusBadge,
  TicketUrgencyBadge,
} from "./ticket-status-badge";
import type { Ticket } from "@/lib/types";

export function TicketCard({ ticket }: { ticket: Ticket }) {
  return (
    <Link href={`/tickets/${ticket.id}`}>
      <Card className="transition-colors hover:border-brand-300 hover:bg-gray-50 dark:hover:bg-white/[0.02]">
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs text-gray-500 dark:text-gray-400">{ticket.ticketNumber}</span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true, locale: localeId })}
            </span>
          </div>
          <h3 className="font-medium leading-snug text-gray-800 dark:text-white/90">{ticket.title}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">{ticket.category?.name}</p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <TicketStatusBadge status={ticket.status} />
            <TicketUrgencyBadge urgency={ticket.urgency} />
            <TicketSlaBadge
              slaBreached={ticket.slaBreached}
              slaDeadline={ticket.slaDeadline}
              status={ticket.status}
            />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
