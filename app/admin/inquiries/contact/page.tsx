import { AdminFrame, InquiryListView } from "@/app/admin/admin-client";

export default function AdminContactInquiriesPage() {
  return (
    <AdminFrame>
      <InquiryListView kind="contact" />
    </AdminFrame>
  );
}
