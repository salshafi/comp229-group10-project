
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import App from './App.jsx';

// Mock authentication context
const mockUseAuth = vi.fn();

vi.mock('./context/AuthContext.jsx', () => ({
  useAuth: () => mockUseAuth()
}));

// Mock layout while preserving nested route rendering
vi.mock('./components/Layout.jsx', async () => {
  const { Outlet } = await import('react-router-dom');

  return {
    default: () => (
      <div data-testid="layout">
        <Outlet />
      </div>
    )
  };
});

// Use the real ProtectedRoute component
// Mock individual page components
vi.mock('./pages/Dashboard.jsx', () => ({
  default: () => <div>Dashboard Page</div>
}));

vi.mock('./pages/Items.jsx', () => ({
  default: () => <div>Items Page</div>
}));

vi.mock('./pages/ItemForm.jsx', () => ({
  default: () => <div>Item Form Page</div>
}));

vi.mock('./pages/ItemDetail.jsx', () => ({
  default: () => <div>Item Detail Page</div>
}));

vi.mock('./pages/Login.jsx', () => ({
  default: () => <div>Login Page</div>
}));

vi.mock('./pages/Register.jsx', () => ({
  default: () => <div>Register Page</div>
}));

vi.mock('./pages/Profile.jsx', () => ({
  default: () => <div>Profile Page</div>
}));

vi.mock('./pages/Users.jsx', () => ({
  default: () => <div>Users Page</div>
}));

function renderApp(initialRoute = '/') {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <App />
    </MemoryRouter>
  );
}

describe('App routing', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseAuth.mockReturnValue({
      user: null,
      loading: false
    });
  });

  it('displays the login page when visiting /login while logged out', () => {
    renderApp('/login');

    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('displays the registration page when visiting /register while logged out', () => {
    renderApp('/register');

    expect(screen.getByText('Register Page')).toBeInTheDocument();
  });

  it('redirects an unauthenticated user from the dashboard to login', () => {
    renderApp('/');

    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('redirects an unauthenticated user from items to login', () => {
    renderApp('/items');

    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('redirects an unauthenticated user from profile to login', () => {
    renderApp('/profile');

    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('shows the loading screen while authentication is being checked', () => {
    mockUseAuth.mockReturnValue({
      user: null,
      loading: true
    });

    renderApp('/');

    expect(screen.getByText(/Loading FindIt/i)).toBeInTheDocument();
  });

  it('displays the dashboard to an authenticated user', () => {
    mockUseAuth.mockReturnValue({
      user: { id: 'user1', role: 'user' },
      loading: false
    });

    renderApp('/');

    expect(screen.getByText('Dashboard Page')).toBeInTheDocument();
  });

  it('displays the items page to an authenticated user', () => {
    mockUseAuth.mockReturnValue({
      user: { id: 'user1', role: 'user' },
      loading: false
    });

    renderApp('/items');

    expect(screen.getByText('Items Page')).toBeInTheDocument();
  });

  it('displays the new item form to an authenticated user', () => {
    mockUseAuth.mockReturnValue({
      user: { id: 'user1', role: 'user' },
      loading: false
    });

    renderApp('/items/new');

    expect(screen.getByText('Item Form Page')).toBeInTheDocument();
  });

  it('displays item details to an authenticated user', () => {
    mockUseAuth.mockReturnValue({
      user: { id: 'user1', role: 'user' },
      loading: false
    });

    renderApp('/items/123');

    expect(screen.getByText('Item Detail Page')).toBeInTheDocument();
  });

  it('displays the edit form to an authenticated user', () => {
    mockUseAuth.mockReturnValue({
      user: { id: 'user1', role: 'user' },
      loading: false
    });

    renderApp('/items/123/edit');

    expect(screen.getByText('Item Form Page')).toBeInTheDocument();
  });

  it('displays the profile page to an authenticated user', () => {
    mockUseAuth.mockReturnValue({
      user: { id: 'user1', role: 'user' },
      loading: false
    });

    renderApp('/profile');

    expect(screen.getByText('Profile Page')).toBeInTheDocument();
  });

  it('allows an administrator to access the users page', () => {
    mockUseAuth.mockReturnValue({
      user: { id: 'admin1', role: 'admin' },
      loading: false
    });

    renderApp('/users');

    expect(screen.getByText('Users Page')).toBeInTheDocument();
  });

  it('redirects a regular user away from the users page', () => {
    mockUseAuth.mockReturnValue({
      user: { id: 'user1', role: 'user' },
      loading: false
    });

    renderApp('/users');

    expect(screen.getByText('Dashboard Page')).toBeInTheDocument();
    expect(screen.queryByText('Users Page')).not.toBeInTheDocument();
  });

  it('redirects an authenticated user away from the login page', () => {
    mockUseAuth.mockReturnValue({
      user: { id: 'user1', role: 'user' },
      loading: false
    });

    renderApp('/login');

    expect(screen.getByText('Dashboard Page')).toBeInTheDocument();
  });

  it('redirects an authenticated user away from the registration page', () => {
    mockUseAuth.mockReturnValue({
      user: { id: 'user1', role: 'user' },
      loading: false
    });

    renderApp('/register');

    expect(screen.getByText('Dashboard Page')).toBeInTheDocument();
  });

  it('redirects unknown routes to the login page when logged out', () => {
    renderApp('/unknown-page');

    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('redirects unknown routes to the dashboard when authenticated', () => {
    mockUseAuth.mockReturnValue({
      user: { id: 'user1', role: 'user' },
      loading: false
    });

    renderApp('/unknown-page');

    expect(screen.getByText('Dashboard Page')).toBeInTheDocument();
  });
});
