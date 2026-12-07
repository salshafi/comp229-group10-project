
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

import ItemDetail from './ItemDetail.jsx';
import { apiRequest } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

vi.mock('../services/api.js', () => ({
  apiRequest: vi.fn()
}));

vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: vi.fn()
}));

const owner = {
  id: 'user123',
  name: 'John Smith',
  email: 'john@college.ca',
  role: 'user'
};

const anotherUser = {
  id: 'user456',
  name: 'Jane Smith',
  email: 'jane@college.ca',
  role: 'user'
};

const admin = {
  id: 'admin123',
  name: 'Admin User',
  email: 'admin@college.ca',
  role: 'admin'
};

const sampleItem = {
  _id: 'item123',
  title: 'Navy Blue Backpack',
  description: 'A navy blue backpack with a laptop compartment.',
  category: 'Bags',
  type: 'lost',
  status: 'open',
  location: 'College Library',
  date: '2026-01-15T12:00:00.000Z',
  contactEmail: 'owner@college.ca',
  imageUrl: '',
  createdBy: {
    _id: 'user123',
    name: 'John Smith'
  }
};

function renderItemDetail(user = owner) {
  useAuth.mockReturnValue({ user });

  return render(
    <MemoryRouter initialEntries={['/items/item123']}>
      <Routes>
        <Route path="/items/:id" element={<ItemDetail />} />
        <Route path="/items" element={<h1>Browse Items Page</h1>} />
        <Route
          path="/items/:id/edit"
          element={<h1>Edit Listing Page</h1>}
        />
      </Routes>
    </MemoryRouter>
  );
}

