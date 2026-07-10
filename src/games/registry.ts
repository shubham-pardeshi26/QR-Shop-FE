import { lazy } from "react";
import type { ComponentType } from "react";
import type { PlayResult, Segment } from "../lib/types";

// Props every game component receives. The host performs the actual play via
// `onFinish` (which calls the backend and returns the resolved prize); skill
// games pass a `score`, random games omit it. `segments` are the prize labels
// to render (e.g. wheel slices).
export type GameProps = {
  gameId: string;
  segments: Segment[];
  onFinish: (score?: number) => Promise<PlayResult>;
};

export type GameEntry = {
  slug: string;
  name: string;
  component: ComponentType<GameProps>;
  isPlaceholder?: boolean;
};

// Keys MUST match the backend GAME_CATALOG slugs. The four launch games are
// live; the two reserved placeholder slots use the shared Placeholder.
const SpinWheel = lazy(() => import("./SpinWheel"));
const ScratchCard = lazy(() => import("./ScratchCard"));
const ReflexTap = lazy(() => import("./ReflexTap"));
const TriviaQuiz = lazy(() => import("./TriviaQuiz"));
const Placeholder = lazy(() => import("./Placeholder"));

export const GAME_REGISTRY: Record<string, GameEntry> = {
  spin_wheel: { slug: "spin_wheel", name: "Spin the Wheel", component: SpinWheel },
  scratch_card: { slug: "scratch_card", name: "Scratch Card", component: ScratchCard },
  reflex_tap: { slug: "reflex_tap", name: "Reflex Tap", component: ReflexTap },
  trivia_quiz: { slug: "trivia_quiz", name: "Trivia Quiz", component: TriviaQuiz },
  placeholder_1: {
    slug: "placeholder_1",
    name: "Coming Soon",
    component: Placeholder,
    isPlaceholder: true,
  },
  placeholder_2: {
    slug: "placeholder_2",
    name: "Coming Soon",
    component: Placeholder,
    isPlaceholder: true,
  },
};
