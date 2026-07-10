import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

import CouponCard from "../components/CouponCard";
import { Button } from "../components/ui";
import type { PlayResult } from "../lib/types";
import type { GameProps } from "./registry";

// Random game: the physical scratching is cosmetic; the prize is drawn by the
// backend when we call onFinish (once enough has been scratched).
export default function ScratchCard({ onFinish }: GameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [result, setResult] = useState<PlayResult | null>(null);
  const scratched = useRef(0);
  const drawing = useRef(false);
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const finished = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.fillStyle = "#b8b8b8";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#6b6b6b";
    ctx.font = "18px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Scratch here!", canvas.width / 2, canvas.height / 2);
  }, []);

  async function finish() {
    if (finished.current) return;
    finished.current = true;
    setResult(await onFinish());
  }

  function positionOf(e: ReactPointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function scratch(e: ReactPointerEvent<HTMLCanvasElement>) {
    if (!drawing.current || finished.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const p = positionOf(e);
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(p.x, p.y, 16, 0, Math.PI * 2);
    ctx.fill();
    if (lastPos.current) {
      scratched.current += Math.hypot(p.x - lastPos.current.x, p.y - lastPos.current.y);
    }
    lastPos.current = p;
    if (scratched.current > 600) finish();
  }

  if (result) return <CouponCard result={result} />;

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm text-gray-500">Scratch the card to reveal your reward</p>
      <div className="relative h-40 w-64 overflow-hidden rounded-xl border border-gray-300">
        <div className="absolute inset-0 flex items-center justify-center bg-indigo-50 text-5xl">🎁</div>
        <canvas
          ref={canvasRef}
          width={256}
          height={160}
          className="relative touch-none"
          onPointerDown={(e) => {
            drawing.current = true;
            lastPos.current = null;
            e.currentTarget.setPointerCapture(e.pointerId);
            scratch(e);
          }}
          onPointerMove={scratch}
          onPointerUp={() => {
            drawing.current = false;
          }}
        />
      </div>
      <Button onClick={finish}>Reveal now</Button>
    </div>
  );
}
