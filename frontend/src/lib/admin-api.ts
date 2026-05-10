import "server-only";

const backendUrl = process.env.BACKEND_URL ?? "http://localhost:3001";
const adminSecret = process.env.ADMIN_SESSION_SECRET ?? "replace-with-local-secret";

export async function getAdminJson<T>(path: string): Promise<T> {
  const response = await fetch(`${backendUrl}${path}`, {
    headers: {
      "x-admin-secret": adminSecret
    },
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`Admin request failed for ${path}`);
  }

  return response.json() as Promise<T>;
}
