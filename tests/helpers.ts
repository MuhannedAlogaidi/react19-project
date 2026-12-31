import { sessionStore } from '@/lib/session';
import { DEMO_PASSWORD, DEMO_USER } from '@/mocks/data';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

/** A token the mock API accepts for the demo user. */
export const DEMO_TOKEN = `mock-token-${DEMO_USER.id}.test`;

export function signedInAsDemo() {
  sessionStore.write({ token: DEMO_TOKEN, user: { ...DEMO_USER } });
}

export async function signInWithForm() {
  const user = userEvent.setup();
  await user.type(await screen.findByLabelText('Email'), DEMO_USER.email);
  await user.type(screen.getByLabelText('Password'), DEMO_PASSWORD);
  await user.click(screen.getByRole('button', { name: 'Sign in' }));
  return user;
}
