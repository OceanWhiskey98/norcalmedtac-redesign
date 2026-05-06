import {
  AccountFrame,
  AccountRegistrationDetailView,
} from "@/app/account/account-client";
import { getAccountClassSummaryMap } from "@/app/account/class-summaries";

export default async function AccountRegistrationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, classSummaries] = await Promise.all([
    params,
    getAccountClassSummaryMap(),
  ]);

  return (
    <AccountFrame>
      <AccountRegistrationDetailView
        classSummaries={classSummaries}
        id={id}
        kind="registration"
      />
    </AccountFrame>
  );
}
