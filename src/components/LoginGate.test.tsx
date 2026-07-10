import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";

import { LoginGate } from "./LoginGate";

// Mutable auth state the mocked useAuth reads (hoisted so the vi.mock factory
// can reference it).
const auth = vi.hoisted(() => ({
  session: null as unknown,
  profile: null as null | { role: string; id: string; name: string; email: string | null; shop_id: string | null; status: string },
  loading: false,
  signIn: async () => ({}),
  signOut: async () => {},
}));

vi.mock("../lib/auth", () => ({ useAuth: () => auth }));

beforeEach(() => {
  auth.session = null;
  auth.profile = null;
  auth.loading = false;
});

const profile = (role: string, shop_id: string | null = "shop-1") => ({
  role,
  id: "u1",
  name: "User",
  email: "u@x.com",
  shop_id,
  status: "active",
});

describe("LoginGate", () => {
  it("shows the login form when unauthenticated", () => {
    render(
      <LoginGate role="shop_admin" title="Shop Admin">
        <div>secret content</div>
      </LoginGate>,
    );
    expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument();
    expect(screen.queryByText("secret content")).not.toBeInTheDocument();
  });

  it("blocks a wrong role", () => {
    auth.session = {};
    auth.profile = profile("staff");
    render(
      <LoginGate role="shop_admin" title="Shop Admin">
        <div>secret content</div>
      </LoginGate>,
    );
    expect(screen.getByText(/requires/i)).toBeInTheDocument();
    expect(screen.queryByText("secret content")).not.toBeInTheDocument();
  });

  it("renders children when the role is allowed (array of roles)", () => {
    auth.session = {};
    auth.profile = profile("staff");
    render(
      <LoginGate role={["staff", "shop_admin"]} title="Staff">
        <div>secret content</div>
      </LoginGate>,
    );
    expect(screen.getByText("secret content")).toBeInTheDocument();
  });
});
