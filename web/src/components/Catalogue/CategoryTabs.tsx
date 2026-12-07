import { CATEGORIES } from '@electromate/shared';

export function CategoryTabs({ activeCategory, onSelect }: { activeCategory: number | null; onSelect: (index: number) => void }) {
  return (
    <div className="category-tabs" role="group" aria-label="Catalogue categories">
      {CATEGORIES.map((category, index) => (
        <button key={category.id} type="button" aria-pressed={activeCategory === index} onClick={() => onSelect(index)}>
          {category.name}
        </button>
      ))}
    </div>
  );
}
