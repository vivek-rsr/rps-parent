export interface SessionTokens {
  accessToken: string;
  refreshToken: string | null;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : null;
}

function firstString(source: Record<string, unknown>, keys: string[]): string | null {
  for (const key of keys) {
    const value = source[key];
    if (typeof value === "string" && value.trim()) return value;
  }
  return null;
}

// Different en  dpoints name their tokens differently (access_token,
// accessToken, token) and some nest them one level down. Returns null when no
// access token can be found, so nothing undefined is ever saved.
export function extractTokens(data: unknown): SessionTokens | null {
  const root = asRecord(data);
  if (!root) return null;

  for (const candidate of [root, asRecord(root.tokens), asRecord(root.data)]) {
    if (!candidate) continue;

    const accessToken = firstString(candidate, ["access_token", "accessToken", "token"]);
    if (accessToken) {
      return {
        accessToken,
        refreshToken: firstString(candidate, ["refresh_token", "refreshToken"]),
      };
    }
  }
  return null;
}       

    