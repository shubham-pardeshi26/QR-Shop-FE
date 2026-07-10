import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import CustomerHome from "./CustomerHome";

// Mock the API client (hoisted so the vi.mock factory can use it). This also
// avoids importing the real Supabase client.
const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
vi.mock("../../lib/api", () => ({ api }));

function renderCustomer(slug = "cafe") {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[`/s/${slug}`]}>
        <Routes>
          <Route path="/s/:slug" element={<CustomerHome />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  api.get.mockReset();
  api.post.mockReset();
});

const SHOP_RESPONSE = {
  data: {
    shop: { name: "Bob's Cafe", slug: "cafe", currency: "INR", branding: {} },
    games: [{ id: "g1", type_slug: "spin_wheel", name: "Spin the Wheel" }],
  },
};

describe("CustomerHome", () => {
  it("loads the shop, registers, then shows the game menu", async () => {
    api.get.mockResolvedValue(SHOP_RESPONSE);
    api.post.mockResolvedValue({ data: {} });

    renderCustomer();

    expect(await screen.findByText("Bob's Cafe")).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText(/your name/i), "Ada");
    await userEvent.type(screen.getByLabelText(/phone/i), "5550001234");
    await userEvent.click(screen.getByRole("button", { name: /start playing/i }));

    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith("/public/s/cafe/register", {
        name: "Ada",
        phone: "5550001234",
      }),
    );

    expect(await screen.findByText("Spin the Wheel")).toBeInTheDocument();
  });

  it("shows a not-found message when the shop request fails", async () => {
    api.get.mockRejectedValue(new Error("404"));
    renderCustomer("missing");
    expect(await screen.findByText(/shop not found/i)).toBeInTheDocument();
  });
});
