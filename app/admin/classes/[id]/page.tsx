import { AdminFrame } from "@/app/admin/admin-client";
import { AdminClassFormView } from "@/app/admin/classes/classes-client";

export default async function EditAdminClassPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <AdminFrame>
      <AdminClassFormView id={id} mode="edit" />
    </AdminFrame>
  );
}

