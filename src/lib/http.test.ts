import { http, HttpResponse } from 'msw';
import { z } from 'zod';
import { server } from '../../tests/server';
import { ApiError, createHttpClient } from './http';

const Schema = z.object({ value: z.number() });

function client(token: string | null = null, onUnauthorized = vi.fn()) {
  return {
    onUnauthorized,
    http: createHttpClient({
      origin: 'https://api.test',
      fetch: (request) => fetch(request),
      getToken: () => token,
      onUnauthorized,
    }),
  };
}

describe('http client', () => {
  it('sends the token and JSON body, and returns validated data', async () => {
    let seen: { auth: string | null; body: unknown } | null = null;
    server.use(
      http.post('https://api.test/thing', async ({ request }) => {
        seen = { auth: request.headers.get('Authorization'), body: await request.json() };
        return HttpResponse.json({ value: 1 });
      }),
    );
    const { http: api } = client('abc');
    await expect(
      api.request('/thing', { method: 'POST', body: { a: 1 }, schema: Schema }),
    ).resolves.toEqual({
      value: 1,
    });
    expect(seen).toEqual({ auth: 'Bearer abc', body: { a: 1 } });
  });

  it('rejects a response that does not match the schema', async () => {
    server.use(http.get('https://api.test/thing', () => HttpResponse.json({ value: 'nope' })));
    await expect(client().http.request('/thing', { schema: Schema })).rejects.toThrow(
      'The server sent an unexpected response.',
    );
  });

  it('rejects a body that is not JSON', async () => {
    server.use(http.get('https://api.test/thing', () => new HttpResponse('oops', { status: 200 })));
    await expect(client().http.request('/thing', { schema: Schema })).rejects.toThrow('unreadable');
  });

  it('uses the server message for errors, or a fallback', async () => {
    server.use(
      http.get('https://api.test/a', () => HttpResponse.json({ message: 'Nope' }, { status: 400 })),
      http.get('https://api.test/b', () => new HttpResponse(null, { status: 500 })),
    );
    const { http: api } = client();
    await expect(api.request('/a', { schema: Schema })).rejects.toMatchObject({
      status: 400,
      message: 'Nope',
    });
    await expect(api.request('/b', { schema: Schema })).rejects.toMatchObject({
      status: 500,
      message: 'Request failed (500)',
    });
  });

  it('calls onUnauthorized on a 401 only when a token was sent', async () => {
    server.use(http.get('https://api.test/me', () => new HttpResponse(null, { status: 401 })));
    const withToken = client('abc');
    await expect(withToken.http.request('/me', { schema: Schema })).rejects.toBeInstanceOf(
      ApiError,
    );
    expect(withToken.onUnauthorized).toHaveBeenCalledOnce();

    const anonymous = client(null);
    await expect(anonymous.http.request('/me', { schema: Schema })).rejects.toBeInstanceOf(
      ApiError,
    );
    expect(anonymous.onUnauthorized).not.toHaveBeenCalled();
  });

  it('turns network failures into a readable error', async () => {
    server.use(http.get('https://api.test/thing', () => HttpResponse.error()));
    await expect(client().http.request('/thing', { schema: Schema })).rejects.toMatchObject({
      status: 0,
      message: 'Cannot reach the server. Check your connection.',
    });
  });
});
