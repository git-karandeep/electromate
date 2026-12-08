import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CATEGORIES } from '@electromate/shared';
import { BrandStatement } from '../src/components/BrandStatement';
import { FeaturedCategories } from '../src/components/FeaturedCategories';
import { WhyElectromate } from '../src/components/WhyElectromate';
import { Footer } from '../src/components/layout/Footer';
import { siteConfig } from '../src/config/site';
import { CATALOGUE_CATEGORY_EVENT } from '../src/lib/catalogueEvents';

describe('marketing and category sections', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renders all six featured category cards and emits the catalogue jump after scrolling', () => {
    const events: number[] = [];
    const listener = (event: Event) => {
      events.push((event as CustomEvent<number>).detail);
    };
    window.addEventListener(CATALOGUE_CATEGORY_EVENT, listener);
    render(<FeaturedCategories />);

    for (const category of CATEGORIES) {
      expect(screen.getByRole('button', { name: category.name })).toBeInTheDocument();
    }
    expect(screen.getAllByRole('button')).toHaveLength(6);

    const target = document.createElement('div');
    target.id = 'products';
    document.body.appendChild(target);
    fireEvent.click(screen.getByRole('button', { name: CATEGORIES[3]?.name ?? '' }));
    expect(target.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
    expect(events).toEqual([]);

    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(events).toEqual([3]);
    window.removeEventListener(CATALOGUE_CATEGORY_EVENT, listener);
    target.remove();
  });

  it('renders the four authoritative value cards', () => {
    render(<WhyElectromate />);
    expect(screen.getByRole('heading', { name: 'Why Electromate?' })).toBeInTheDocument();
    expect(screen.getByText('Everyday electronics, made simple and dependable.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Quality Electronics' })).toBeInTheDocument();
    expect(screen.getByText('Carefully chosen devices built to feel good for years.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Smart Technology' })).toBeInTheDocument();
    expect(screen.getByText('Connected features that work out of the box.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Reliable Products' })).toBeInTheDocument();
    expect(screen.getByText('Tested before they reach you, backed after they do.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Customer Satisfaction' })).toBeInTheDocument();
    expect(screen.getByText('Friendly support and easy returns, always.')).toBeInTheDocument();
  });

  it('renders the exact brand statement', () => {
    render(<BrandStatement />);
    expect(screen.getByRole('heading', { name: 'We Make Life Happier.' })).toBeInTheDocument();
  });

  it('renders footer contact details, social links, legal placeholders, and runtime copyright year', () => {
    render(<Footer />);
    expect(screen.getByRole('link', { name: siteConfig.contact.email })).toHaveAttribute('href', `mailto:${siteConfig.contact.email}`);
    expect(screen.getByRole('link', { name: siteConfig.contact.phone })).toHaveAttribute('href', `tel:${siteConfig.contact.phone.replace(/\s/g, '')}`);
    expect(screen.getByText(siteConfig.contact.address)).toBeInTheDocument();

    for (const item of siteConfig.socialLinks) {
      expect(screen.getByRole('link', { name: item.label })).toHaveAttribute('href', item.href);
    }
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '#');
    expect(screen.getByRole('link', { name: 'Terms and Conditions' })).toHaveAttribute('href', '#');
    expect(screen.getByText(`© 2007-${new Date().getFullYear()} Electromate. All rights reserved.`)).toBeInTheDocument();
  });
});
