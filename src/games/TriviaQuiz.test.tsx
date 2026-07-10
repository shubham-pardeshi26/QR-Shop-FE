import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import TriviaQuiz from "./TriviaQuiz";
import type { PlayResult } from "../lib/types";

const RESULT: PlayResult = { coupon: null, prize_label: null, message: "Thanks for playing!" };

describe("TriviaQuiz", () => {
  it("scores correct answers and finishes with the score", async () => {
    const onFinish = vi.fn().mockResolvedValue(RESULT);
    render(<TriviaQuiz gameId="g1" segments={[]} onFinish={onFinish} />);

    // Correct answers to the three default questions.
    await userEvent.click(screen.getByText("A megabyte"));
    await userEvent.click(screen.getByText("Green"));
    await userEvent.click(screen.getByText("6"));

    await waitFor(() => expect(onFinish).toHaveBeenCalledWith(3));
    expect(await screen.findByText(/Thanks for playing/)).toBeInTheDocument();
  });

  it("advances through questions", async () => {
    const onFinish = vi.fn().mockResolvedValue(RESULT);
    render(<TriviaQuiz gameId="g1" segments={[]} onFinish={onFinish} />);
    expect(screen.getByText("Question 1 of 3")).toBeInTheDocument();
    await userEvent.click(screen.getByText("A kilobyte")); // wrong, but advances
    expect(screen.getByText("Question 2 of 3")).toBeInTheDocument();
  });
});
