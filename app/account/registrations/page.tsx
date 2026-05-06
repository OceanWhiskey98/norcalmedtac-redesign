import {
  AccountFrame,
  AccountRegistrationsView,
} from "@/app/account/account-client";

export default function AccountRegistrationsPage() {
  return (
    <AccountFrame>
      <AccountRegistrationsView kind="registration" />
    </AccountFrame>
  );
}
