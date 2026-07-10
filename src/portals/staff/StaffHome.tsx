import { useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { LoginGate } from "../../components/LoginGate";
import { QrScanner } from "../../components/QrScanner";
import { Button, Card, ErrorText, Field, GhostButton, Spinner, TextInput } from "../../components/ui";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { errorMessage } from "../../lib/errors";
import type { Activity, StaffCoupon } from "../../lib/types";

export default function StaffHome() {
  return (
    <LoginGate role={["staff", "shop_admin"]} title="Staff">
      <StaffDashboard />
    </LoginGate>
  );
}

function StaffDashboard() {
  const { profile, signOut } = useAuth();
  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Staff · Redeem</h1>
        <div className="flex items-center gap-3 text-sm text-gray-500">
          <span>{profile?.email}</span>
          <GhostButton onClick={() => signOut()}>Sign out</GhostButton>
        </div>
      </header>
      <Redeem />
      <ActivityPanel />
    </div>
  );
}

function Redeem() {
  const qc = useQueryClient();
  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState<StaffCoupon | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [redeemed, setRedeemed] = useState(false);
  const [scanning, setScanning] = useState(false);

  const validate = useMutation({
    mutationFn: async (c: string) => (await api.post<StaffCoupon>("/staff/coupons/validate", { code: c })).data,
    onSuccess: (data) => {
      setCoupon(data);
      setError(null);
      setRedeemed(false);
    },
    onError: (e: unknown) => {
      setCoupon(null);
      setError(errorMessage(e));
    },
  });

  const redeem = useMutation({
    mutationFn: async (id: string) => (await api.post<StaffCoupon>(`/staff/coupons/${id}/redeem`, {})).data,
    onSuccess: (data) => {
      setCoupon(data);
      setRedeemed(true);
      setError(null);
      qc.invalidateQueries({ queryKey: ["staff-activity"] });
    },
    onError: (e: unknown) => setError(errorMessage(e)),
  });

  function onValidate(e: FormEvent) {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    if (c) validate.mutate(c);
  }

  function onScan(text: string) {
    const c = text.trim().toUpperCase();
    setCode(c);
    setScanning(false);
    validate.mutate(c);
  }

  return (
    <Card>
      {scanning && <QrScanner onResult={onScan} onClose={() => setScanning(false)} />}
      <form onSubmit={onValidate} className="flex items-end gap-2">
        <div className="flex-1">
          <Field label="Coupon code">
            <TextInput
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="ABC12XYZ"
              className="font-mono tracking-widest"
            />
          </Field>
        </div>
        <GhostButton type="button" onClick={() => setScanning(true)}>
          📷 Scan
        </GhostButton>
        <Button type="submit" disabled={validate.isPending}>
          {validate.isPending ? "Checking…" : "Check"}
        </Button>
      </form>

      <ErrorText>{error}</ErrorText>

      {coupon && (
        <div className="mt-4 rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-lg font-bold tracking-widest">{coupon.code}</span>
            <StatusBadge coupon={coupon} redeemed={redeemed} />
          </div>
          <p className="mt-1 text-sm text-gray-600">
            {coupon.prize_label ? `${coupon.prize_label} · ${discountText(coupon)}` : discountText(coupon)}
          </p>
          {(coupon.customer_name || coupon.customer_phone) && (
            <p className="text-xs text-gray-400">
              {coupon.customer_name} {coupon.customer_phone && `· ${coupon.customer_phone}`}
            </p>
          )}
          {coupon.expires_at && (
            <p className="text-xs text-gray-400">
              Expires {new Date(coupon.expires_at).toLocaleString()}
            </p>
          )}
          {coupon.valid && !redeemed && (
            <Button
              className="mt-3 w-full py-3"
              onClick={() => redeem.mutate(coupon.id)}
              disabled={redeem.isPending}
            >
              {redeem.isPending ? "Redeeming…" : "Redeem"}
            </Button>
          )}
          {!coupon.valid && !redeemed && (
            <p className="mt-2 text-sm font-medium text-red-600">Not redeemable: {coupon.reason}</p>
          )}
        </div>
      )}
    </Card>
  );
}

function discountText(c: StaffCoupon): string {
  if (c.discount_type === "percent") return `${c.value}% off`;
  if (c.discount_type === "amount") return `${c.value} off`;
  return "Free item";
}

function StatusBadge({ coupon, redeemed }: { coupon: StaffCoupon; redeemed: boolean }) {
  const ok = redeemed || coupon.status === "redeemed";
  if (ok) return <span className="rounded bg-green-100 px-2 py-1 text-xs font-medium text-green-700">Redeemed ✓</span>;
  if (coupon.valid) return <span className="rounded bg-indigo-100 px-2 py-1 text-xs font-medium text-indigo-700">Valid</span>;
  return <span className="rounded bg-red-100 px-2 py-1 text-xs font-medium text-red-700">{coupon.reason}</span>;
}

function ActivityPanel() {
  const q = useQuery({
    queryKey: ["staff-activity"],
    queryFn: async () => (await api.get<Activity>("/staff/activity")).data,
  });

  if (q.isLoading) return <Spinner />;
  if (!q.data) return null;

  return (
    <Card>
      <div className="grid grid-cols-3 gap-4 text-center">
        <Stat label="Plays today" value={q.data.plays_today} />
        <Stat label="Coupons today" value={q.data.coupons_today} />
        <Stat label="Redeemed today" value={q.data.redeemed_today} />
      </div>
      <h3 className="mb-2 mt-4 text-sm font-semibold">Recent coupons</h3>
      {q.data.recent.length === 0 ? (
        <p className="text-sm text-gray-400">Nothing yet.</p>
      ) : (
        <ul className="divide-y divide-gray-100 text-sm">
          {q.data.recent.map((c) => (
            <li key={c.id} className="flex justify-between py-1.5">
              <span className="font-mono">{c.code}</span>
              <span className="text-gray-400">
                {c.prize_label ?? discountText(c)} · {c.status}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs uppercase tracking-wide text-gray-500">{label}</p>
    </div>
  );
}
