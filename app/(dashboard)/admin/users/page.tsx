"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Search, Upload, UserX, UserCheck, Pencil, KeyRound, Trash2 } from "lucide-react";
import { AdminGuard } from "@/components/admin/admin-guard";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Select from "@/components/form/Select";
import Badge from "@/components/ui/badge/Badge";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card/Card";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmDialog } from "@/components/ui/confirm-dialog/ConfirmDialog";
import { RoleBadge } from "@/components/common/RoleBadge";
import { UserFormDialog } from "@/components/users/user-form-dialog";
import { BulkUploadDialog } from "@/components/users/bulk-upload-dialog";
import { ChangePasswordDialog } from "@/components/users/change-password-dialog";
import { useRoles } from "@/lib/hooks/use-roles";
import { apiClient, ApiError } from "@/lib/api-client";
import { buildQueryString, queryKeys } from "@/lib/query-keys";
import type { AppUser, ListResponse } from "@/lib/types";

type UsersResponse = ListResponse<AppUser>;

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

const STATUS_OPTIONS = [
  { value: "all", label: "Semua Status" },
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Nonaktif" },
];

function UsersManager() {
  const queryClient = useQueryClient();
  const { data: roles } = useRoles();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const limit = 20;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const handleRoleFilterChange = (value: string) => {
    setRoleFilter(value);
    setPage(1);
  };

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    setPage(1);
  };

  const params = {
    page,
    limit,
    search: debouncedSearch || undefined,
    roleId: roleFilter !== "all" ? roleFilter : undefined,
    isActive: statusFilter !== "all" ? statusFilter === "active" : undefined,
  };

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.users(params),
    queryFn: () => apiClient.get<UsersResponse>(`/users${buildQueryString(params)}`),
  });

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AppUser | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [togglingUser, setTogglingUser] = useState<AppUser | null>(null);
  const [passwordUser, setPasswordUser] = useState<AppUser | null>(null);
  const [deletingUser, setDeletingUser] = useState<AppUser | null>(null);
  const [forceDeleteUser, setForceDeleteUser] = useState<AppUser | null>(null);

  const toggleActiveMutation = useMutation({
    mutationFn: (user: AppUser) =>
      user.isActive
        ? apiClient.delete(`/users/${user.id}`)
        : apiClient.patch(`/users/${user.id}`, { isActive: true }),
    onSuccess: (_data, user) => {
      toast.success(user.isActive ? "User berhasil dinonaktifkan" : "User berhasil diaktifkan");
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setTogglingUser(null);
    },
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.message : "Gagal mengubah status user");
      setTogglingUser(null);
    },
  });

  const hardDeleteMutation = useMutation({
    mutationFn: (user: AppUser) => apiClient.delete(`/users/${user.id}/permanent`),
    onSuccess: (_data, user) => {
      toast.success(`User "${user.name}" berhasil dihapus permanen`);
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setDeletingUser(null);
    },
    onError: (error, user) => {
      setDeletingUser(null);
      if (error instanceof ApiError && error.status === 409) {
        // User masih punya tiket/komentar/riwayat terkait — tawarkan opsi hapus paksa.
        setForceDeleteUser(user);
        return;
      }
      toast.error(error instanceof ApiError ? error.message : "Gagal menghapus user secara permanen");
    },
  });

  const forceDeleteMutation = useMutation({
    mutationFn: (user: AppUser) => apiClient.delete(`/users/${user.id}/permanent?force=true`),
    onSuccess: (_data, user) => {
      toast.success(`User "${user.name}" beserta seluruh data terkait berhasil dihapus permanen`);
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      setForceDeleteUser(null);
    },
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.message : "Gagal menghapus user secara paksa");
      setForceDeleteUser(null);
    },
  });

  const users = data?.items ?? [];
  const totalPages = data?.pagination.totalPages ?? 1;
  const roleOptions = [{ value: "all", label: "Semua Role" }, ...(roles?.map((r) => ({ value: r.id, label: r.name })) ?? [])];

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle>Kelola User</CardTitle>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" startIcon={<Upload className="size-4" />} onClick={() => setBulkOpen(true)}>
            Upload CSV
          </Button>
          <Button
            size="sm"
            startIcon={<Plus className="size-4" />}
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            Tambah User
          </Button>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Cari nama atau email..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="sm:w-48">
            <Select options={roleOptions} value={roleFilter} onChange={handleRoleFilterChange} />
          </div>
          <div className="sm:w-40">
            <Select options={STATUS_OPTIONS} value={statusFilter} onChange={handleStatusFilterChange} />
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-col gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
            Tidak ada user yang cocok dengan filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                <TableRow>
                  <TableCell isHeader className="px-4 py-3">
                    {" "}
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                    Nama
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                    Email
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                    Role
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                    Division
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                    Status
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-end text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                    Aksi
                  </TableCell>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="px-4 py-3">
                      <span className="flex size-8 items-center justify-center rounded-full bg-brand-500 text-xs font-semibold text-white">
                        {initials(user.name)}
                      </span>
                    </TableCell>
                    <TableCell className="px-4 py-3 font-medium text-gray-800 dark:text-white/90">{user.name}</TableCell>
                    <TableCell className="px-4 py-3 text-gray-500 dark:text-gray-400">{user.email}</TableCell>
                    <TableCell className="px-4 py-3">
                      <RoleBadge code={user.role.code} name={user.role.name} />
                    </TableCell>
                    <TableCell className="px-4 py-3 text-gray-700 dark:text-gray-300">{user.division?.name ?? "-"}</TableCell>
                    <TableCell className="px-4 py-3">
                      <Badge size="sm" color={user.isActive ? "success" : "light"}>
                        {user.isActive ? "Aktif" : "Nonaktif"}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-4 py-3 text-end">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => {
                            setEditing(user);
                            setFormOpen(true);
                          }}
                          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          onClick={() => setTogglingUser(user)}
                          className={`rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-white/5 ${
                            user.isActive ? "text-error-500" : "text-gray-500 dark:text-gray-400"
                          }`}
                          title={user.isActive ? "Nonaktifkan" : "Aktifkan"}
                        >
                          {user.isActive ? <UserX className="size-4" /> : <UserCheck className="size-4" />}
                        </button>
                        <button
                          onClick={() => setPasswordUser(user)}
                          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
                          title="Ganti Password"
                        >
                          <KeyRound className="size-4" />
                        </button>
                        <button
                          onClick={() => setDeletingUser(user)}
                          className="rounded-lg p-2 text-error-500 hover:bg-gray-100 dark:hover:bg-white/5"
                          title="Hapus Permanen"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-2">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Halaman {page} dari {totalPages}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Sebelumnya
              </Button>
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                Selanjutnya
              </Button>
            </div>
          </div>
        )}
      </CardContent>

      <UserFormDialog open={formOpen} onOpenChange={setFormOpen} editing={editing} />
      <BulkUploadDialog open={bulkOpen} onOpenChange={setBulkOpen} />
      <ChangePasswordDialog open={!!passwordUser} onOpenChange={(open) => !open && setPasswordUser(null)} user={passwordUser} />

      <ConfirmDialog
        open={!!togglingUser}
        onOpenChange={(open) => !open && setTogglingUser(null)}
        title={togglingUser?.isActive ? "Nonaktifkan user?" : "Aktifkan kembali user?"}
        description={
          togglingUser?.isActive
            ? `"${togglingUser?.name}" tidak akan bisa login sampai diaktifkan kembali.`
            : `"${togglingUser?.name}" akan bisa login kembali ke sistem.`
        }
        destructive={!!togglingUser?.isActive}
        isConfirming={toggleActiveMutation.isPending}
        onConfirm={() => togglingUser && toggleActiveMutation.mutate(togglingUser)}
      />

      <ConfirmDialog
        open={!!deletingUser}
        onOpenChange={(open) => !open && setDeletingUser(null)}
        title="Hapus user secara permanen?"
        description={`"${deletingUser?.name}" akan dihapus permanen dan tidak bisa dikembalikan. Aksi ini akan gagal jika user masih memiliki tiket, komentar, atau riwayat terkait — gunakan nonaktifkan sebagai gantinya jika demikian.`}
        confirmLabel="Hapus Permanen"
        destructive
        isConfirming={hardDeleteMutation.isPending}
        onConfirm={() => deletingUser && hardDeleteMutation.mutate(deletingUser)}
      />

      <ConfirmDialog
        open={!!forceDeleteUser}
        onOpenChange={(open) => !open && setForceDeleteUser(null)}
        title="Hapus paksa beserta seluruh data terkait?"
        description={`"${forceDeleteUser?.name}" masih memiliki tiket, komentar, atau riwayat. Hapus paksa akan menghapus SEMUA tiket yang dia buat (beserta komentar, lampiran, dan riwayatnya), komentar/riwayat miliknya di tiket lain, dan artikel FAQ yang dia tulis — semua tidak bisa dikembalikan.`}
        confirmLabel="Ya, Hapus Paksa"
        destructive
        isConfirming={forceDeleteMutation.isPending}
        onConfirm={() => forceDeleteUser && forceDeleteMutation.mutate(forceDeleteUser)}
      />
    </Card>
  );
}

export default function AdminUsersPage() {
  return (
    <AdminGuard>
      <UsersManager />
    </AdminGuard>
  );
}
