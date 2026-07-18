// The refreshToken cookie is httpOnly and scoped to the backend's origin, so the
// Next.js middleware (running on the frontend origin) can never read it directly.
// We mirror session presence into a lightweight, non-httpOnly cookie on our own
// origin purely so middleware.ts has something to check for route protection.
const MARKER = "hs_session";

export function setSessionMarker() {
  if (typeof document === "undefined") return;
  document.cookie = `${MARKER}=1; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax`;
}

export function clearSessionMarker() {
  if (typeof document === "undefined") return;
  document.cookie = `${MARKER}=; path=/; max-age=0; samesite=lax`;
}
