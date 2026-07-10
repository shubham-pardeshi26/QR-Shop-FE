import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import ScratchCard from "./ScratchCard";
import type { PlayResult } from "../lib/types";

const WIN: PlayResult = {
  coupon: { code: "SCRATCH1", discount_type: "percent", value: 10, status: "issued", expires_at: null },
  prize_label: "10% off",
  message: null,
};

// jsdom has no canvas 2d context (getContext returns null); the component
// guards against that, and the "Reveal now" button drives the flow directly.
describe("ScratchCard", () => {
  it("reveals a coupon via the Reveal button", async () => {
    const onFinish = vi.fn().mockResolvedValue(WIN);
    render(<ScratchCard gameId="g1" segments={[]} onFinish={onFinish} />);

    await userEvent.click(screen.getByRole("button", { name: /reveal now/i }));

    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(await screen.findByText("SCRATCH1")).toBeInTheDocument();
  });
});
