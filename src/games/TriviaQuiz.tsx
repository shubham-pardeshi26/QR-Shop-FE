import { useState } from "react";

import CouponCard from "../components/CouponCard";
import type { PlayResult } from "../lib/types";
import type { GameProps } from "./registry";

// Skill game: score = number of correct answers (0–3). The backend maps it into
// a prize tier's [min_score, max_score] band. (A future version can pull
// questions from the game's admin config instead of this default set.)
const QUESTIONS = [
  { q: "Which is larger?", options: ["A kilobyte", "A megabyte", "A byte"], answer: 1 },
  { q: "Blue + yellow makes…", options: ["Green", "Purple", "Orange"], answer: 0 },
  { q: "How many sides does a hexagon have?", options: ["5", "6", "8"], answer: 1 },
];

export default function TriviaQuiz({ onFinish }: GameProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<PlayResult | null>(null);

  if (result) return <CouponCard result={result} />;

  async function answer(choice: number) {
    if (busy) return;
    const nextScore = score + (choice === QUESTIONS[idx].answer ? 1 : 0);
    setScore(nextScore);
    if (idx + 1 < QUESTIONS.length) {
      setIdx(idx + 1);
    } else {
      setBusy(true);
      setResult(await onFinish(nextScore));
    }
  }

  const question = QUESTIONS[idx];

  return (
    <div className="space-y-4">
      <p className="text-center text-sm text-gray-500">
        Question {idx + 1} of {QUESTIONS.length}
      </p>
      <p className="text-center text-lg font-medium">{question.q}</p>
      <div className="space-y-2">
        {question.options.map((opt, i) => (
          <button
            key={i}
            disabled={busy}
            onClick={() => answer(i)}
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-left hover:bg-indigo-50 disabled:opacity-50"
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}
