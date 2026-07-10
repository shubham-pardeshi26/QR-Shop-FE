import { useEffect, useRef, useState } from "react";

import CouponCard from "../components/CouponCard";
import { Button } from "../components/ui";
import type { PlayResult } from "../lib/types";
import type { GameProps } from "./registry";

const DURATION = 6; // seconds
type Phase = "idle" | "playing" | "done";

// Skill game: score = number of taps landed in the time limit. The backend maps
// that score into a prize tier's [min_score, max_score] band.
export default function ReflexTap({ onFinish }: GameProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [target, setTarget] = useState({ x: 50, y: 50 });
  const [result, setResult] = useState<PlayResult | null>(null);
  const scoreRef = useRef(0);
  const finished = useRef(false);

  useEffect(() => {
    if (phase !== "playing") return;
    if (timeLeft <= 0) {
      if (!finished.current) {
        finished.current = true;
        setPhase("done");
        onFinish(scoreRef.current).then(setResult);
      }
      return;
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
    // onFinish is stable enough for this short-lived game; deps kept minimal.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, timeLeft]);

  function moveTarget() {
    setTarget({ x: 12 + Math.random() * 76, y: 12 + Math.random() * 76 });
  }

  function start() {
    finished.current = false;
    scoreRef.current = 0;
    setScore(0);
    setTimeLeft(DURATION);
    setPhase("playing");
    moveTarget();
  }

  function hit() {
    if (phase !== "playing") return;
    scoreRef.current += 1;
    setScore(scoreRef.current);
    moveTarget();
  }

  if (result) return <CouponCard result={result} />;

  if (phase === "idle") {
    return (
      <div className="flex flex-col items-center gap-4 p-6 text-center">
        <p className="text-gray-600">Tap the dot as many times as you can in {DURATION} seconds!</p>
        <Button onClick={start}>Start</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex w-64 justify-between text-sm font-medium">
        <span>⏱ {timeLeft}s</span>
        <span>Score: {score}</span>
      </div>
      <div className="relative h-72 w-64 overflow-hidden rounded-xl bg-indigo-50">
        {phase === "playing" && (
          <button
            onClick={hit}
            aria-label="target"
            className="absolute h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600 shadow-lg active:scale-90"
            style={{ left: `${target.x}%`, top: `${target.y}%` }}
          />
        )}
      </div>
    </div>
  );
}
