import { AdminFrame } from "@/app/admin/admin-client";
import { AdminPagesListView } from "@/app/admin/pages/pages-client";

export default function AdminPagesPage() {
  return (
    <AdminFrame>
      <AdminPagesListView />
    </AdminFrame>
  );
}
