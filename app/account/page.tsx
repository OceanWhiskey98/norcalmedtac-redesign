import { AccountDashboard, AccountFrame } from "@/app/account/account-client";
import { getAccountClassSummaryMap } from "@/app/account/class-summaries";

export default async function AccountPage() {
  const classSummaries = await getAccountClassSummaryMap();

  return (
    <AccountFrame>
      <AccountDashboard classSummaries={classSummaries} />
    </AccountFrame>
  );
}
