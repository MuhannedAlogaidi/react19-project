import { sessionStore } from '@/lib/session';
import { DEMO_PASSWORD, DEMO_USER } from '@/mocks/data';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { renderApp } from '../../tests/renderApp';
import { server } from '../../tests/server';

async function signIn() {
  const user = userEvent.setup();
  await user.type(await screen.findByLabelText('Email'), DEMO_USER.email);
  await user.type(screen.getByLabelText('Password'), DEMO_PASSWORD);
  await user.click(screen.getByRole('button', { name: 'Sign in' }));
  return user;
}

describe('app routing and auth', () => {
  it('sends a signed-out visitor from a protected page to login, then back', async () => {
    const { router } = renderApp('/dashboard?tab=1');
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(router.state.location.search).toBe('?redirectTo=%2Fdashboard%3Ftab%3D1');

    await signIn();
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/dashboard');
    expect(router.state.location.search).toBe('?tab=1');
  });

  it('never redirects to another site after login', async () => {
    const { router } = renderApp('/login?redirectTo=//evil.example');
    await signIn();
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/dashboard');
  });

  it('shows the server error for a wrong password', async () => {
    renderApp('/login');
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText('Email'), DEMO_USER.email);
    await user.type(screen.getByLabelText('Password'), 'wrong-password');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Email or password is incorrect.')).toBeInTheDocument();
  });

  it('keeps a valid session after a reload', async () => {
    sessionStore.write({ token: 'mock-token-reload', user: DEMO_USER });
    renderApp('/dashboard');
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
    expect(screen.getByText(DEMO_USER.name, { selector: '.app__user' })).toBeInTheDocument();
  });

  it('clears a stored token the server no longer accepts', async () => {
    sessionStore.write({ token: 'expired-token', user: DEMO_USER });
    renderApp('/dashboard');
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(sessionStore.read()).toBeNull();
    expect(screen.queryByText(DEMO_USER.name)).not.toBeInTheDocument();
  });

  it('keeps the session when the server cannot be reached on load', async () => {
    sessionStore.write({ token: 'mock-token-offline', user: DEMO_USER });
    server.use(http.get('*/api/auth/me', () => HttpResponse.error()));
    renderApp('/dashboard');
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
  });

  it('signs out from the header, even when the server call fails', async () => {
    sessionStore.write({ token: 'mock-token-out', user: DEMO_USER });
    server.use(http.post('*/api/auth/logout', () => HttpResponse.error()));
    const { router } = renderApp('/dashboard');
    const header = await screen.findByRole('banner');
    await userEvent.setup().click(within(header).getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/login');
    expect(sessionStore.read()).toBeNull();
  });

  it('sends a signed-in user away from the login page', async () => {
    sessionStore.write({ token: 'mock-token-in', user: DEMO_USER });
    renderApp('/login');
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
  });

  it('shows the home page with the right call to action', async () => {
    renderApp('/');
    expect(await screen.findByRole('heading', { name: 'Welcome' })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Sign in' }).length).toBeGreaterThan(0);
  });

  it('shows a not found page for unknown addresses', async () => {
    renderApp('/nope');
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });

  it('keeps the session when /me sends a malformed response', async () => {
    sessionStore.write({ token: 'mock-token-bad', user: DEMO_USER });
    server.use(http.get('*/api/auth/me', () => HttpResponse.json({ user: { id: 1 } })));
    renderApp('/');
    expect(await screen.findByRole('heading', { name: 'Welcome' })).toBeInTheDocument();
  });
});
