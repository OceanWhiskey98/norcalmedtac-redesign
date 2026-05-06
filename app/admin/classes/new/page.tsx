import { AdminFrame } from "@/app/admin/admin-client";
import { AdminClassFormView } from "@/app/admin/classes/classes-client";

export default async function NewAdminClassPage({
  searchParams,
}: {
  searchParams: Promise<{ duplicate?: string }>;
}) {
  const { duplicate } = await searchParams;

  return (
    <AdminFrame>
      <AdminClassFormView duplicateId={duplicate} mode="create" />
    </AdminFrame>
  );
}

