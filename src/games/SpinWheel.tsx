import { useState } from "react";

import CouponCard from "../components/CouponCard";
import { Button } from "../components/ui";
import type { PlayResult } from "../lib/types";
import type { GameProps } from "./registry";

const COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#3b82f6",
  "#ef4444",
  "#14b8a6",
];

// Point on the unit circle at `deg` measured clockwise from the top.
function point(deg: number): [number, number] {
  const t = (deg * Math.PI) / 180;
  return [Math.sin(t), -Math.cos(t)];
}

function slicePath(i: number, segAngle: number): string {
  const [x0, y0] = point(i * segAngle);
  const [x1, y1] = point((i + 1) * segAngle);
  const large = segAngle > 180 ? 1 : 0;
  return `M 0 0 L ${x0} ${y0} A 1 1 0 ${large} 1 ${x1} ${y1} Z`;
}

export default function SpinWheel({ segments, onFinish }: GameProps) {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [pending, setPending] = useState<PlayResult | null>(null);
  const [result, setResult] = useState<PlayResult | null>(null);

  // No prize tiers configured — fall back to a simple reveal.
  if (segments.length === 0) {
    return <SimpleReveal onFinish={onFinish} />;
  }

  const n = segments.length;
  const segAngle = 360 / n;

  async function spin() {
    if (spinning || result) return;
    setSpinning(true);
    const res = await onFinish();
    let idx = res.prize_label ? segments.findIndex((s) => s.label === res.prize_label) : -1;
    if (idx < 0) idx = Math.floor(n / 2);
    // Land the winning slice's center under the top pointer, after 6 full turns.
    setPending(res);
    setRotation(360 * 6 + (360 - (idx * segAngle + segAngle / 2)));
  }

  function onTransitionEnd() {
    if (pending && !result) {
      setResult(pending);
      setSpinning(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative h-72 w-72">
        <div className="absolute left-1/2 top-[-6px] z-10 -translate-x-1/2 text-2xl leading-none text-gray-800">
          ▼
        </div>
        <svg
          viewBox="-1 -1 2 2"
          className="h-full w-full drop-shadow"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: spinning ? "transform 4s cubic-bezier(0.16, 1, 0.3, 1)" : "none",
          }}
          onTransitionEnd={onTransitionEnd}
        >
          {segments.map((seg, i) => {
            const [lx, ly] = point(i * segAngle + segAngle / 2);
            return (
              <g key={i}>
                <path d={slicePath(i, segAngle)} fill={COLORS[i % COLORS.length]} />
                <text
                  x={lx * 0.62}
                  y={ly * 0.62}
                  fill="white"
                  fontSize="0.1"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  transform={`rotate(${i * segAngle + segAngle / 2} ${lx * 0.62} ${ly * 0.62})`}
                >
                  {seg.label.slice(0, 12)}
                </text>
              </g>
            );
          })}
          <circle cx="0" cy="0" r="0.08" fill="white" />
        </svg>
      </div>

      {result ? (
        <CouponCard result={result} />
      ) : (
        <Button onClick={spin} disabled={spinning} className="px-6 py-3 text-base">
          {spinning ? "Spinning…" : "Spin!"}
        </Button>
      )}
    </div>
  );
}

function SimpleReveal({ onFinish }: { onFinish: GameProps["onFinish"] }) {
  const [result, setResult] = useState<PlayResult | null>(null);
  const [loading, setLoading] = useState(false);
  if (result) return <CouponCard result={result} />;
  return (
    <div className="flex flex-col items-center gap-4 p-8 text-center">
      <p className="text-gray-600">This wheel has no prizes configured yet.</p>
      <Button
        disabled={loading}
        onClick={async () => {
          setLoading(true);
          setResult(await onFinish());
        }}
      >
        {loading ? "Revealing…" : "Reveal reward"}
      </Button>
    </div>
  );
}
