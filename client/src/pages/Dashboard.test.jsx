
import {
  describe,
  it,
  expect,
  vi,
  beforeEach
} from 'vitest';

import {
  render,
  screen,
  waitFor
} from '@testing-library/react';

import {
  MemoryRouter,
  Routes,
  Route
} from 'react-router-dom';

import Dashboard from './Dashboard.jsx';
import { apiRequest } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

vi.mock('../services/api.js', () => ({
  apiRequest: vi.fn()
}));

vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: vi.fn()
}));

vi.mock('../components/ItemCard.jsx', () => ({
  default: ({ item }) => (
    <div data-testid="item-card">
      {item.title}
    </div>
  )
}));

const sampleItems = [
  {
    _id: 'item1',
    title: 'Lost Backpack',
    type: 'lost',
    status: 'open'
  },
  {
    _id: 'item2',
    title: 'Found Water Bottle',
    type: 'found',
    status: 'open'
  },
  {
    _id: 'item3',
    title: 'Returned Laptop',
    type: 'lost',
    status: 'returned'
  },
  {
    _id: 'item4',
    title: 'Lost Phone',
    type: 'lost',
    status: 'open'
  }
];

function renderDashboard({
  user = {
    id: 'user123',
    name: 'John Smith',
    role: 'user'
  }
} = {}) {
  useAuth.mockReturnValue({ user });

  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<Dashboard />} />

        <Route
          path="/items"
          element={<h1>Browse listings page</h1>}
        />

        <Route
          path="/items/new"
          element={<h1>New listing page</h1>}
        />
      </Routes>
    </MemoryRouter>
  );
}

describe('Dashboard component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('displays a personalized welcome message', async () => {
    apiRequest.mockResolvedValueOnce({
      items: []
    });

    renderDashboard();

    expect(
      screen.getByRole('heading', {
        name: /Good morning, John/i
      })
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(apiRequest).toHaveBeenCalledWith('/items');
    });

    expect(
      await screen.findByText("It's quiet around here.")
    ).toBeInTheDocument();
  });

  it('displays the default welcome message when no user exists', async () => {
    apiRequest.mockResolvedValueOnce({
      items: []
    });

    renderDashboard({ user: null });

    expect(
      screen.getByRole('heading', {
        name: /Good morning, there/i
      })
    ).toBeInTheDocument();

    expect(
      await screen.findByText("It's quiet around here.")
    ).toBeInTheDocument();
  });

  it('displays the community banner and introduction', async () => {
    apiRequest.mockResolvedValueOnce({
      items: []
    });

    renderDashboard();

    expect(
      screen.getByText('YOUR CAMPUS COMMUNITY')
    ).toBeInTheDocument();

    expect(
      screen.getByText('THE COMMUNITY BOARD')
    ).toBeInTheDocument();

    expect(
      screen.getByText(/One person's lost/i)
    ).toBeInTheDocument();

    expect(
      screen.getByText(/A little kindness/i)
    ).toBeInTheDocument();

    expect(
      await screen.findByText("It's quiet around here.")
    ).toBeInTheDocument();
  });

  it('displays links to report an item and browse listings', async () => {
    apiRequest.mockResolvedValueOnce({
      items: []
    });

    renderDashboard();

    const reportLinks = screen.getAllByRole('link', {
      name: /Report an item/i
    });

    expect(reportLinks[0]).toHaveAttribute('href', '/items/new');

    expect(
      screen.getByRole('link', {
        name: /Explore all listings/i
      })
    ).toHaveAttribute('href', '/items');

    expect(
      screen.getByRole('link', {
        name: /View all listings/i
      })
    ).toHaveAttribute('href', '/items');

    expect(
      await screen.findByText("It's quiet around here.")
    ).toBeInTheDocument();
  });

  it('retrieves listings from the API when the dashboard loads', async () => {
    apiRequest.mockResolvedValueOnce({
      items: sampleItems
    });

    renderDashboard();

    await waitFor(() => {
      expect(apiRequest).toHaveBeenCalledTimes(1);
      expect(apiRequest).toHaveBeenCalledWith('/items');
    });
  });

  it('displays the correct listing statistics', async () => {
    apiRequest.mockResolvedValueOnce({
      items: sampleItems
    });

    renderDashboard();

    await waitFor(() => {
      expect(screen.getByText('Total listings')).toBeInTheDocument();
      expect(screen.getByText('Still lost')).toBeInTheDocument();
      expect(screen.getByText('Recently found')).toBeInTheDocument();
      expect(screen.getByText('Returned')).toBeInTheDocument();
    });

    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();

    expect(screen.getAllByText('1')).toHaveLength(2);
  });

  it('displays recent listings from the API', async () => {
    apiRequest.mockResolvedValueOnce({
      items: sampleItems
    });

    renderDashboard();

    await waitFor(() => {
      expect(screen.getByText('Lost Backpack')).toBeInTheDocument();
      expect(screen.getByText('Found Water Bottle')).toBeInTheDocument();
      expect(screen.getByText('Returned Laptop')).toBeInTheDocument();
    });
  });

  it('displays a maximum of three recent listing cards', async () => {
    apiRequest.mockResolvedValueOnce({
      items: sampleItems
    });

    renderDashboard();

    await waitFor(() => {
      expect(screen.getAllByTestId('item-card')).toHaveLength(3);
    });

    expect(screen.queryByText('Lost Phone')).not.toBeInTheDocument();
  });

  it('displays the empty state when no listings exist', async () => {
    apiRequest.mockResolvedValueOnce({
      items: []
    });

    renderDashboard();

    expect(
      await screen.findByText("It's quiet around here.")
    ).toBeInTheDocument();

    expect(
      screen.getByText('Be the first to post a lost or found item.')
    ).toBeInTheDocument();

    expect(
      screen.getByRole('link', {
        name: /Create a listing/i
      })
    ).toHaveAttribute('href', '/items/new');
  });

  it('displays an error when loading listings fails', async () => {
    apiRequest.mockRejectedValueOnce(
      new Error('Unable to load listings')
    );

    renderDashboard();

    expect(
      await screen.findByText('Unable to load listings')
    ).toBeInTheDocument();
  });
});
