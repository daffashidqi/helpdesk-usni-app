"use client";

import { use, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { format, formatDistanceToNow, addDays, differenceInHours } from "date-fns";
import { id as localeId } from "date-fns/locale";
import {
  Download,
  Pencil,
  Paperclip,
  RefreshCcw,
  Star,
  Trash2,
  UserPlus,
} from "lucide-react";
import Button from "@/components/ui/button/Button";
import Badge from "@/components/ui/badge/Badge";
import Select from "@/components/form/Select";
import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Label from "@/components/form/Label";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import Alert from "@/components/ui/alert/Alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card/Card";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog/ConfirmDialog";
import {
  TicketSlaBadge,
  TicketStatusBadge,
  TicketUrgencyBadge,
} from "@/components/tickets/ticket-status-badge";
import { TicketCommentList } from "@/components/tickets/ticket-comment-list";
import { TicketHistoryTimeline } from "@/components/tickets/ticket-history-timeline";
import { TicketRatingForm } from "@/components/tickets/ticket-rating-form";
import { useAuth } from "@/lib/auth-context";
import { useCategories } from "@/lib/hooks/use-categories";
import { apiClient, ApiError, API_URL } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { TICKET_STATUS_LABELS } from "@/lib/ticket-status-labels";
import type { AppUser, Ticket, TicketAttachment, TicketStatus } from "@/lib/types";

function attachmentUrl(att: TicketAttachment) {
  return `${API_URL}/uploads/${att.filePath}`;
}

function AttachmentPreviewDialog({
  attachment,
  onClose,
}: {
  attachment: TicketAttachment | null;
  onClose: () => void;
}) {
  const isImage = attachment?.mimeType.startsWith("image/");
  const url = attachment ? attachmentUrl(attachment) : "";

  return (
    <Modal isOpen={!!attachment} onClose={onClose} className="m-4 max-w-2xl">
      {attachment && (
        <div className="p-6">
          <h4 className="mb-4 truncate pr-8 text-lg font-semibold text-gray-800 dark:text-white/90">
            {attachment.fileName}
          </h4>
          {isImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt={attachment.fileName} className="max-h-[70vh] w-full rounded-lg object-contain" />
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-gray-300 py-10 dark:border-gray-700">
              <Paperclip className="size-8 text-gray-400" />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Pratinjau tidak tersedia untuk tipe file ini.
              </p>
            </div>
          )}
          <div className="mt-4 flex justify-end">
            <a href={url} target="_blank" rel="noopener noreferrer">
              <Button size="sm" startIcon={<Download className="size-4" />}>
                Unduh / Buka di tab baru
              </Button>
            </a>
          </div>
        </div>
      )}
    </Modal>
  );
}

const AGENT_CODES = ["IT", "AKADEMIK", "BUSP"];
const REOPEN_WINDOW_DAYS = 3;

const AGENT_STATUS_TRANSITIONS: Record<string, TicketStatus[]> = {
  IN_PROGRESS: ["PENDING", "RESOLVED"],
  PENDING: ["IN_PROGRESS", "RESOLVED"],
  REOPENED: ["IN_PROGRESS", "PENDING", "RESOLVED"],
};

function AttachmentsSection({
  ticket,
  onPreview,
}: {
  ticket: Ticket;
  onPreview: (att: TicketAttachment) => void;
}) {
  if (!ticket.attachments || ticket.attachments.length === 0) {
    return <p className="text-sm text-gray-500 dark:text-gray-400">Tidak ada lampiran.</p>;
  }
  return (
    <div className="flex flex-col gap-2">
      {ticket.attachments.map((att) => (
        <button
          key={att.id}
          type="button"
          onClick={() => onPreview(att)}
          className="flex items-center justify-between rounded-md border border-gray-200 px-3 py-2 text-left text-sm hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-white/5"
        >
          <span className="flex items-center gap-2 truncate text-gray-700 dark:text-gray-300">
            <Paperclip className="size-3.5 shrink-0" />
            {att.fileName}
          </span>
          <Download className="size-4 text-gray-400" />
        </button>
      ))}
    </div>
  );
}

