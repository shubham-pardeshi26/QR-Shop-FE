// Vitest setup: registers jest-dom matchers (toBeInTheDocument, etc.) and
// ensures the DOM is cleaned up between tests.
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => {
  cleanup();
});
