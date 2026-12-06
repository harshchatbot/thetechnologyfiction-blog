import { AdminShell } from "@/components/admin/admin-shell";
import { Card } from "@/components/ui/card";
import { listSubscribersAdmin } from "@/features/newsletter/actions";
import { requireAdminUser } from "@/lib/firebase/auth";
import { formatDate } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function AdminSubscribersPage() {
  const user = await requireAdminUser();
  const subscribers = await listSubscribersAdmin();
  const csv = ["email,source,page,created_at", ...subscribers.map((s) => [s.email, s.source, s.page || "", s.createdAt].map((v) => `"${v.replace(/"/g, '""')}"`).join(","))].join("\n");
  const csvHref = `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;

  return (
    <AdminShell
      user={user}
      currentPath="/admin/subscribers"
      title="Subscribers"
      description="Inner Circle signups from the homepage, articles and the slide-in invite. Export to CSV for your email tool."
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Card className="p-5">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Total subscribers</p>
          <p className="mt-2 text-3xl font-semibold text-ink">{subscribers.length}</p>
        </Card>
        {subscribers.length > 0 && (
          <a href={csvHref} download="inner-circle-subscribers.csv" className="rounded-full border border-slate-300 px-5 py-2 text-sm font-medium text-ink hover:border-accent hover:text-accent">
            Download CSV
          </a>
        )}
      </div>
      <Card className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-[0.14em] text-slate-400">
            <tr><th className="p-4">Email</th><th className="p-4">Source</th><th className="p-4">Page</th><th className="p-4">Joined</th></tr>
          </thead>
          <tbody>
            {subscribers.map((s) => (
              <tr key={s.id} className="border-t border-slate-100">
                <td className="p-4 font-medium text-ink">{s.email}</td>
                <td className="p-4 text-slate-500">{s.source}</td>
                <td className="p-4 text-slate-500">{s.page || "-"}</td>
                <td className="p-4 text-slate-500">{formatDate(s.createdAt)}</td>
              </tr>
            ))}
            {subscribers.length === 0 && (
              <tr><td colSpan={4} className="p-6 text-slate-500">No subscribers yet.</td></tr>
            )}
          </tbody>
        </table>
      </Card>
    </AdminShell>
  );
}
