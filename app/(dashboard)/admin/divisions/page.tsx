import { AdminGuard } from "@/components/admin/admin-guard";
import { MasterDataManager } from "@/components/admin/master-data-manager";
import { queryKeys } from "@/lib/query-keys";

export default function AdminDivisionsPage() {
  return (
    <AdminGuard>
      <MasterDataManager
        title="Kelola Division"
        description="Master data divisi. Divisi bawaan sistem (IT, AKADEMIK, BUSP) tidak bisa diubah kodenya atau dihapus."
        entityLabel="Division"
        endpoint="/divisions"
        queryKey={queryKeys.divisions}
        listField="divisions"
        addButtonLabel="Tambah Division"
      />
    </AdminGuard>
  );
}
