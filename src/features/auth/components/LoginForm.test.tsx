import { ApiError } from '@/lib/http';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { LoginForm, type LoginFormHandle } from './LoginForm';

function setup(onSubmit = vi.fn().mockResolvedValue(undefined)) {
  const onSuccess = vi.fn();
  const ref = createRef<LoginFormHandle>();
  render(<LoginForm ref={ref} onSubmit={onSubmit} onSuccess={onSuccess} />);
  return { onSubmit, onSuccess, ref, user: userEvent.setup() };
}

describe('LoginForm', () => {
  it('shows field errors and focuses the first invalid field', async () => {
    const { user, onSubmit } = setup();
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Enter your email.')).toBeInTheDocument();
    expect(screen.getByText('Enter your password.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveFocus();
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('keeps typed values when only the password is invalid', async () => {
    const { user } = setup();
    await user.type(screen.getByLabelText('Email'), 'a@b.co');
    await user.type(screen.getByLabelText('Password'), 'short');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Use at least 8 characters.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveValue('a@b.co');
    expect(screen.getByLabelText('Password')).toHaveFocus();
  });

  it('submits valid values and calls onSuccess', async () => {
    const { user, onSubmit, onSuccess } = setup();
    await user.type(screen.getByLabelText('Email'), ' a@b.co ');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    await vi.waitFor(() => expect(onSuccess).toHaveBeenCalledOnce());
    expect(onSubmit).toHaveBeenCalledWith({ email: 'a@b.co', password: 'password123' });
  });

  it('shows the server message, keeps the email and clears the password', async () => {
    const { user } = setup(
      vi.fn().mockRejectedValue(new ApiError(401, 'Email or password is incorrect.')),
    );
    await user.type(screen.getByLabelText('Email'), 'a@b.co');
    await user.type(screen.getByLabelText('Password'), 'wrongpass1');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Email or password is incorrect.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveValue('a@b.co');
    expect(screen.getByLabelText('Password')).toHaveValue('');
    expect(screen.getByLabelText('Password')).toHaveFocus();
  });

  it('shows a general message for unexpected errors', async () => {
    const { user } = setup(vi.fn().mockRejectedValue(new Error('boom')));
    await user.type(screen.getByLabelText('Email'), 'a@b.co');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Something went wrong. Please try again.')).toBeInTheDocument();
  });

  it('exposes focus and reset through its ref', async () => {
    const { user, ref } = setup();
    ref.current?.focus();
    expect(screen.getByLabelText('Email')).toHaveFocus();
    await user.type(screen.getByLabelText('Email'), 'typed@b.co');
    await user.click(screen.getByLabelText('Password'));
    ref.current?.reset();
    expect(screen.getByLabelText('Email')).toHaveValue('');
    expect(screen.getByLabelText('Email')).toHaveFocus();
  });
});
