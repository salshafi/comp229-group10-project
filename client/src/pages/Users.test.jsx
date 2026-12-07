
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

import UsersPage from './Users.jsx';
import { apiRequest } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

// Mock API service
vi.mock('../services/api.js', () => ({
  apiRequest: vi.fn()
}));

// Mock authentication context
vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: vi.fn()
}));

const adminUser = {
  id: 'admin123',
  name: 'Admin User',
  email: 'admin@college.ca',
  role: 'admin'
};

const sampleUsers = [
  {
    id: 'admin123',
    name: 'Admin User',
    email: 'admin@college.ca',
    role: 'admin',
    createdAt: '2026-01-10T10:00:00.000Z'
  },
  {
    id: 'user456',
    name: 'John Smith',
    email: 'john@college.ca',
    role: 'user',
    createdAt: '2026-02-15T10:00:00.000Z'
  }
];

describe('Users administration page', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    useAuth.mockReturnValue({
      user: adminUser
    });

    vi.spyOn(window, 'confirm').mockReturnValue(true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // Test 1: Deny access to non-administrator users
  it('denies access to non-administrator users', () => {
    useAuth.mockReturnValue({
      user: {
        id: 'user456',
        name: 'John Smith',
        role: 'user'
      }
    });

    render(<UsersPage />);

    expect(
      screen.getByRole('heading', { name: 'Access denied' })
    ).toBeInTheDocument();

    expect(
      screen.getByText('Only administrators can manage users.')
    ).toBeInTheDocument();

    expect(apiRequest).not.toHaveBeenCalled();
  });

  // Test 2: Display administrator page
  it('displays the user management page for administrators', async () => {
    apiRequest.mockResolvedValue({ users: [] });

    render(<UsersPage />);

    expect(
      screen.getByRole('heading', { name: 'User Management' })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: 'All Users' })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: /refresh/i })
    ).toBeInTheDocument();

    // Wait for the API response and resulting state updates
    expect(
      await screen.findByRole('heading', { name: 'No users found' })
    ).toBeInTheDocument();
  });

  // Test 3: Load registered users
  it('loads registered users from the API', async () => {
    apiRequest.mockResolvedValue({ users: sampleUsers });

    render(<UsersPage />);

    expect(
      await screen.findByText('John Smith')
    ).toBeInTheDocument();

    expect(apiRequest).toHaveBeenCalledWith('/users');

    expect(screen.getByText('john@college.ca')).toBeInTheDocument();
    expect(screen.getByText('admin@college.ca')).toBeInTheDocument();
  });

  // Test 4: Display registered user count
  it('displays the correct registered user count', async () => {
    apiRequest.mockResolvedValue({ users: sampleUsers });

    render(<UsersPage />);

    await screen.findByText('John Smith');

    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('Registered users')).toBeInTheDocument();
  });

  // Test 5: Display user roles and current administrator
  it('displays user roles and identifies the current administrator', async () => {
    apiRequest.mockResolvedValue({ users: sampleUsers });

    render(<UsersPage />);

    await screen.findByText('John Smith');

    expect(
      screen.getByText('admin', { selector: 'span' })
    ).toBeInTheDocument();

    expect(
      screen.getByText('user', { selector: 'span' })
    ).toBeInTheDocument();

    expect(screen.getByText('You')).toBeInTheDocument();
    expect(screen.getByText('Current account')).toBeInTheDocument();
  });

  // Test 6: Display loading message
  it('displays a loading message while users are being retrieved', () => {
    apiRequest.mockReturnValue(new Promise(() => {}));

    render(<UsersPage />);

    expect(
      screen.getByText('Loading users...')
    ).toBeInTheDocument();
  });

  // Test 7: Display empty state
  it('displays an empty state when no users are returned', async () => {
    apiRequest.mockResolvedValue({ users: [] });

    render(<UsersPage />);

    expect(
      await screen.findByRole('heading', { name: 'No users found' })
    ).toBeInTheDocument();

    expect(
      screen.getByText('There are currently no registered users.')
    ).toBeInTheDocument();
  });

  // Test 8: Display API loading error
  it('displays an API error when loading users fails', async () => {
    apiRequest.mockRejectedValue(
      new Error('Unable to load users')
    );

    render(<UsersPage />);

    expect(
      await screen.findByText('Unable to load users')
    ).toBeInTheDocument();
  });

  // Test 9: Prevent administrator self-deletion
  it('does not allow the administrator to delete their own account', async () => {
    const user = userEvent.setup();

    apiRequest.mockResolvedValue({ users: sampleUsers });

    render(<UsersPage />);

    await screen.findByText('John Smith');

    await user.click(
      screen.getByText('Current account')
    );

    expect(apiRequest).toHaveBeenCalledTimes(1);
    expect(window.confirm).not.toHaveBeenCalled();
  });

  // Test 10: Ask for deletion confirmation
  it('asks for confirmation before deleting another user', async () => {
    const user = userEvent.setup();

    apiRequest.mockResolvedValue({ users: sampleUsers });

    render(<UsersPage />);

    await screen.findByText('John Smith');

    await user.click(
      screen.getByRole('button', { name: /delete/i })
    );

    expect(window.confirm).toHaveBeenCalledWith(
      'Are you sure you want to delete John Smith?'
    );
  });

  // Test 11: Delete user successfully
  it('deletes a user after administrator confirmation', async () => {
    const user = userEvent.setup();

    apiRequest
      .mockResolvedValueOnce({ users: sampleUsers })
      .mockResolvedValueOnce({ message: 'User deleted' });

    render(<UsersPage />);

    await screen.findByText('John Smith');

    await user.click(
      screen.getByRole('button', { name: /delete/i })
    );

    await waitFor(() => {
      expect(apiRequest).toHaveBeenLastCalledWith(
        '/users/user456',
        { method: 'DELETE' }
      );
    });

    await waitFor(() => {
      expect(
        screen.queryByText('John Smith')
      ).not.toBeInTheDocument();
    });

    expect(
      screen.getByText('admin@college.ca')
    ).toBeInTheDocument();
  });

  // Test 12: Cancel deletion
  it('does not delete a user when confirmation is cancelled', async () => {
    const user = userEvent.setup();

    window.confirm.mockReturnValue(false);

    apiRequest.mockResolvedValue({ users: sampleUsers });

    render(<UsersPage />);

    await screen.findByText('John Smith');

    await user.click(
      screen.getByRole('button', { name: /delete/i })
    );

    expect(window.confirm).toHaveBeenCalled();
    expect(apiRequest).toHaveBeenCalledTimes(1);

    expect(
      screen.getByText('John Smith')
    ).toBeInTheDocument();
  });

  // Test 13: Display deletion error
  it('displays an error when deleting a user fails', async () => {
    const user = userEvent.setup();

    apiRequest
      .mockResolvedValueOnce({ users: sampleUsers })
      .mockRejectedValueOnce(
        new Error('Failed to delete user')
      );

    render(<UsersPage />);

    await screen.findByText('John Smith');

    await user.click(
      screen.getByRole('button', { name: /delete/i })
    );

    expect(
      await screen.findByText('Failed to delete user')
    ).toBeInTheDocument();

    expect(
      screen.getByText('John Smith')
    ).toBeInTheDocument();
  });

  // Test 14: Refresh user list
  it('reloads the user list when Refresh is clicked', async () => {
    const user = userEvent.setup();

    apiRequest
      .mockResolvedValueOnce({ users: [] })
      .mockResolvedValueOnce({ users: sampleUsers });

    render(<UsersPage />);

    await screen.findByRole('heading', { name: 'No users found' });

    await user.click(
      screen.getByRole('button', { name: /refresh/i })
    );

    expect(
      await screen.findByText('John Smith')
    ).toBeInTheDocument();

    expect(apiRequest).toHaveBeenCalledTimes(2);
  });
});
