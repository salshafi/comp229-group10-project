
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

import ProtectedRoute from './ProtectedRoute.jsx';
import { useAuth } from '../context/AuthContext.jsx';

vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: vi.fn()
}));

function renderProtectedRoute(authState, initialPath = '/dashboard') {
  useAuth.mockReturnValue(authState);

  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/login" element={<h1>Login Page</h1>} />

        <Route element={<ProtectedRoute />}>
          <Route
            path="/dashboard"
            element={<h1>Protected Dashboard</h1>}
          />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

describe('ProtectedRoute component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('displays a loading message while authentication is loading', () => {
    renderProtectedRoute({
      user: null,
      loading: true
    });

    expect(
      screen.getByText('Loading FindIt…')
    ).toBeInTheDocument();
  });

  it('redirects unauthenticated users to the login page', () => {
    renderProtectedRoute({
      user: null,
      loading: false
    });

    expect(
      screen.getByRole('heading', { name: 'Login Page' })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('heading', {
        name: 'Protected Dashboard'
      })
    ).not.toBeInTheDocument();
  });

  it('allows authenticated users to access protected pages', () => {
    renderProtectedRoute({
      user: {
        id: 'user123',
        name: 'John Smith',
        email: 'john@college.ca',
        role: 'user'
      },
      loading: false
    });

    expect(
      screen.getByRole('heading', {
        name: 'Protected Dashboard'
      })
    ).toBeInTheDocument();
  });

  it('does not redirect authenticated users to login', () => {
    renderProtectedRoute({
      user: {
        id: 'admin123',
        name: 'Admin User',
        email: 'admin@college.ca',
        role: 'admin'
      },
      loading: false
    });

    expect(
      screen.queryByRole('heading', {
        name: 'Login Page'
      })
    ).not.toBeInTheDocument();
  });
});
