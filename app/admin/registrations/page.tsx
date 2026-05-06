import { AdminFrame, RegistrationsView } from "@/app/admin/admin-client";
import { getClassSummaryMap } from "@/lib/class-summaries";

export default async function AdminRegistrationsPage() {
  const classSummaries = await getClassSummaryMap();

  return (
    <AdminFrame>
      <RegistrationsView classSummaries={classSummaries} />
    </AdminFrame>
  );
}
