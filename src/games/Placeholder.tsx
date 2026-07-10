import { useState } from "react";

import CouponCard from "../components/CouponCard";
import { Button } from "../components/ui";
import type { PlayResult } from "../lib/types";
import type { GameProps } from "./registry";

// Stand-in for games not yet implemented (and the reserved placeholder slots).
// Still exercises the real play flow: reveals whatever prize the server resolves.
export default function Placeholder({ onFinish }: GameProps) {
  const [result, setResult] = useState<PlayResult | null>(null);
  const [loading, setLoading] = useState(false);

  if (result) return <CouponCard result={result} />;

  return (
    <div className="flex flex-col items-center gap-4 p-8 text-center">
      <p className="text-lg font-medium">🎮 Reveal your reward</p>
      <Button
        disabled={loading}
        onClick={async () => {
          setLoading(true);
          setResult(await onFinish());
        }}
      >
        {loading ? "Revealing…" : "Reveal"}
      </Button>
    </div>
  );
}
