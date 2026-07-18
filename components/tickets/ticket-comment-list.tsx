"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { id as localeId } from "date-fns/locale";
import Button from "@/components/ui/button/Button";
import TextArea from "@/components/form/input/TextArea";
import Checkbox from "@/components/form/input/Checkbox";
import Badge from "@/components/ui/badge/Badge";
import { apiClient, ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { addCommentSchema, type AddCommentInput } from "@/lib/validations/ticket.schema";
import type { TicketComment } from "@/lib/types";

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

export function TicketCommentList({
  ticketId,
  comments,
  canPostInternal,
}: {
  ticketId: string;
  comments: TicketComment[];
  canPostInternal: boolean;
}) {
  const queryClient = useQueryClient();

  const form = useForm<AddCommentInput>({
    resolver: zodResolver(addCommentSchema),
    defaultValues: { content: "", isInternal: false },
  });

  const mutation = useMutation({
    mutationFn: (values: AddCommentInput) => apiClient.post(`/tickets/${ticketId}/comments`, values),
    onSuccess: () => {
      form.reset({ content: "", isInternal: false });
      queryClient.invalidateQueries({ queryKey: queryKeys.ticket(ticketId) });
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Gagal menambah komentar"),
  });

  const content = form.watch("content");
  const isInternal = form.watch("isInternal");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-4">
        {comments.length === 0 && (
          <p className="text-sm text-gray-500 dark:text-gray-400">Belum ada komentar.</p>
        )}
        {comments.map((comment) => (
          <div key={comment.id} className="flex gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-500 text-xs font-semibold text-white">
              {initials(comment.user.name)}
            </span>
            <div className="flex flex-1 flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-800 dark:text-white/90">{comment.user.name}</span>
                {comment.isInternal && (
                  <Badge size="sm" color="warning">
                    Internal
                  </Badge>
                )}
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true, locale: localeId })}
                </span>
              </div>
              <p className="text-sm whitespace-pre-wrap text-gray-700 dark:text-gray-300">{comment.content}</p>
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
        className="flex flex-col gap-2 border-t border-gray-100 pt-4 dark:border-gray-800"
      >
        <TextArea
          placeholder="Tulis komentar..."
          rows={3}
          value={content}
          onChange={(v) => form.setValue("content", v)}
        />
        {form.formState.errors.content && (
          <p className="text-sm text-error-500">{form.formState.errors.content.message}</p>
        )}
        <div className="flex items-center justify-between">
          {canPostInternal ? (
            <Checkbox
              label="Catatan Internal"
              checked={isInternal}
              onChange={(checked) => form.setValue("isInternal", checked)}
            />
          ) : (
            <span />
          )}
          <Button size="sm" disabled={mutation.isPending}>
            {mutation.isPending ? "Mengirim..." : "Kirim Komentar"}
          </Button>
        </div>
      </form>
    </div>
  );
}
