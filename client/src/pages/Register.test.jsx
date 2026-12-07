
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

import Register from './Register.jsx';
import { useAuth } from '../context/AuthContext.jsx';

vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: vi.fn()
}));

function renderRegister(register = vi.fn()) {
  useAuth.mockReturnValue({ register });

  render(
    <MemoryRouter initialEntries={['/register']}>
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<h1>Dashboard destination</h1>} />
        <Route path="/login" element={<h1>Login destination</h1>} />
      </Routes>
    </MemoryRouter>
  );

  return register;
}

describe('Register component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('displays the registration page and form fields', () => {
    renderRegister();

    expect(screen.getByRole('heading', {
      name: 'Create your account'
    })).toBeInTheDocument();

    expect(screen.getByLabelText('Full name')).toBeInTheDocument();
    expect(screen.getByLabelText('Campus email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();

    expect(screen.getByRole('button', {
      name: 'Create account'
    })).toBeInTheDocument();
  });

  it('requires all registration fields and validates minimum lengths', () => {
    renderRegister();

    expect(screen.getByLabelText('Full name')).toBeRequired();
    expect(screen.getByLabelText('Campus email')).toBeRequired();
    expect(screen.getByLabelText('Password')).toBeRequired();

    expect(screen.getByLabelText('Full name')).toHaveAttribute(
      'minlength',
      '2'
    );

    expect(screen.getByLabelText('Password')).toHaveAttribute(
      'minlength',
      '8'
    );
  });

  it('allows the user to enter registration details', async () => {
    const user = userEvent.setup();

    renderRegister();

    await user.type(
      screen.getByLabelText('Full name'),
      'John Smith'
    );

    await user.type(
      screen.getByLabelText('Campus email'),
      'john@college.ca'
    );

    await user.type(
      screen.getByLabelText('Password'),
      'Password123'
    );

    expect(screen.getByLabelText('Full name'))
      .toHaveValue('John Smith');

    expect(screen.getByLabelText('Campus email'))
      .toHaveValue('john@college.ca');

    expect(screen.getByLabelText('Password'))
      .toHaveValue('Password123');
  });

  it('registers successfully and navigates to the dashboard', async () => {
    const user = userEvent.setup();
    const register = vi.fn().mockResolvedValue({});

    renderRegister(register);

    await user.type(
      screen.getByLabelText('Full name'),
      'John Smith'
    );

    await user.type(
      screen.getByLabelText('Campus email'),
      'john@college.ca'
    );

    await user.type(
      screen.getByLabelText('Password'),
      'Password123'
    );

    await user.click(
      screen.getByRole('button', { name: 'Create account' })
    );

    expect(register).toHaveBeenCalledWith(
      'John Smith',
      'john@college.ca',
      'Password123'
    );

    expect(await screen.findByRole('heading', {
      name: 'Dashboard destination'
    })).toBeInTheDocument();
  });

  it('displays an error when registration fails', async () => {
    const user = userEvent.setup();

    const register = vi.fn().mockRejectedValue(
      new Error('Email is already registered.')
    );

    renderRegister(register);

    await user.type(
      screen.getByLabelText('Full name'),
      'John Smith'
    );

    await user.type(
      screen.getByLabelText('Campus email'),
      'john@college.ca'
    );

    await user.type(
      screen.getByLabelText('Password'),
      'Password123'
    );

    await user.click(
      screen.getByRole('button', { name: 'Create account' })
    );

    expect(await screen.findByText(
      'Email is already registered.'
    )).toBeInTheDocument();
  });

  it('displays the loading state while registration is processing', async () => {
    const user = userEvent.setup();

    let resolveRegister;

    const register = vi.fn(() => new Promise(resolve => {
      resolveRegister = resolve;
    }));

    renderRegister(register);

    await user.type(
      screen.getByLabelText('Full name'),
      'John Smith'
    );

    await user.type(
      screen.getByLabelText('Campus email'),
      'john@college.ca'
    );

    await user.type(
      screen.getByLabelText('Password'),
      'Password123'
    );

    await user.click(
      screen.getByRole('button', { name: 'Create account' })
    );

    expect(screen.getByRole('button', {
      name: 'Creating account…'
    })).toBeDisabled();

    resolveRegister({});

    expect(await screen.findByRole('heading', {
      name: 'Dashboard destination'
    })).toBeInTheDocument();
  });
});
