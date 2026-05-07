import { AdminFrame } from "@/app/admin/admin-client";
import { AdminPageEditorView } from "@/app/admin/pages/pages-client";

type AdminPageEditorPageProps = {
  params: Promise<{ pageId: string }>;
};

export default async function AdminPageEditorPage({
  params,
}: AdminPageEditorPageProps) {
  const { pageId } = await params;

  return (
    <AdminFrame>
      <AdminPageEditorView pageId={pageId} />
    </AdminFrame>
  );
}
