import { describe, expect, it } from "vitest";
import { errorMessage } from "./errors";

describe("errorMessage", () => {
  it("extracts a string FastAPI detail", () => {
    expect(errorMessage({ response: { data: { detail: "Slug in use" } } })).toBe("Slug in use");
  });

  it("extracts the first validation error message", () => {
    expect(errorMessage({ response: { data: { detail: [{ msg: "field required" }] } } })).toBe(
      "field required",
    );
  });

  it("falls back to an Error's message", () => {
    expect(errorMessage(new Error("boom"))).toBe("boom");
  });

  it("has a generic fallback", () => {
    expect(errorMessage(123)).toBe("Something went wrong");
  });
});
