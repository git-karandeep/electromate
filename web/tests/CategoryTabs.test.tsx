import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CATEGORIES } from '@electromate/shared';
import { CategoryTabs } from '../src/components/Catalogue/CategoryTabs';

describe('CategoryTabs', () => {
  it('renders all six categories and marks the active category', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<CategoryTabs activeCategory={3} onSelect={onSelect} />);

    expect(screen.getAllByRole('button')).toHaveLength(6);
    expect(screen.getByRole('button', { name: CATEGORIES[3]!.name })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: CATEGORIES[0]!.name }));
    expect(onSelect).toHaveBeenCalledWith(0);
  });
});
