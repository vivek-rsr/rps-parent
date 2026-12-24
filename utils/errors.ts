// utils/errors.ts
// Small error classes so screens can tell the failure kinds apart.
// Checks use the plain flag properties (not `instanceof`) because subclassing
// Error is not reliable across every JS engine / Babel setup.

export class ApiError extends Error {
  readonly status?: number;
  readonly apiError = true;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export class NetworkError extends Error {
  readonly networkError = true;

  constructor(message = "Unable to connect. Please check your internet connection.") {
    super(message);
    this.name = "NetworkError";
  }
}

// Thrown only when the server has rejected the session itself (no/invalid/
// revoked refresh token). Network drops, 429s and 5xx are NOT this.
export class SessionExpiredError extends Error {
  readonly sessionExpired = true;

  constructor(message = "Session expired") {
    super(message);
    this.name = "SessionExpiredError";
  }
}

export function isSessionExpired(error: unknown): boolean {
  return (error as { sessionExpired?: boolean } | null)?.sessionExpired === true;
}

export function isNetworkError(error: unknown): boolean {
  return (error as { networkError?: boolean } | null)?.networkError === true;
}

// Safe text to show a parent when something fails.
export function getErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}