// Extract a human-readable message from an axios/API error.
export function errorMessage(e: unknown): string {
  const detail = (e as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    // FastAPI validation errors: [{loc, msg, ...}]
    const first = detail[0] as { msg?: string };
    if (first?.msg) return first.msg;
  }
  if (e instanceof Error) return e.message;
  return "Something went wrong";
}
