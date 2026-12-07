
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import Profile from './Profile.jsx';
import { apiRequest } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

vi.mock('../services/api.js', () => ({
  apiRequest: vi.fn()
}));

vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: vi.fn()
}));

const sampleUser = {
  id: 'user123',
  name: 'John Smith',
  email: 'john@college.ca',
  role: 'user'
};

function renderProfile(user = sampleUser) {
  const updateUser = vi.fn();

  useAuth.mockReturnValue({
    user,
    updateUser
  });

  render(<Profile />);

  return updateUser;
}

describe('Profile component', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    apiRequest.mockResolvedValue({
      user: sampleUser
    });
  });

  it('displays the profile heading and account information', async () => {
    renderProfile();

    expect(
      await screen.findByRole('heading', { name: 'My Profile' })
    ).toBeInTheDocument();

    expect(screen.getByDisplayValue('John Smith'))
      .toBeInTheDocument();

    expect(screen.getByDisplayValue('john@college.ca'))
      .toBeInTheDocument();

    expect(screen.getByDisplayValue('Student'))
      .toBeInTheDocument();
  });

  it('loads the logged-in user profile from the API', async () => {
    renderProfile();

    await waitFor(() => {
      expect(apiRequest).toHaveBeenCalledWith('/users/user123');
    });
  });

  it('displays the administrator role correctly', async () => {
    apiRequest.mockResolvedValue({
      user: {
        ...sampleUser,
        role: 'admin'
      }
    });

    renderProfile({
      ...sampleUser,
      role: 'admin'
    });

    expect(
      await screen.findByDisplayValue('Administrator')
    ).toBeInTheDocument();

    expect(screen.getByText('Administrator'))
      .toBeInTheDocument();
  });

  it('updates the user profile successfully', async () => {
    const user = userEvent.setup();

    const updateUser = renderProfile();

    await screen.findByDisplayValue('John Smith');

    const updatedUser = {
      ...sampleUser,
      name: 'John Updated',
      email: 'john.updated@college.ca'
    };

    apiRequest.mockResolvedValue({
      user: updatedUser
    });

    await user.clear(screen.getByLabelText('Full name'));

    await user.type(
      screen.getByLabelText('Full name'),
      'John Updated'
    );

    await user.clear(screen.getByLabelText('Email address'));

    await user.type(
      screen.getByLabelText('Email address'),
      'john.updated@college.ca'
    );

    await user.click(
      screen.getByRole('button', { name: /save changes/i })
    );

    await waitFor(() => {
      expect(apiRequest).toHaveBeenLastCalledWith(
        '/users/user123',
        {
          method: 'PUT',
          body: JSON.stringify({
            name: 'John Updated',
            email: 'john.updated@college.ca'
          })
        }
      );
    });

    expect(updateUser).toHaveBeenCalledWith(updatedUser);

    expect(
      await screen.findByText(
        'Your profile has been updated successfully.'
      )
    ).toBeInTheDocument();

    expect(screen.getByDisplayValue('John Updated'))
      .toBeInTheDocument();
  });

  it('displays an error when the profile cannot be loaded', async () => {
    apiRequest.mockRejectedValue(
      new Error('Unable to load profile.')
    );

    renderProfile();

    expect(
      await screen.findByText('Unable to load profile.')
    ).toBeInTheDocument();
  });

  it('displays an error when saving the profile fails', async () => {
    const user = userEvent.setup();

    renderProfile();

    await screen.findByDisplayValue('John Smith');

    apiRequest.mockRejectedValue(
      new Error('Profile update failed.')
    );

    await user.clear(screen.getByLabelText('Full name'));

    await user.type(
      screen.getByLabelText('Full name'),
      'John Updated'
    );

    await user.click(
      screen.getByRole('button', { name: /save changes/i })
    );

    expect(
      await screen.findByText('Profile update failed.')
    ).toBeInTheDocument();
  });

  it('shows an error when the logged-in user cannot be identified', async () => {
    renderProfile(null);

    expect(
      await screen.findByText(
        'Unable to identify the logged-in user.'
      )
    ).toBeInTheDocument();

    expect(apiRequest).not.toHaveBeenCalled();
  });
});
