import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import CouponCard from "./CouponCard";
import type { PlayResult } from "../lib/types";

describe("CouponCard", () => {
  it("shows the prize label and code when a coupon is won", () => {
    const result: PlayResult = {
      coupon: {
        code: "ABC12XYZ",
        discount_type: "percent",
        value: 10,
        status: "issued",
        expires_at: null,
      },
      prize_label: "Free Coffee",
      message: null,
    };
    render(<CouponCard result={result} />);
    expect(screen.getByText("You won")).toBeInTheDocument();
    expect(screen.getByText("Free Coffee")).toBeInTheDocument();
    expect(screen.getByText("ABC12XYZ")).toBeInTheDocument();
    expect(screen.getByText("10% off")).toBeInTheDocument();
  });

  it("shows the message when there is no coupon", () => {
    const result: PlayResult = { coupon: null, prize_label: null, message: "No prize this time" };
    render(<CouponCard result={result} />);
    expect(screen.getByText(/No prize this time/)).toBeInTheDocument();
  });
});