function StatusUpdateDialog({
  ticket,
  open,
  onOpenChange,
}: {
  ticket: Ticket;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<string>("");
  const [reason, setReason] = useState("");
  const [confirmingResolve, setConfirmingResolve] = useState(false);
  const options = (AGENT_STATUS_TRANSITIONS[ticket.status] ?? []).map((s) => ({
    value: s,
    label: TICKET_STATUS_LABELS[s],
  }));

  const reset = () => {
    setStatus("");
    setReason("");
    setConfirmingResolve(false);
  };

  const mutation = useMutation({
    mutationFn: () => apiClient.patch(`/tickets/${ticket.id}/status`, { status, reason: reason || undefined }),
    onSuccess: () => {
      toast.success("Status tiket berhasil diperbarui");
      queryClient.invalidateQueries({ queryKey: queryKeys.ticket(ticket.id) });
      onOpenChange(false);
      reset();
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Gagal memperbarui status"),
  });

  const handleSubmit = () => {
    if (status === "RESOLVED" && !confirmingResolve) {
      setConfirmingResolve(true);
      return;
    }
    mutation.mutate();
  };

  const canSubmit = status === "PENDING" ? reason.trim().length > 0 : !!status;

  return (
    <Modal
      isOpen={open}
      onClose={() => {
        onOpenChange(false);
        reset();
      }}
      className="max-w-md m-4"
    >
      <div className="p-6">
        <h4 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">Update Status</h4>

        {confirmingResolve ? (
          <>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Yakin tiket ini benar-benar sudah selesai ditangani? Pelapor akan diminta konfirmasi penutupan
              setelah ini.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setConfirmingResolve(false)}>
                Batal
              </Button>
              <Button disabled={mutation.isPending} onClick={() => mutation.mutate()}>
                {mutation.isPending ? "Menyimpan..." : "Ya, Sudah Selesai"}
              </Button>
            </div>
          </>
        ) : (
          <>
            <Select
              options={options}
              placeholder="Pilih status berikutnya"
              value={status}
              onChange={(v) => {
                setStatus(v);
                setReason("");
              }}
            />
            {status === "PENDING" && (
              <div className="mt-4">
                <Label>Alasan tertunda</Label>
                <TextArea
                  rows={3}
                  placeholder="Jelaskan kenapa tiket ini tertunda..."
                  value={reason}
                  onChange={setReason}
                />
              </div>
            )}
            <div className="mt-6 flex justify-end">
              <Button disabled={!canSubmit || mutation.isPending} onClick={handleSubmit}>
                {mutation.isPending ? "Menyimpan..." : "Simpan"}
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}

const EDIT_URGENCY_OPTIONS = [
  { value: "LOW", label: "Low" },
  { value: "NORMAL", label: "Normal" },
  { value: "HIGH", label: "High" },
  { value: "CRITICAL", label: "Critical" },
];

const EDIT_STATUS_OPTIONS = (Object.keys(TICKET_STATUS_LABELS) as TicketStatus[]).map((status) => ({
  value: status,
  label: TICKET_STATUS_LABELS[status],
}));

function EditTicketForm({
  ticket,
  onClose,
}: {
  ticket: Ticket;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const { data: categories } = useCategories();
  const [title, setTitle] = useState(ticket.title);
  const [description, setDescription] = useState(ticket.description);
  const [categoryId, setCategoryId] = useState(ticket.categoryId);
  const [urgency, setUrgency] = useState<string>(ticket.urgency);
  const [status, setStatus] = useState<string>(ticket.status);

  const categoryOptions = (categories ?? [])
    .filter((c) => c.isActive || c.id === ticket.categoryId)
    .map((c) => ({ value: c.id, label: `${c.name} — ${c.division?.name}` }));

  const mutation = useMutation({
    mutationFn: () =>
      apiClient.patch(`/tickets/${ticket.id}`, { title, description, categoryId, urgency, status }),
    onSuccess: () => {
      toast.success("Tiket berhasil diperbarui");
      queryClient.invalidateQueries({ queryKey: queryKeys.ticket(ticket.id) });
      onClose();
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Gagal memperbarui tiket"),
  });

  return (
    <div className="p-6">
      <h4 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">Edit Tiket</h4>
      <div className="flex flex-col gap-4">
        <div>
          <Label>Judul</Label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <Label>Deskripsi</Label>
          <TextArea rows={5} value={description} onChange={setDescription} />
        </div>
        <div>
          <Label>Kategori</Label>
          <Select options={categoryOptions} value={categoryId} onChange={setCategoryId} />
        </div>
        <div>
          <Label>Urgency</Label>
          <Select options={EDIT_URGENCY_OPTIONS} value={urgency} onChange={setUrgency} />
        </div>
        <div>
          <Label>Status Tiket</Label>
          <Select options={EDIT_STATUS_OPTIONS} value={status} onChange={setStatus} />
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Batal
        </Button>
        <Button
          disabled={!title.trim() || description.trim().length < 10 || mutation.isPending}
          onClick={() => mutation.mutate()}
        >
          {mutation.isPending ? "Menyimpan..." : "Simpan"}
        </Button>
      </div>
    </div>
  );
}

function EditTicketDialog({
  ticket,
  open,
  onOpenChange,
}: {
  ticket: Ticket;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Modal isOpen={open} onClose={() => onOpenChange(false)} className="max-w-lg m-4">
      {open && <EditTicketForm ticket={ticket} onClose={() => onOpenChange(false)} />}
    </Modal>
  );
}

function ReassignDivisionDialog({
  ticket,
  open,
  onOpenChange,
}: {
  ticket: Ticket;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const { data: categories } = useCategories();
  const [categoryId, setCategoryId] = useState("");

  const options = (categories ?? [])
    .filter((c) => c.id !== ticket.categoryId && c.isActive)
    .map((c) => ({ value: c.id, label: `${c.name} — ${c.division?.name}` }));

  const mutation = useMutation({
    mutationFn: () => apiClient.patch(`/tickets/${ticket.id}/reassign-division`, { newCategoryId: categoryId }),
    onSuccess: () => {
      toast.success("Tiket berhasil dipindahkan divisi");
      queryClient.invalidateQueries({ queryKey: queryKeys.ticket(ticket.id) });
      onOpenChange(false);
      setCategoryId("");
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Gagal memindahkan divisi"),
  });

  return (
    <Modal isOpen={open} onClose={() => onOpenChange(false)} className="max-w-md m-4">
      <div className="p-6">
        <h4 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">Pindahkan Divisi</h4>
        <Select options={options} placeholder="Pilih kategori tujuan" value={categoryId} onChange={setCategoryId} />
        <div className="mt-6 flex justify-end">
          <Button disabled={!categoryId || mutation.isPending} onClick={() => mutation.mutate()}>
            {mutation.isPending ? "Memindahkan..." : "Pindahkan"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function AdminAssignDialog({
  ticket,
  open,
  onOpenChange,
}: {
  ticket: Ticket;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const [assigneeId, setAssigneeId] = useState("");

  const { data } = useQuery({
    queryKey: ["users", { divisionId: ticket.divisionId, isActive: true }],
    queryFn: () =>
      apiClient.get<{ items: AppUser[] }>(
        `/users?divisionId=${ticket.divisionId}&isActive=true&limit=100`
      ),
    enabled: open,
  });

  const options = (data?.items ?? []).map((u) => ({ value: u.id, label: `${u.name} (${u.email})` }));

  const mutation = useMutation({
    mutationFn: () => apiClient.patch(`/tickets/${ticket.id}/assign`, { assigneeId }),
    onSuccess: () => {
      toast.success("Tiket berhasil di-assign");
      queryClient.invalidateQueries({ queryKey: queryKeys.ticket(ticket.id) });
      onOpenChange(false);
      setAssigneeId("");
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Gagal assign tiket"),
  });

  return (
    <Modal isOpen={open} onClose={() => onOpenChange(false)} className="max-w-md m-4">
      <div className="p-6">
        <h4 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">Assign Tiket ke Agen</h4>
        <Select
          options={options}
          placeholder={options.length === 0 ? "Tidak ada agen di divisi ini" : "Pilih agen"}
          value={assigneeId}
          onChange={setAssigneeId}
        />
        <div className="mt-6 flex justify-end">
          <Button disabled={!assigneeId || mutation.isPending} onClick={() => mutation.mutate()}>
            {mutation.isPending ? "Memproses..." : "Assign"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default function TicketDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const router = useRouter();

  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [reassignDialogOpen, setReassignDialogOpen] = useState(false);
  const [ratingDialogOpen, setRatingDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [adminAssignDialogOpen, setAdminAssignDialogOpen] = useState(false);
  const [previewAttachment, setPreviewAttachment] = useState<TicketAttachment | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.ticket(id),
    queryFn: () => apiClient.get<{ ticket: Ticket }>(`/tickets/${id}`),
  });

  const ticket = data?.ticket;
  const roleCode = user?.role;
  const isAgent = roleCode ? AGENT_CODES.includes(roleCode) : false;
  const isAdmin = roleCode === "ADMIN";
  const isPelapor = roleCode === "PELAPOR";
  const isOwner = ticket ? ticket.createdById === user?.id : false;
  // user.division is the JWT-snapshot division CODE, not an id — compare against
  // the ticket's embedded division.code, never ticket.divisionId.
  const sameDivision = ticket ? ticket.division?.code === user?.division : false;

  const assignMutation = useMutation({
    mutationFn: () => apiClient.patch(`/tickets/${id}/assign`),
    onSuccess: () => {
      toast.success("Tiket berhasil di-assign ke kamu");
      queryClient.invalidateQueries({ queryKey: queryKeys.ticket(id) });
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Gagal assign tiket"),
  });

  const closeMutation = useMutation({
    mutationFn: () => apiClient.patch(`/tickets/${id}/status`, { status: "CLOSED" }),
    onSuccess: () => {
      toast.success("Tiket dikonfirmasi selesai");
      queryClient.invalidateQueries({ queryKey: queryKeys.ticket(id) });
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Gagal menutup tiket"),
  });

  const reopenMutation = useMutation({
    mutationFn: () => apiClient.patch(`/tickets/${id}/reopen`),
    onSuccess: () => {
      toast.success("Tiket berhasil dibuka kembali");
      queryClient.invalidateQueries({ queryKey: queryKeys.ticket(id) });
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Gagal membuka kembali tiket"),
  });

  const deleteMutation = useMutation({
    mutationFn: () => apiClient.delete(`/tickets/${id}`),
    onSuccess: () => {
      toast.success("Tiket berhasil dihapus");
      router.push("/tickets");
    },
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.message : "Gagal menghapus tiket");
      setDeleteDialogOpen(false);
    },
  });

  const closedAt = ticket?.closedAt;
  const reopenDeadline = useMemo(() => {
    if (!closedAt) return null;
    return addDays(new Date(closedAt), REOPEN_WINDOW_DAYS);
  }, [closedAt]);

  const canReopen = ticket?.status === "CLOSED" && isPelapor && isOwner && reopenDeadline && reopenDeadline > new Date();
  const reopenHoursLeft = reopenDeadline ? differenceInHours(reopenDeadline, new Date()) : 0;

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!ticket) {
    return <Alert variant="error" title="Tidak ditemukan" message="Tiket tidak ditemukan atau kamu tidak punya akses." />;
  }

  const canAssign = isAgent && (ticket.status === "OPEN" || ticket.status === "REOPENED") && sameDivision;
  const canReassign = (isAgent && sameDivision) || isAdmin;
  const canUpdateStatus = isAgent && sameDivision && !!AGENT_STATUS_TRANSITIONS[ticket.status];
  const canConfirmClose = isPelapor && isOwner && ticket.status === "RESOLVED";
  const canRate = isPelapor && isOwner && ticket.status === "CLOSED" && !ticket.rating;
  const canAdminAssign = isAdmin && ticket.status !== "CLOSED";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/tickets" className="text-sm text-gray-500 hover:underline dark:text-gray-400">
            Tiket
          </Link>
          <span className="text-sm text-gray-500 dark:text-gray-400">/</span>
          <span className="font-mono text-sm text-gray-500 dark:text-gray-400">{ticket.ticketNumber}</span>
        </div>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-gray-800 dark:text-white/90">{ticket.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <TicketStatusBadge status={ticket.status} />
              <TicketUrgencyBadge urgency={ticket.urgency} />
              <TicketSlaBadge slaBreached={ticket.slaBreached} slaDeadline={ticket.slaDeadline} status={ticket.status} />
              <Badge size="sm" color="light">
                {ticket.category?.name}
              </Badge>
              <Badge size="sm" color="light">
                {ticket.division?.name}
              </Badge>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {canAssign && (
              <Button size="sm" startIcon={<UserPlus className="size-4" />} onClick={() => assignMutation.mutate()} disabled={assignMutation.isPending}>
                {assignMutation.isPending ? "Memproses..." : "Assign ke Saya"}
              </Button>
            )}
            {canReassign && (
              <Button size="sm" variant="outline" onClick={() => setReassignDialogOpen(true)}>
                Pindahkan Divisi
              </Button>
            )}
            {canUpdateStatus && (
              <Button size="sm" variant="outline" onClick={() => setStatusDialogOpen(true)}>
                Update Status
              </Button>
            )}
            {canConfirmClose && (
              <Button size="sm" onClick={() => closeMutation.mutate()} disabled={closeMutation.isPending}>
                {closeMutation.isPending ? "Memproses..." : "Konfirmasi Selesai"}
              </Button>
            )}
            {canReopen && (
              <Button size="sm" variant="outline" startIcon={<RefreshCcw className="size-4" />} onClick={() => reopenMutation.mutate()} disabled={reopenMutation.isPending}>
                {reopenMutation.isPending ? "Memproses..." : "Buka Kembali Tiket"}
              </Button>
            )}
            {canRate && (
              <Button size="sm" variant="outline" startIcon={<Star className="size-4" />} onClick={() => setRatingDialogOpen(true)}>
                Beri Rating
              </Button>
            )}
            {canAdminAssign && (
              <Button size="sm" variant="outline" startIcon={<UserPlus className="size-4" />} onClick={() => setAdminAssignDialogOpen(true)}>
                Assign ke Agen
              </Button>
            )}
            {isAdmin && (
              <>
                <Button size="sm" variant="outline" startIcon={<Pencil className="size-4" />} onClick={() => setEditDialogOpen(true)}>
                  Edit Tiket
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="!text-error-500 hover:!bg-error-50 dark:hover:!bg-error-500/10"
                  startIcon={<Trash2 className="size-4" />}
                  onClick={() => setDeleteDialogOpen(true)}
                >
                  Hapus Tiket
                </Button>
              </>
            )}
          </div>
        </div>
        {canReopen && reopenHoursLeft < 24 && (
          <Alert
            variant="warning"
            title="Batas waktu reopen"
            message={`Sisa waktu untuk membuka kembali tiket ini: sekitar ${reopenHoursLeft} jam lagi.`}
          />
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Deskripsi</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <p className="whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-300">{ticket.description}</p>
              <div>
                <p className="mb-2 text-sm font-medium text-gray-800 dark:text-white/90">Lampiran</p>
                <AttachmentsSection ticket={ticket} onPreview={setPreviewAttachment} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Komentar</CardTitle>
            </CardHeader>
            <CardContent>
              <TicketCommentList
                ticketId={ticket.id}
                comments={ticket.comments ?? []}
                canPostInternal={isAgent || isAdmin}
              />
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Informasi</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Pelapor</span>
                <span className="font-medium text-gray-800 dark:text-white/90">{ticket.createdBy?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Ditugaskan ke</span>
                <span className="font-medium text-gray-800 dark:text-white/90">
                  {ticket.assignedTo?.name ?? "Belum ditugaskan"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Dibuat</span>
                <span className="text-gray-700 dark:text-gray-300">
                  {format(new Date(ticket.createdAt), "d MMM yyyy, HH:mm", { locale: localeId })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Batas SLA</span>
                <span className="text-gray-700 dark:text-gray-300">
                  {formatDistanceToNow(new Date(ticket.slaDeadline), { addSuffix: true, locale: localeId })}
                </span>
              </div>
              {ticket.rating && (
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Rating</span>
                  <span className="flex items-center gap-1 text-gray-800 dark:text-white/90">
                    {ticket.rating.score}
                    <Star className="size-3.5 fill-amber-400 text-amber-400" />
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Riwayat</CardTitle>
            </CardHeader>
            <CardContent>
              <TicketHistoryTimeline histories={ticket.histories ?? []} />
            </CardContent>
          </Card>
        </div>
      </div>

      <StatusUpdateDialog ticket={ticket} open={statusDialogOpen} onOpenChange={setStatusDialogOpen} />
      <ReassignDivisionDialog ticket={ticket} open={reassignDialogOpen} onOpenChange={setReassignDialogOpen} />
      <TicketRatingForm ticketId={ticket.id} open={ratingDialogOpen} onOpenChange={setRatingDialogOpen} />
      <AttachmentPreviewDialog attachment={previewAttachment} onClose={() => setPreviewAttachment(null)} />
      {isAdmin && (
        <>
          <AdminAssignDialog ticket={ticket} open={adminAssignDialogOpen} onOpenChange={setAdminAssignDialogOpen} />
          <EditTicketDialog ticket={ticket} open={editDialogOpen} onOpenChange={setEditDialogOpen} />
          <ConfirmDialog
            open={deleteDialogOpen}
            onOpenChange={setDeleteDialogOpen}
            title="Hapus tiket ini?"
            description={`Tiket "${ticket.ticketNumber}" beserta seluruh komentar, riwayat, lampiran, dan rating akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`}
            confirmLabel="Hapus Tiket"
            destructive
            isConfirming={deleteMutation.isPending}
            onConfirm={() => deleteMutation.mutate()}
          />
        </>
      )}
    </div>
  );
}
