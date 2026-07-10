// Customer session token (password-less, minted by the backend on register).
// Stored so it can be sent as a Bearer header on /public/play requests — this
// works cross-site, unlike the fallback cookie.
const KEY = "qg_customer_token";

export function getCustomerToken(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function setCustomerToken(token: string): void {
  try {
    localStorage.setItem(KEY, token);
  } catch {
    /* storage unavailable — the cookie fallback still applies same-origin */
  }
}

export function clearCustomerToken(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
