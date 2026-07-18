import { AdminGuard } from "@/components/admin/admin-guard";
import { MasterDataManager } from "@/components/admin/master-data-manager";
import { queryKeys } from "@/lib/query-keys";

export default function AdminRolesPage() {
  return (
    <AdminGuard>
      <MasterDataManager
        title="Kelola Role"
        description="Master data role pengguna. Role bawaan sistem tidak bisa diubah kodenya atau dihapus."
        entityLabel="Role"
        endpoint="/roles"
        queryKey={queryKeys.roles}
        listField="roles"
        addButtonLabel="Tambah Role"
      />
    </AdminGuard>
  );
}
