import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { translateHistoryAction } from "@/lib/ticket-history-labels";
import type { TicketHistory } from "@/lib/types";

export function TicketHistoryTimeline({ histories }: { histories: TicketHistory[] }) {
  if (histories.length === 0) {
    return <p className="text-sm text-gray-500 dark:text-gray-400">Belum ada riwayat.</p>;
  }

  return (
    <ol className="relative flex flex-col gap-6 border-l border-gray-200 pl-4 dark:border-gray-800">
      {histories.map((history) => (
        <li key={history.id} className="relative">
          <span className="absolute -left-[21px] top-1 size-2.5 rounded-full border-2 border-white bg-brand-500 dark:border-gray-900" />
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">
            {translateHistoryAction(history.action)}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {history.user?.name ?? "Sistem"} ·{" "}
            {format(new Date(history.createdAt), "d MMM yyyy, HH:mm", { locale: localeId })}
          </p>
        </li>
      ))}
    </ol>
  );
}
