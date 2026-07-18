"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Star } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import TextArea from "@/components/form/input/TextArea";
import { apiClient, ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "@/lib/utils";

export function TicketRatingForm({
  ticketId,
  open,
  onOpenChange,
}: {
  ticketId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const [score, setScore] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [feedback, setFeedback] = useState("");

  const mutation = useMutation({
    mutationFn: () => apiClient.post(`/tickets/${ticketId}/rating`, { score, feedback: feedback || undefined }),
    onSuccess: () => {
      toast.success("Terima kasih atas rating kamu");
      queryClient.invalidateQueries({ queryKey: queryKeys.ticket(ticketId) });
      onOpenChange(false);
      setScore(0);
      setFeedback("");
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Gagal mengirim rating"),
  });

  return (
    <Modal isOpen={open} onClose={() => onOpenChange(false)} className="max-w-md m-4">
      <div className="p-6">
        <h4 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">Beri Rating</h4>
        <div className="flex flex-col gap-4">
          <div className="flex justify-center gap-1">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                onMouseEnter={() => setHovered(value)}
                onMouseLeave={() => setHovered(0)}
                onClick={() => setScore(value)}
              >
                <Star
                  className={cn(
                    "size-8 transition-colors",
                    (hovered || score) >= value ? "fill-amber-400 text-amber-400" : "text-gray-300 dark:text-gray-700"
                  )}
                />
              </button>
            ))}
          </div>
          <TextArea placeholder="Feedback (opsional)" value={feedback} onChange={setFeedback} />
        </div>
        <div className="mt-6 flex justify-end">
          <Button disabled={score === 0 || mutation.isPending} onClick={() => mutation.mutate()}>
            {mutation.isPending ? "Mengirim..." : "Kirim Rating"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
