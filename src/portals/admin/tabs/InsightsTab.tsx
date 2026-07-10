import { useQuery } from "@tanstack/react-query";

import { Button, Card, Spinner } from "../../../components/ui";
import { api } from "../../../lib/api";
import type { Analytics } from "../../../lib/types";

export default function InsightsTab() {
  const q = useQuery({
    queryKey: ["admin-analytics"],
    queryFn: async () => (await api.get<Analytics>("/admin/analytics")).data,
  });

  async function exportLeads() {
    const res = await api.get("/admin/leads.csv", { responseType: "blob" });
    const url = URL.createObjectURL(res.data as Blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "leads.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  if (q.isLoading) return <Spinner />;
  if (!q.data) return <p className="text-sm text-gray-400">Could not load analytics.</p>;

  const a = q.data;
  const maxDay = Math.max(1, ...a.coupons_last_7_days.map((d) => d.coupons));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Customers" value={a.total_customers} />
        <Stat label="Plays" value={a.total_plays} />
        <Stat label="Coupons" value={a.coupons_issued} />
        <Stat label="Redeemed" value={`${a.coupons_redeemed} (${Math.round(a.redemption_rate * 100)}%)`} />
      </div>

      <Card>
        <h3 className="mb-3 text-sm font-semibold">Coupons issued — last 7 days</h3>
        <div className="flex h-32 items-end gap-2">
          {a.coupons_last_7_days.map((d) => (
            <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
              <div
                className="w-full rounded-t bg-indigo-500"
                style={{ height: `${(d.coupons / maxDay) * 100}%` }}
                title={`${d.coupons}`}
              />
              <span className="text-[10px] text-gray-400">{d.date.slice(5)}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="mb-2 text-sm font-semibold">Plays by game</h3>
        {a.plays_by_game.length === 0 ? (
          <p className="text-sm text-gray-400">No plays yet.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {a.plays_by_game.map((g) => (
              <li key={g.game} className="flex justify-between">
                <span>{g.game}</span>
                <span className="text-gray-500">{g.plays}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold">Leads</h3>
            <p className="text-xs text-gray-400">Export captured customers (name + phone) as CSV.</p>
          </div>
          <Button onClick={exportLeads}>Export CSV</Button>
        </div>
      </Card>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <Card>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs uppercase tracking-wide text-gray-500">{label}</p>
    </Card>
  );
}
