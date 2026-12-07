
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ItemCard from './ItemCard';

const sampleItem = {
  _id: 'item123',
  type: 'lost',
  title: 'Lost Laptop',
  category: 'Electronics',
  status: 'Active',
  description: 'A silver laptop lost near the library.',
  location: 'College Library',
  date: '2026-12-01T12:00:00.000Z',
  imageUrl: ''
};

function renderItemCard(item = sampleItem) {
  return render(
    <MemoryRouter>
      <ItemCard item={item} />
    </MemoryRouter>
  );
}

describe('ItemCard component', () => {
  it('displays the item title', () => {
    renderItemCard();

    expect(screen.getByRole('heading', {
      name: 'Lost Laptop'
    })).toBeInTheDocument();
  });

  it('displays the item category and status', () => {
    renderItemCard();

    expect(screen.getByText('Electronics')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('displays the item description and location', () => {
    renderItemCard();

    expect(screen.getByText(
      'A silver laptop lost near the library.'
    )).toBeInTheDocument();

    expect(screen.getByText('College Library')).toBeInTheDocument();
  });

  it('displays the Lost item badge for lost items', () => {
    renderItemCard();

    expect(screen.getByText('Lost item')).toBeInTheDocument();
  });

  it('displays the Found item badge for found items', () => {
    renderItemCard({
      ...sampleItem,
      type: 'found'
    });

    expect(screen.getByText('Found item')).toBeInTheDocument();
  });

  it('links to the correct item details page', () => {
    renderItemCard();

    expect(screen.getByRole('link', {
      name: /view details/i
    })).toHaveAttribute('href', '/items/item123');
  });

  it('displays the item image when an image URL exists', () => {
    renderItemCard({
      ...sampleItem,
      imageUrl: 'https://example.com/laptop.jpg'
    });

    const image = screen.getByRole('img', {
      name: 'Lost Laptop'
    });

    expect(image).toHaveAttribute(
      'src',
      'https://example.com/laptop.jpg'
    );
  });

  it('displays a category icon when no image exists', () => {
    renderItemCard();

    expect(screen.getByText('⌁')).toBeInTheDocument();
  });
});
