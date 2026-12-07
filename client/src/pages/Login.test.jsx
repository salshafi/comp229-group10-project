
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

import Login from './Login.jsx';
import { useAuth } from '../context/AuthContext.jsx';

// Mock the authentication context
vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: vi.fn()
}));

function renderLogin(login = vi.fn()) {
  useAuth.mockReturnValue({ login });

  render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={<h1>Dashboard destination</h1>}
        />
        <Route
          path="/register"
          element={<h1>Registration destination</h1>}
        />
      </Routes>
    </MemoryRouter>
  );

  return login;
}

describe('Login component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('displays the login page and form fields', () => {
    renderLogin();

    expect(
      screen.getByRole('heading', { name: 'Sign in to FindIt' })
    ).toBeInTheDocument();

    expect(screen.getByLabelText('Email address')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: 'Sign in' })
    ).toBeInTheDocument();
  });

  it('requires an email address and password', () => {
    renderLogin();

    expect(screen.getByLabelText('Email address')).toBeRequired();
    expect(screen.getByLabelText('Password')).toBeRequired();
  });

  it('allows the user to enter email and password', async () => {
    const user = userEvent.setup();

    renderLogin();

    await user.type(
      screen.getByLabelText('Email address'),
      'student@college.ca'
    );

    await user.type(
      screen.getByLabelText('Password'),
      'Password123'
    );

    expect(screen.getByLabelText('Email address'))
      .toHaveValue('student@college.ca');

    expect(screen.getByLabelText('Password'))
      .toHaveValue('Password123');
  });

  it('logs in successfully and navigates to the dashboard', async () => {
    const user = userEvent.setup();
    const login = vi.fn().mockResolvedValue({});

    renderLogin(login);

    await user.type(
      screen.getByLabelText('Email address'),
      'student@college.ca'
    );

    await user.type(
      screen.getByLabelText('Password'),
      'Password123'
    );

    await user.click(
      screen.getByRole('button', { name: 'Sign in' })
    );

    expect(login).toHaveBeenCalledWith(
      'student@college.ca',
      'Password123'
    );

    expect(
      await screen.findByRole('heading', {
        name: 'Dashboard destination'
      })
    ).toBeInTheDocument();
  });

  it('displays an error when login fails', async () => {
    const user = userEvent.setup();
    const login = vi.fn().mockRejectedValue(
      new Error('Invalid email or password.')
    );

    renderLogin(login);

    await user.type(
      screen.getByLabelText('Email address'),
      'student@college.ca'
    );

    await user.type(
      screen.getByLabelText('Password'),
      'WrongPassword'
    );

    await user.click(
      screen.getByRole('button', { name: 'Sign in' })
    );

    expect(
      await screen.findByText('Invalid email or password.')
    ).toBeInTheDocument();
  });

  it('displays the loading state while login is processing', async () => {
    const user = userEvent.setup();

    let resolveLogin;

    const login = vi.fn(
      () => new Promise(resolve => {
        resolveLogin = resolve;
      })
    );

    renderLogin(login);

    await user.type(
      screen.getByLabelText('Email address'),
      'student@college.ca'
    );

    await user.type(
      screen.getByLabelText('Password'),
      'Password123'
    );

    await user.click(
      screen.getByRole('button', { name: 'Sign in' })
    );

    const loadingButton = screen.getByRole('button', {
      name: 'Signing in…'
    });

    expect(loadingButton).toBeDisabled();

    resolveLogin({});

    expect(
      await screen.findByRole('heading', {
        name: 'Dashboard destination'
      })
    ).toBeInTheDocument();
  });
});
