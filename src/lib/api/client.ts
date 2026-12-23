import { getAuthToken } from "./auth-token";

type ApiRequestOptions = RequestInit & {
  requiresAuth?: boolean;
};

export async function apiRequest<T>(
  url: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const {
    requiresAuth = true,
    headers: customHeaders,
    ...requestOptions
  } = options;

  const headers = new Headers(customHeaders);

  headers.set("Accept", "application/json");

  if (requestOptions.body && !(requestOptions.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (requiresAuth) {
    const token = await getAuthToken();

    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(url, {
    ...requestOptions,
    headers,
    cache: "no-store",
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      result?.message || `API request failed (${response.status})`,
    );
  }

  if (result?.success === false) {
    throw new Error(result.message || "Something went wrong.");
  }

  return result as T;
}
