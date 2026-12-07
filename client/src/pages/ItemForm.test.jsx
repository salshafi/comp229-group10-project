
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

import ItemForm from './ItemForm.jsx';
import { apiRequest } from '../services/api.js';

vi.mock('../services/api.js', () => ({
  apiRequest: vi.fn()
}));

function renderItemForm(path = '/items/new') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/items/new" element={<ItemForm />} />
        <Route path="/items/:id/edit" element={<ItemForm />} />
        <Route
          path="/items"
          element={<h1>Browse Items Page</h1>}
        />
        <Route
          path="/items/:id"
          element={<h1>Item Details Page</h1>}
        />
      </Routes>
    </MemoryRouter>
  );
}

async function completeListingForm(user) {
  await user.type(
    screen.getByLabelText(/item name/i),
    'Navy Blue Backpack'
  );

  await user.type(
    screen.getByLabelText(/description/i),
    'A navy blue backpack with a laptop compartment.'
  );

  await user.selectOptions(
    screen.getByLabelText(/category/i),
    'Bags'
  );

  await user.selectOptions(
    screen.getByLabelText(/listing type/i),
    'lost'
  );

  await user.type(
    screen.getByLabelText(/location/i),
    'College Library'
  );

  await user.type(
    screen.getByLabelText(/contact email/i),
    'student@college.ca'
  );
}

