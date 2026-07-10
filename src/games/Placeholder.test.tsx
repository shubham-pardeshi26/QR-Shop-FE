import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import Placeholder from "./Placeholder";
import type { PlayResult } from "../lib/types";

const WIN: PlayResult = {
  coupon: { code: "REVEAL01", discount_type: "amount", value: 5, status: "issued", expires_at: null },
  prize_label: "₹5 off",
  message: null,
};

describe("Placeholder game", () => {
  it("calls onFinish and reveals the coupon", async () => {
    const onFinish = vi.fn().mockResolvedValue(WIN);
    render(<Placeholder gameId="g1" segments={[]} onFinish={onFinish} />);

    await userEvent.click(screen.getByRole("button", { name: /reveal/i }));

    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(await screen.findByText("REVEAL01")).toBeInTheDocument();
  });
});
