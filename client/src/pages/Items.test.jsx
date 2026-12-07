
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

import Items from './Items.jsx';
import { apiRequest } from '../services/api.js';

vi.mock('../services/api.js', () => ({
    apiRequest: vi.fn()
}));

const sampleItems = [
    {
        _id: 'item001',
        type: 'lost',
        title: 'Lost Laptop',
        category: 'Electronics',
        status: 'Active',
        description: 'Silver laptop lost near the library.',
        location: 'College Library',
        date: '2026-12-01T12:00:00.000Z',
        imageUrl: ''
    },
    {
        _id: 'item002',
        type: 'found',
        title: 'Found Backpack',
        category: 'Bags',
        status: 'Active',
        description: 'Black backpack found in the cafeteria.',
        location: 'College Cafeteria',
        date: '2026-12-02T12:00:00.000Z',
        imageUrl: ''
    }
];

function renderItems() {
    return render(
        <MemoryRouter initialEntries={['/items']}>
            <Routes>
                <Route path="/items" element={<Items />} />
                <Route path="/items/new" element={<h1>Report an item page</h1>} />
                <Route path="/items/:id" element={<h1>Item details page</h1>} />
            </Routes>
        </MemoryRouter>
    );
}

describe('Items component', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        apiRequest.mockResolvedValue({
            items: sampleItems
        });
    });

    it('displays the browse listings page', async () => {
        renderItems();

        expect(
            screen.getByRole('heading', { name: 'Browse listings' })
        ).toBeInTheDocument();

        expect(
            screen.getByPlaceholderText(
                'Search items, places, descriptions…'
            )
        ).toBeInTheDocument();

        expect(
            await screen.findByText('Lost Laptop')
        ).toBeInTheDocument();
    });

    it('loads and displays items from the API', async () => {
        renderItems();

        expect(
            await screen.findByText('Lost Laptop')
        ).toBeInTheDocument();

        expect(screen.getByText('Found Backpack'))
            .toBeInTheDocument();

        expect(screen.getByText('2 listings found'))
            .toBeInTheDocument();

        expect(apiRequest).toHaveBeenCalledWith('/items?');
    });

    it('searches listings using the search field', async () => {
        const user = userEvent.setup();

        renderItems();

        const searchInput = screen.getByPlaceholderText(
            'Search items, places, descriptions…'
        );

        await user.type(searchInput, 'laptop');

        await waitFor(() => {
            expect(apiRequest).toHaveBeenLastCalledWith(
                '/items?search=laptop'
            );
        });
    });

    it('filters listings by lost or found type', async () => {
        const user = userEvent.setup();

        renderItems();

        const selects = screen.getAllByRole('combobox');

        await user.selectOptions(selects[0], 'lost');

        await waitFor(() => {
            expect(apiRequest).toHaveBeenLastCalledWith(
                '/items?type=lost'
            );
        });
    });

    it('filters listings by category', async () => {
        const user = userEvent.setup();

        renderItems();

        const selects = screen.getAllByRole('combobox');

        await user.selectOptions(selects[1], 'Electronics');

        await waitFor(() => {
            expect(apiRequest).toHaveBeenLastCalledWith(
                '/items?category=Electronics'
            );
        });
    });

    it('displays an empty state when no listings are found', async () => {
        apiRequest.mockResolvedValue({ items: [] });

        renderItems();

        expect(
            await screen.findByRole('heading', {
                name: 'No matches just yet'
            })
        ).toBeInTheDocument();

        expect(screen.getByText('0 listings found'))
            .toBeInTheDocument();
    });

    it('clears the search and filters', async () => {
        const user = userEvent.setup();

        apiRequest.mockResolvedValue({ items: [] });

        renderItems();

        await screen.findByRole('heading', {
            name: 'No matches just yet'
        });

        const searchInput = screen.getByPlaceholderText(
            'Search items, places, descriptions…'
        );

        await user.type(searchInput, 'laptop');

        await waitFor(() => {
            expect(apiRequest).toHaveBeenLastCalledWith(
                '/items?search=laptop'
            );
        });

        await user.click(
            screen.getByRole('button', { name: 'Clear filters' })
        );

        expect(searchInput).toHaveValue('');

        await waitFor(() => {
            expect(apiRequest).toHaveBeenLastCalledWith('/items?');
        });
    });

    it('displays an error when the API request fails', async () => {
        apiRequest.mockRejectedValue(
            new Error('Unable to load listings.')
        );

        renderItems();

        expect(
            await screen.findByText('Unable to load listings.')
        ).toBeInTheDocument();
    });

    it('navigates to the report an item page', async () => {
        const user = userEvent.setup();

        renderItems();

        await user.click(
            screen.getByRole('link', { name: /report an item/i })
        );

        expect(
            screen.getByRole('heading', {
                name: 'Report an item page'
            })
        ).toBeInTheDocument();
    });


    it('navigates to the correct item details page', async () => {
        const user = userEvent.setup();

        renderItems();

        const detailLinks = await screen.findAllByRole('link', {
            name: /view details/i
        });

        await user.click(detailLinks[0]);

        expect(
            screen.getByRole('heading', {
                name: 'Item details page'
            })
        ).toBeInTheDocument();
    });
});