describe('ItemDetail component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
  });

  it('displays a loading message while retrieving the listing', () => {
    apiRequest.mockReturnValue(new Promise(() => {}));

    renderItemDetail();

    expect(
      screen.getByText('Loading listing…')
    ).toBeInTheDocument();
  });

  it('loads and displays listing information', async () => {
    apiRequest.mockResolvedValue({ item: sampleItem });

    renderItemDetail();

    expect(
      await screen.findByRole('heading', {
        name: 'Navy Blue Backpack'
      })
    ).toBeInTheDocument();

    expect(apiRequest).toHaveBeenCalledWith('/items/item123');

    expect(
      screen.getByText(
        'A navy blue backpack with a laptop compartment.'
      )
    ).toBeInTheDocument();

    expect(screen.getByText('College Library')).toBeInTheDocument();
    expect(screen.getByText('owner@college.ca')).toBeInTheDocument();
    expect(screen.getByText('Posted by John Smith')).toBeInTheDocument();
  });

  it('displays the listing category, type and status', async () => {
    apiRequest.mockResolvedValue({ item: sampleItem });

    renderItemDetail();

    await screen.findByRole('heading', {
      name: 'Navy Blue Backpack'
    });

    expect(screen.getByText('lost item')).toBeInTheDocument();
    expect(screen.getByText('Bags')).toBeInTheDocument();
    expect(screen.getByText('open')).toBeInTheDocument();
  });

  it('displays the listing image when an image URL exists', async () => {
    apiRequest.mockResolvedValue({
      item: {
        ...sampleItem,
        imageUrl: 'https://example.com/backpack.jpg'
      }
    });

    renderItemDetail();

    const image = await screen.findByRole('img', {
      name: 'Navy Blue Backpack'
    });

    expect(image).toHaveAttribute(
      'src',
      'https://example.com/backpack.jpg'
    );
  });

  it('displays the contact email link', async () => {
    apiRequest.mockResolvedValue({ item: sampleItem });

    renderItemDetail();

    const contactLink = await screen.findByRole('link', {
      name: /contact about this item/i
    });

    expect(contactLink).toHaveAttribute(
      'href',
      'mailto:owner@college.ca?subject=Regarding%20your%20FindIt%20listing%3A%20Navy%20Blue%20Backpack'
    );
  });

  it('allows the listing owner to edit and delete their listing', async () => {
    apiRequest.mockResolvedValue({ item: sampleItem });

    renderItemDetail(owner);

    await screen.findByRole('heading', {
      name: 'Navy Blue Backpack'
    });

    expect(
      screen.getByRole('link', { name: /edit listing/i })
    ).toHaveAttribute('href', '/items/item123/edit');

    expect(
      screen.getByRole('button', { name: /delete/i })
    ).toBeInTheDocument();
  });

  it('hides edit and delete controls from another user', async () => {
    apiRequest.mockResolvedValue({ item: sampleItem });

    renderItemDetail(anotherUser);

    await screen.findByRole('heading', {
      name: 'Navy Blue Backpack'
    });

    expect(
      screen.queryByRole('link', { name: /edit listing/i })
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole('button', { name: /delete/i })
    ).not.toBeInTheDocument();
  });

  it('allows an administrator to manage another user listing', async () => {
    apiRequest.mockResolvedValue({ item: sampleItem });

    renderItemDetail(admin);

    await screen.findByRole('heading', {
      name: 'Navy Blue Backpack'
    });

    expect(
      screen.getByRole('link', { name: /edit listing/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: /delete/i })
    ).toBeInTheDocument();
  });

  it('navigates to the edit page when Edit listing is clicked', async () => {
    const user = userEvent.setup();

    apiRequest.mockResolvedValue({ item: sampleItem });

    renderItemDetail(owner);

    await screen.findByRole('heading', {
      name: 'Navy Blue Backpack'
    });

    await user.click(
      screen.getByRole('link', { name: /edit listing/i })
    );

    expect(
      screen.getByRole('heading', { name: 'Edit Listing Page' })
    ).toBeInTheDocument();
  });

  it('deletes the listing after confirmation', async () => {
    const user = userEvent.setup();

    apiRequest
      .mockResolvedValueOnce({ item: sampleItem })
      .mockResolvedValueOnce({ message: 'Listing deleted' });

    renderItemDetail(owner);

    await screen.findByRole('heading', {
      name: 'Navy Blue Backpack'
    });

    await user.click(
      screen.getByRole('button', { name: /delete/i })
    );

    expect(window.confirm).toHaveBeenCalledWith(
      'Delete this listing? This cannot be undone.'
    );

    await waitFor(() => {
      expect(apiRequest).toHaveBeenLastCalledWith(
        '/items/item123',
        { method: 'DELETE' }
      );
    });

    expect(
      await screen.findByRole('heading', {
        name: 'Browse Items Page'
      })
    ).toBeInTheDocument();
  });

  it('does not delete the listing when confirmation is cancelled', async () => {
    const user = userEvent.setup();

    window.confirm.mockReturnValue(false);

    apiRequest.mockResolvedValue({ item: sampleItem });

    renderItemDetail(owner);

    await screen.findByRole('heading', {
      name: 'Navy Blue Backpack'
    });

    await user.click(
      screen.getByRole('button', { name: /delete/i })
    );

    expect(window.confirm).toHaveBeenCalled();

    expect(apiRequest).toHaveBeenCalledTimes(1);

    expect(
      screen.getByRole('heading', {
        name: 'Navy Blue Backpack'
      })
    ).toBeInTheDocument();
  });

  it('displays an error when retrieving a listing fails', async () => {
    apiRequest.mockRejectedValue(
      new Error('Unable to retrieve listing')
    );

    renderItemDetail();

    expect(
      await screen.findByText('Unable to retrieve listing')
    ).toBeInTheDocument();

    expect(
      screen.getByRole('link', { name: /return to listings/i })
    ).toHaveAttribute('href', '/items');
  });

  it('displays an error when deleting a listing fails', async () => {
    const user = userEvent.setup();

    apiRequest
      .mockResolvedValueOnce({ item: sampleItem })
      .mockRejectedValueOnce(
        new Error('Unable to delete listing')
      );

    renderItemDetail(owner);

    await screen.findByRole('heading', {
      name: 'Navy Blue Backpack'
    });

    await user.click(
      screen.getByRole('button', { name: /delete/i })
    );

    expect(
      await screen.findByText('Unable to delete listing')
    ).toBeInTheDocument();
  });
});
