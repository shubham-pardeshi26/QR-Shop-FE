import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import SpinWheel from "./SpinWheel";
import type { PlayResult } from "../lib/types";

const WIN: PlayResult = {
  coupon: { code: "SPIN0001", discount_type: "percent", value: 10, status: "issued", expires_at: null },
  prize_label: "B",
  message: null,
};

describe("SpinWheel", () => {
  it("renders a Spin button and one slice per segment", () => {
    const { container } = render(
      <SpinWheel
        gameId="g1"
        segments={[{ label: "A" }, { label: "B" }, { label: "C" }]}
        onFinish={vi.fn()}
      />,
    );
    expect(screen.getByRole("button", { name: /spin/i })).toBeInTheDocument();
    expect(container.querySelectorAll("path")).toHaveLength(3);
  });

  it("falls back to a simple reveal when there are no segments", async () => {
    const onFinish = vi.fn().mockResolvedValue(WIN);
    render(<SpinWheel gameId="g1" segments={[]} onFinish={onFinish} />);
    await userEvent.click(screen.getByRole("button", { name: /reveal reward/i }));
    expect(await screen.findByText("SPIN0001")).toBeInTheDocument();
  });

  it("spins, then reveals the coupon after the transition ends", async () => {
    const onFinish = vi.fn().mockResolvedValue(WIN);
    const { container } = render(
      <SpinWheel gameId="g1" segments={[{ label: "A" }, { label: "B" }]} onFinish={onFinish} />,
    );
    await userEvent.click(screen.getByRole("button", { name: /spin/i }));
    await waitFor(() => expect(onFinish).toHaveBeenCalled());

    // jsdom doesn't run CSS transitions, so fire transitionend until the result
    // (set once `pending` is populated post-await) renders.
    await waitFor(() => {
      fireEvent.transitionEnd(container.querySelector("svg")!);
      expect(screen.getByText("SPIN0001")).toBeInTheDocument();
    });
  });
});
