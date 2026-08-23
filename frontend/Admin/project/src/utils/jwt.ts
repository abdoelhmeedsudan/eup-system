export interface JwtUserClaims {
  id: string;
  email: string;
  name?: string;
}

export function parseJwtPayload(token: string): Record<string, unknown> {
  const parts = token.split(".");
  if (parts.length !== 3) {
    throw new Error("Invalid token");
  }

  const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
  const json = decodeURIComponent(
    atob(base64)
      .split("")
      .map((c) => `%${(`00${c.charCodeAt(0).toString(16)}`).slice(-2)}`)
      .join("")
  );

  return JSON.parse(json);
}

export function getUserFromToken(token: string): JwtUserClaims {
  const payload = parseJwtPayload(token);

  const id = String(payload.sub ?? "");
  const email = String(
    payload.email ??
      payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"] ??
      ""
  );
  const name =
    (payload.name as string | undefined) ||
    (payload.unique_name as string | undefined) ||
    (payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"] as string | undefined);

  return { id, email, name };
}

export function buildUserFromStorage(): JwtUserClaims | null {
  const token = localStorage.getItem("token");
  const userData = localStorage.getItem("user");

  if (!token) {
    return null;
  }

  try {
    const fromJwt = getUserFromToken(token);

    if (userData) {
      const stored = JSON.parse(userData);
      return {
        id: fromJwt.id || stored.id,
        email: fromJwt.email || stored.email,
        name: fromJwt.name || stored.name,
      };
    }

    return fromJwt;
  } catch {
    if (userData) {
      return JSON.parse(userData);
    }
    return null;
  }
}
