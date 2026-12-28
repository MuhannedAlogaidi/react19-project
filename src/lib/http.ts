import type { z } from 'zod';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'ApiError';
    this.status = status;
  }
}

type Fetch = (input: Request) => Promise<Response>;

export interface HttpClientOptions {
  origin: string;
  fetch: Fetch;
  getToken: () => string | null;
  onUnauthorized: () => void;
}

interface RequestOptions<T> {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  schema: z.ZodType<T>;
  signal?: AbortSignal;
}

async function readMessage(response: Response): Promise<string | null> {
  try {
    const data: unknown = await response.json();
    if (data && typeof data === 'object' && 'message' in data && typeof data.message === 'string') {
      return data.message;
    }
  } catch {
    // body was not JSON
  }
  return null;
}

export function createHttpClient(options: HttpClientOptions) {
  async function request<T>(
    path: string,
    { method = 'GET', body, schema, signal }: RequestOptions<T>,
  ) {
    const headers = new Headers({ Accept: 'application/json' });
    const token = options.getToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);
    if (body !== undefined) headers.set('Content-Type', 'application/json');

    const init: RequestInit = { method, headers };
    if (body !== undefined) init.body = JSON.stringify(body);
    if (signal) init.signal = signal;

    const url = new URL(path, options.origin || window.location.origin);

    let response: Response;
    try {
      response = await options.fetch(new Request(url, init));
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') throw error;
      throw new ApiError(0, 'Cannot reach the server. Check your connection.', { cause: error });
    }

    if (!response.ok) {
      if (response.status === 401 && token) options.onUnauthorized();
      const message = (await readMessage(response)) ?? `Request failed (${response.status})`;
      throw new ApiError(response.status, message);
    }

    let data: unknown;
    try {
      data = await response.json();
    } catch (error) {
      throw new ApiError(response.status, 'The server sent an unreadable response.', {
        cause: error,
      });
    }

    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      throw new ApiError(response.status, 'The server sent an unexpected response.', {
        cause: parsed.error,
      });
    }
    return parsed.data;
  }

  return { request };
}

export type HttpClient = ReturnType<typeof createHttpClient>;
