import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { WishlistProvider } from '../context/WishlistContext.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';
import ProductCard from './ProductCard.jsx';

function renderCard(product) {
  localStorage.setItem('nt-language', 'bn');
  return render(
    <MemoryRouter>
      <LanguageProvider>
        <ToastProvider>
          <AuthProvider>
            <WishlistProvider>
              <ProductCard product={product} onAdd={async () => {}} />
            </WishlistProvider>
          </AuthProvider>
        </ToastProvider>
      </LanguageProvider>
    </MemoryRouter>
  );
}

const base = { id: 'p1', slug: 'vivo-y21-display', name: 'Vivo Y21 Display', sku: 'NT-DIS-VIVO-Y21', category: 'Display', img: '', moq: 1 };

describe('ProductCard — hidden draft price', async () => {
  it('a product without a published price shows WhatsApp + quote, never ৳0, sold out or add-to-cart', async () => {
    const { container } = renderCard({ ...base, price: null, stock: 0 });
    const wa = await screen.findByRole('link', { name: /দাম জানতে WhatsApp করুন/ });
    expect(wa.getAttribute('href')).toContain('wa.me/8801560047377');
    const quoteLink = screen.getByRole('link', { name: 'কোটেশন চান' });
    expect(quoteLink).toHaveAttribute('href', expect.stringContaining('/request-quote?'));
    expect(quoteLink).toHaveAttribute('rel', 'nofollow');
    expect(container.textContent).not.toContain('৳');
    expect(container.textContent).not.toContain('স্টক শেষ');
    expect(screen.queryByRole('button', { name: 'কার্টে যোগ করুন' })).toBeNull();
  });

  it('a published price with stock 0 shows the price and a WhatsApp stock button, never "Sold out"', async () => {
    const { container } = renderCard({ ...base, price: 1150, retailPrice: 1150, stock: 0 });
    expect(container.textContent).toContain('৳1,150');
    expect(container.textContent).not.toContain('স্টক শেষ');
    expect(await screen.findByRole('link', { name: /স্টক জানতে WhatsApp করুন/ })).toHaveAttribute('href', expect.stringContaining('wa.me/8801560047377'));
  });

  it('a published price shows the price and add-to-cart', async () => {
    const { container } = renderCard({ ...base, price: 1150, retailPrice: 1150, stock: 5 });
    expect(container.textContent).toContain('৳1,150');
    expect(await screen.findByRole('button', { name: 'কার্টে যোগ করুন' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'কোটেশন চান' })).toBeNull();
  });
});

describe('ProductCard — several grades with their own price', async () => {
  it('shows the price range and opens the product page to pick a grade (no add-to-cart)', async () => {
    const { container } = renderCard({
      ...base, price: 999, retailPrice: 999, stock: 5,
      qualityOptions: [{ label: 'High Quality', price: 999 }, { label: 'Original', price: 1699 }],
    });
    expect(container.textContent).toContain('৳999 – ৳1,699');
    expect(await screen.findByRole('link', { name: 'কোয়ালিটি ও দাম দেখুন' })).toHaveAttribute('href', '/product/vivo-y21-display');
    expect(screen.queryByRole('button', { name: 'কার্টে যোগ করুন' })).toBeNull();
  });
});

describe('ProductCard — accessibility structure', async () => {
  it('wishlist button is not nested inside the product link, and the card image is low priority', async () => {
    const { container } = renderCard({ ...base, price: 1150, retailPrice: 1150, stock: 5, img: 'https://img.noyontelecom.com/x.jpg' });
    const wishlist = await screen.findByRole('button', { name: /উইশলিস্ট|wishlist/i });
    expect(wishlist.closest('a')).toBeNull();
    const img = container.querySelector('.card-img img');
    expect(img.getAttribute('fetchpriority')).toBe('low');
    expect(img.closest('a').getAttribute('href')).toBe('/product/vivo-y21-display');
  });
});
