
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach
} from 'vitest';

import {
  render,
  screen,
  waitFor
} from '@testing-library/react';

import userEvent from '@testing-library/user-event';
import { useState } from 'react';

import { AuthProvider, useAuth } from './AuthContext.jsx';
import { apiRequest } from '../services/api.js';

// Mock the API service
vi.mock('../services/api.js', () => ({
  apiRequest: vi.fn()
}));

// Component used to test the authentication context
function AuthTestComponent() {
  const {
    user,
    loading,
    login,
    register,
    logout,
    updateUser
  } = useAuth();

  const [actionError, setActionError] = useState('');

  async function handleLogin() {
    setActionError('');

    try {
      await login('test@college.ca', 'password123');
    } catch (error) {
      setActionError(error.message);
    }
  }

  return (
    <div>
      <p data-testid="loading">{String(loading)}</p>

      <p data-testid="user">
        {user ? JSON.stringify(user) : 'No user'}
      </p>

      <p data-testid="action-error">{actionError}</p>

      <button onClick={handleLogin}>
        Login
      </button>

      <button
        onClick={() =>
          register(
            'John Smith',
            'john@college.ca',
            'password123'
          )
        }
      >
        Register
      </button>

      <button onClick={logout}>
        Logout
      </button>

      <button
        onClick={() =>
          updateUser({
            id: 'user123',
            name: 'Updated Name',
            email: 'updated@college.ca'
          })
        }
      >
        Update User
      </button>
    </div>
  );
}

// Render the component inside AuthProvider
function renderAuthContext() {
  return render(
    <AuthProvider>
      <AuthTestComponent />
    </AuthProvider>
  );
}

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
  });

  // Test 1: Initial state without a token
  it('initializes without a user when no token exists', async () => {
    renderAuthContext();

    expect(screen.getByTestId('user')).toHaveTextContent('No user');

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false');
    });

    expect(apiRequest).not.toHaveBeenCalled();
  });

  // Test 2: Load authenticated user using an existing token
  it('loads the authenticated user when a token exists', async () => {
    const existingUser = {
      id: 'user123',
      name: 'John Smith',
      email: 'john@college.ca'
    };

    localStorage.setItem('findit_token', 'existing-token');

    apiRequest.mockResolvedValueOnce({
      user: existingUser
    });

    renderAuthContext();

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('John Smith');

      expect(screen.getByTestId('loading')).toHaveTextContent('false');
    });

    expect(apiRequest).toHaveBeenCalledWith('/auth/me');
  });

  // Test 3: Remove an invalid token
  it('removes an invalid token when authentication fails', async () => {
    localStorage.setItem('findit_token', 'invalid-token');

    apiRequest.mockRejectedValueOnce(
      new Error('Unauthorized')
    );

    renderAuthContext();

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false');
    });

    expect(localStorage.getItem('findit_token')).toBeNull();

    expect(screen.getByTestId('user')).toHaveTextContent('No user');
  });

  // Test 4: Successful login
  it('logs in successfully and saves the token and user', async () => {
    const user = {
      id: 'user123',
      name: 'John Smith',
      email: 'john@college.ca'
    };

    apiRequest.mockResolvedValueOnce({
      token: 'new-login-token',
      user
    });

    const userActions = userEvent.setup();

    renderAuthContext();

    await userActions.click(
      screen.getByRole('button', { name: 'Login' })
    );

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('John Smith');
    });

    expect(localStorage.getItem('findit_token')).toBe('new-login-token');

    expect(apiRequest).toHaveBeenCalledWith('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@college.ca',
        password: 'password123'
      })
    });
  });

  // Test 5: Successful registration
  it('registers successfully and saves the token and user', async () => {
    const user = {
      id: 'user456',
      name: 'John Smith',
      email: 'john@college.ca'
    };

    apiRequest.mockResolvedValueOnce({
      token: 'new-register-token',
      user
    });

    const userActions = userEvent.setup();

    renderAuthContext();

    await userActions.click(
      screen.getByRole('button', { name: 'Register' })
    );

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('John Smith');
    });

    expect(localStorage.getItem('findit_token')).toBe(
      'new-register-token'
    );

    expect(apiRequest).toHaveBeenCalledWith('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'John Smith',
        email: 'john@college.ca',
        password: 'password123'
      })
    });
  });

  // Test 6: Logout
  it('logs out and removes the saved token', async () => {
    localStorage.setItem('findit_token', 'existing-token');

    apiRequest.mockResolvedValueOnce({
      user: {
        id: 'user123',
        name: 'John Smith'
      }
    });

    const userActions = userEvent.setup();

    renderAuthContext();

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('John Smith');
    });

    await userActions.click(
      screen.getByRole('button', { name: 'Logout' })
    );

    expect(screen.getByTestId('user')).toHaveTextContent('No user');

    expect(localStorage.getItem('findit_token')).toBeNull();
  });

  // Test 7: Update user information
  it('updates the current user information', async () => {
    const userActions = userEvent.setup();

    renderAuthContext();

    await userActions.click(
      screen.getByRole('button', { name: 'Update User' })
    );

    expect(screen.getByTestId('user')).toHaveTextContent('Updated Name');

    expect(screen.getByTestId('user')).toHaveTextContent(
      'updated@college.ca'
    );
  });

  // Test 8: Failed login
  it('does not save a token or user when login fails', async () => {
    apiRequest.mockRejectedValueOnce(
      new Error('Invalid credentials')
    );

    const userActions = userEvent.setup();

    renderAuthContext();

    await userActions.click(
      screen.getByRole('button', { name: 'Login' })
    );

    expect(
      await screen.findByTestId('action-error')
    ).toHaveTextContent('Invalid credentials');

    expect(localStorage.getItem('findit_token')).toBeNull();

    expect(screen.getByTestId('user')).toHaveTextContent('No user');
  });
});
