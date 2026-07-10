import { QRCodeSVG } from "qrcode.react";

import type { PlayResult } from "../lib/types";

// Shared result display used by every game once a play completes.
export default function CouponCard({ result }: { result: PlayResult }) {
  if (!result.coupon) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6 text-center">
        <p className="text-lg font-semibold text-gray-700">
          🙈 {result.message ?? "No prize this time"}
        </p>
      </div>
    );
  }

  const c = result.coupon;
  const value =
    c.discount_type === "percent"
      ? `${c.value}% off`
      : c.discount_type === "amount"
        ? `${c.value} off`
        : "Free item";

  return (
    <div className="rounded-xl border-2 border-dashed border-indigo-400 bg-indigo-50 p-6 text-center">
      <p className="text-sm uppercase tracking-wide text-indigo-500">You won</p>
      <p className="text-2xl font-bold text-indigo-700">{result.prize_label ?? value}</p>
      <p className="mt-1 text-sm text-gray-600">{value}</p>
      <div className="mt-4 rounded-lg bg-white p-3 shadow-sm">
        <p className="text-xs text-gray-400">Show this at the counter</p>
        <QRCodeSVG value={c.code} size={144} className="mx-auto my-3" />
        <p className="font-mono text-2xl font-bold tracking-widest text-gray-800">{c.code}</p>
      </div>
      {c.expires_at && (
        <p className="mt-2 text-xs text-gray-400">
          Expires {new Date(c.expires_at).toLocaleDateString()}
        </p>
      )}
    </div>
  );
}
