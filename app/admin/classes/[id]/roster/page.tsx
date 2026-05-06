import { AdminFrame } from "@/app/admin/admin-client";
import { AdminClassRosterView } from "@/app/admin/classes/[id]/roster/roster-client";

type AdminClassRosterPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminClassRosterPage({
  params,
}: AdminClassRosterPageProps) {
  const { id } = await params;

  return (
    <AdminFrame>
      <AdminClassRosterView id={id} />
    </AdminFrame>
  );
}
