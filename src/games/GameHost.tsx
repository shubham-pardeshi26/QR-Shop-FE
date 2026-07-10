import { Suspense } from "react";
import { GAME_REGISTRY, type GameProps } from "./registry";

type Props = GameProps & { slug: string };

// Renders the game component registered under `slug`. This is the single
// integration point for every game, including future placeholder slots.
export default function GameHost({ slug, ...gameProps }: Props) {
  const entry = GAME_REGISTRY[slug];
  if (!entry) {
    return <div className="p-4 text-red-600">Unknown game: {slug}</div>;
  }
  const Game = entry.component;
  return (
    <Suspense fallback={<div className="p-4 text-gray-500">Loading game…</div>}>
      <Game {...gameProps} />
    </Suspense>
  );
}
