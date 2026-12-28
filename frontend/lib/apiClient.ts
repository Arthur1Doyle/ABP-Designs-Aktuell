export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type ApiRequestOptions = Omit<RequestInit, 'headers'> & {
  authenticate?: boolean;
  headers?: HeadersInit;
  token?: string | null;
};

let getAccessToken: () => string | null = () => null;
let handleUnauthorized: (() => Promise<void>) | undefined;

export function configureApiAuth(
  tokenProvider: () => string | null,
  unauthorizedHandler: () => Promise<void>
) {
  getAccessToken = tokenProvider;
  handleUnauthorized = unauthorizedHandler;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const baseUrl = process.env.EXPO_PUBLIC_BACKEND_URL?.trim();
  if (!baseUrl) {
    throw new Error('EXPO_PUBLIC_BACKEND_URL must be configured.');
  }

  const { authenticate = true, headers, token, ...requestOptions } = options;
  const requestHeaders = new Headers(headers);
  const accessToken = token ?? (authenticate ? getAccessToken() : null);

  if (accessToken) {
    requestHeaders.set('Authorization', `Bearer ${accessToken}`);
  }

  const response = await fetch(
    `${baseUrl.replace(/\/+$/, '')}${path}`,
    {
      ...requestOptions,
      headers: requestHeaders,
    }
  );

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (typeof body.detail === 'string') {
        message = body.detail;
      }
    } catch {
      // Non-JSON error responses keep the status-based message.
    }

    if (response.status === 401) {
      await handleUnauthorized?.();
    }

    throw new ApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
