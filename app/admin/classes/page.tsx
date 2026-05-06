import { AdminFrame } from "@/app/admin/admin-client";
import { AdminClassesListView } from "@/app/admin/classes/classes-client";

export default function AdminClassesPage() {
  return (
    <AdminFrame>
      <AdminClassesListView />
    </AdminFrame>
  );
}

