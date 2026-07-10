import { describe, expect, it } from "vitest";
import { GAME_REGISTRY } from "./registry";

describe("GAME_REGISTRY", () => {
  it("has an entry for every backend slug", () => {
    expect(Object.keys(GAME_REGISTRY).sort()).toEqual(
      [
        "placeholder_1",
        "placeholder_2",
        "reflex_tap",
        "scratch_card",
        "spin_wheel",
        "trivia_quiz",
      ].sort(),
    );
  });

  it("every entry has a name and a component", () => {
    for (const entry of Object.values(GAME_REGISTRY)) {
      expect(typeof entry.name).toBe("string");
      expect(entry.component).toBeTruthy();
    }
  });

  it("flags placeholder slots and not real games", () => {
    expect(GAME_REGISTRY.placeholder_1.isPlaceholder).toBe(true);
    expect(GAME_REGISTRY.spin_wheel.isPlaceholder).toBeFalsy();
  });
});
