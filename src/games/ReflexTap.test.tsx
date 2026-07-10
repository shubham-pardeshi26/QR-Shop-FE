import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import ReflexTap from "./ReflexTap";
import type { PlayResult } from "../lib/types";

const RESULT: PlayResult = { coupon: null, prize_label: null, message: "done" };

describe("ReflexTap", () => {
  it("starts the game and increments the score on a tap", async () => {
    const onFinish = vi.fn().mockResolvedValue(RESULT);
    render(<ReflexTap gameId="g1" segments={[]} onFinish={onFinish} />);

    await userEvent.click(screen.getByRole("button", { name: /start/i }));
    expect(screen.getByText(/Score: 0/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /target/i }));
    expect(screen.getByText(/Score: 1/)).toBeInTheDocument();
  });
});
