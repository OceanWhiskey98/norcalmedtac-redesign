import {
  AccountFrame,
  AccountRegistrationsView,
} from "@/app/account/account-client";

export default function AccountWaitlistPage() {
  return (
    <AccountFrame>
      <AccountRegistrationsView kind="waitlist" />
    </AccountFrame>
  );
}
