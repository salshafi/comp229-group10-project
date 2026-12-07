
import {
  describe,
  it,
  expect,
  vi,
  beforeEach
} from 'vitest';

import {
  render,
  screen
} from '@testing-library/react';

import userEvent from '@testing-library/user-event';

import {
  MemoryRouter,
  Routes,
  Route
} from 'react-router-dom';

import Layout from './Layout.jsx';
import { useAuth } from '../context/AuthContext.jsx';

// Mock authentication context
vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: vi.fn()
}));

// Helper to render Layout with React Router
function renderLayout({
  user = null,
  initialRoute = '/'
} = {}) {
  const logout = vi.fn();

  useAuth.mockReturnValue({
    user,
    logout
  });

  const result = render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <Routes>
        <Route element={<Layout />}>
          <Route
            path="/"
            element={<h1>Overview test page</h1>}
          />

          <Route
            path="/items"
            element={<h1>Browse items test page</h1>}
          />

          <Route
            path="/items/new"
            element={<h1>Report item test page</h1>}
          />

          <Route
            path="/profile"
            element={<h1>Profile test page</h1>}
          />

          <Route
            path="/users"
            element={<h1>Users test page</h1>}
          />

          <Route
            path="/login"
            element={<h1>Login test page</h1>}
          />
        </Route>
      </Routes>
    </MemoryRouter>
  );

  return {
    ...result,
    logout
  };
}

describe('Layout component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Test 1: Display FindIt branding
  it('displays the FindIt logo and campus branding', () => {
    renderLayout();

    expect(
      screen.getAllByAltText(/FindIt/i).length
    ).toBeGreaterThan(0);

    expect(
      screen.getByText('CAMPUS PORTAL')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Campus space')
    ).toBeInTheDocument();
  });

  // Test 2: Display main navigation
  it('displays the main navigation links', () => {
    renderLayout();

    expect(
      screen.getByRole('link', { name: /Overview/i })
    ).toHaveAttribute('href', '/');

    expect(
      screen.getByRole('link', { name: /Browse items/i })
    ).toHaveAttribute('href', '/items');

    expect(
      screen.getByRole('link', { name: /Report an item/i })
    ).toHaveAttribute('href', '/items/new');

    expect(
      screen.getByRole('link', { name: /My Profile/i })
    ).toHaveAttribute('href', '/profile');
  });

  // Test 3: Hide Users link from non-administrators
  it('does not display the Users link for regular students', () => {
    renderLayout({
      user: {
        id: 'student123',
        name: 'John Smith',
        email: 'john@college.ca',
        role: 'user'
      }
    });

    expect(
      screen.queryByRole('link', { name: /^Users$/i })
    ).not.toBeInTheDocument();
  });

  // Test 4: Display Users link for administrators
  it('displays the Users link for administrators', () => {
    renderLayout({
      user: {
        id: 'admin123',
        name: 'Admin User',
        email: 'admin@college.ca',
        role: 'admin'
      }
    });

    expect(
      screen.getByRole('link', { name: /^Users$/i })
    ).toHaveAttribute('href', '/users');
  });

  // Test 5: Display student profile information
  it('displays the logged-in student name and account type', () => {
    renderLayout({
      user: {
        id: 'student123',
        name: 'John Smith',
        email: 'john@college.ca',
        role: 'user'
      }
    });

    expect(
      screen.getByText('John Smith')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Student account')
    ).toBeInTheDocument();
  });

  // Test 6: Display administrator information
  it('displays the administrator account type', () => {
    renderLayout({
      user: {
        id: 'admin123',
        name: 'Admin User',
        email: 'admin@college.ca',
        role: 'admin'
      }
    });

    expect(
      screen.getByText('Admin User')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Administrator')
    ).toBeInTheDocument();
  });

  // Test 7: Highlight the current navigation link
  it('highlights the active navigation link', () => {
    renderLayout({
      initialRoute: '/items'
    });

    const browseLink = screen.getByRole(
      'link',
      { name: /Browse items/i }
    );

    expect(browseLink).toHaveClass('active');
  });

  // Test 8: Sign out and navigate to login
  it('logs out the user and navigates to the login page', async () => {
    const userActions = userEvent.setup();

    const { logout } = renderLayout({
      user: {
        id: 'student123',
        name: 'John Smith',
        role: 'user'
      }
    });

    await userActions.click(
      screen.getByRole('button', { name: /Sign Out/i })
    );

    expect(logout).toHaveBeenCalledTimes(1);

    expect(
      screen.getByRole('heading', { name: 'Login test page' })
    ).toBeInTheDocument();
  });

  // Test 9: Display help information
  it('displays the help desk information', () => {
    renderLayout();

    expect(
      screen.getByText('Need a hand?')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Check the help desk')
    ).toBeInTheDocument();
  });

  // Test 10: Display notifications and footer
  it('displays the notifications button and footer', () => {
    renderLayout();

    expect(
      screen.getByRole('button', { name: 'Notifications' })
    ).toBeInTheDocument();

    expect(
      screen.getByText((content, element) => {
        return (
          element?.tagName.toLowerCase() === 'footer' &&
          element.textContent.includes(
            'Helping campus belongings find their way home.'
          )
        );
      })
    ).toBeInTheDocument();
  });
});
