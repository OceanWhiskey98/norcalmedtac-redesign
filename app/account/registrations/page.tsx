import {
  AccountFrame,
  AccountRegistrationsView,
} from "@/app/account/account-client";
import { getAccountClassSummaryMap } from "@/app/account/class-summaries";

export default async function AccountRegistrationsPage() {
  const classSummaries = await getAccountClassSummaryMap();

  return (
    <AccountFrame>
      <AccountRegistrationsView
        classSummaries={classSummaries}
        kind="registration"
      />
    </AccountFrame>
  );
}