describe('ItemForm component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('displays the new listing form', () => {
    renderItemForm();

    expect(
      screen.getByRole('heading', { name: 'Report an item' })
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/item name/i)
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/description/i)
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/category/i)
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/listing type/i)
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/location/i)
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/contact email/i)
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: 'Publish listing' })
    ).toBeInTheDocument();
  });

  it('sets the default listing category and type', () => {
    renderItemForm();

    expect(screen.getByLabelText(/category/i)).toHaveValue('Other');
    expect(screen.getByLabelText(/listing type/i)).toHaveValue('lost');
  });

  it('provides required fields and a default date', () => {
    renderItemForm();

    expect(screen.getByLabelText(/item name/i)).toBeRequired();
    expect(screen.getByLabelText(/description/i)).toBeRequired();
    expect(screen.getByLabelText(/location/i)).toBeRequired();
    expect(screen.getByLabelText(/contact email/i)).toBeRequired();

    expect(screen.getByLabelText(/^date/i)).toHaveValue(
      new Date().toISOString().slice(0, 10)
    );
  });

  it('allows the user to select a found listing', async () => {
    const user = userEvent.setup();

    renderItemForm();

    await user.selectOptions(
      screen.getByLabelText(/listing type/i),
      'found'
    );

    expect(screen.getByLabelText(/listing type/i)).toHaveValue('found');
  });

  it('creates a new listing successfully', async () => {
    const user = userEvent.setup();

    apiRequest.mockResolvedValue({
      item: { _id: 'item123' }
    });

    renderItemForm();

    await completeListingForm(user);

    await user.click(
      screen.getByRole('button', { name: 'Publish listing' })
    );

    await waitFor(() => {
      expect(apiRequest).toHaveBeenCalledWith(
        '/items',
        expect.objectContaining({
          method: 'POST',
          body: expect.any(String)
        })
      );
    });

    const requestBody = JSON.parse(apiRequest.mock.calls[0][1].body);

    expect(requestBody.title).toBe('Navy Blue Backpack');
    expect(requestBody.description).toBe(
      'A navy blue backpack with a laptop compartment.'
    );
    expect(requestBody.category).toBe('Bags');
    expect(requestBody.type).toBe('lost');
    expect(requestBody.location).toBe('College Library');
    expect(requestBody.contactEmail).toBe('student@college.ca');

    expect(
      await screen.findByRole('heading', {
        name: 'Browse Items Page'
      })
    ).toBeInTheDocument();
  });

  it('displays an error when creating a listing fails', async () => {
    const user = userEvent.setup();

    apiRequest.mockRejectedValue(
      new Error('Unable to create listing')
    );

    renderItemForm();

    await completeListingForm(user);

    await user.click(
      screen.getByRole('button', { name: 'Publish listing' })
    );

    expect(
      await screen.findByText('Unable to create listing')
    ).toBeInTheDocument();
  });

  it('loads an existing listing when editing', async () => {
    const existingItem = {
      _id: 'item123',
      title: 'Old Backpack',
      description: 'Original description',
      category: 'Bags',
      type: 'lost',
      location: 'Main Library',
      date: '2026-01-15T12:00:00.000Z',
      status: 'open',
      contactEmail: 'student@college.ca',
      imageUrl: ''
    };

    apiRequest.mockResolvedValue({
      item: existingItem
    });

    renderItemForm('/items/item123/edit');

    expect(
      await screen.findByRole('heading', {
        name: 'Edit your listing'
      })
    ).toBeInTheDocument();

    expect(apiRequest).toHaveBeenCalledWith('/items/item123');

    expect(screen.getByLabelText(/item name/i)).toHaveValue(
      'Old Backpack'
    );

    expect(screen.getByLabelText(/location/i)).toHaveValue(
      'Main Library'
    );

    expect(screen.getByLabelText(/status/i)).toHaveValue('open');

    expect(
      screen.getByRole('button', { name: 'Save changes' })
    ).toBeInTheDocument();
  });

  it('updates an existing listing successfully', async () => {
    const user = userEvent.setup();

    apiRequest
      .mockResolvedValueOnce({
        item: {
          _id: 'item123',
          title: 'Old Backpack',
          description: 'Original description',
          category: 'Bags',
          type: 'lost',
          location: 'Main Library',
          date: '2026-01-15T12:00:00.000Z',
          status: 'open',
          contactEmail: 'student@college.ca',
          imageUrl: ''
        }
      })
      .mockResolvedValueOnce({
        item: { _id: 'item123' }
      });

    renderItemForm('/items/item123/edit');

    const titleInput = await screen.findByLabelText(/item name/i);

    await user.clear(titleInput);
    await user.type(titleInput, 'Updated Backpack');

    await user.click(
      screen.getByRole('button', { name: 'Save changes' })
    );

    await waitFor(() => {
      expect(apiRequest).toHaveBeenLastCalledWith(
        '/items/item123',
        expect.objectContaining({
          method: 'PUT',
          body: expect.any(String)
        })
      );
    });

    const requestBody = JSON.parse(
      apiRequest.mock.calls[1][1].body
    );

    expect(requestBody.title).toBe('Updated Backpack');

    expect(
      await screen.findByRole('heading', {
        name: 'Browse Items Page'
      })
    ).toBeInTheDocument();
  });

  it('displays an error when loading an existing listing fails', async () => {
    apiRequest.mockRejectedValue(
      new Error('Listing not found')
    );

    renderItemForm('/items/missing/edit');

    expect(
      await screen.findByText('Listing not found')
    ).toBeInTheDocument();
  });

  it('displays an error when updating a listing fails', async () => {
    const user = userEvent.setup();

    apiRequest
      .mockResolvedValueOnce({
        item: {
          _id: 'item123',
          title: 'Old Backpack',
          description: 'Original description',
          category: 'Bags',
          type: 'lost',
          location: 'Main Library',
          date: '2026-01-15T12:00:00.000Z',
          status: 'open',
          contactEmail: 'student@college.ca',
          imageUrl: ''
        }
      })
      .mockRejectedValueOnce(
        new Error('Unable to update listing')
      );

    renderItemForm('/items/item123/edit');

    const titleInput = await screen.findByLabelText(/item name/i);

    await user.clear(titleInput);
    await user.type(titleInput, 'Updated Backpack');

    await user.click(
      screen.getByRole('button', { name: 'Save changes' })
    );

    expect(
      await screen.findByText('Unable to update listing')
    ).toBeInTheDocument();
  });

  it('shows the Cancel link', () => {
    renderItemForm();

    expect(
      screen.getByRole('link', { name: 'Cancel' })
    ).toHaveAttribute('href', '/items');
  });
});
