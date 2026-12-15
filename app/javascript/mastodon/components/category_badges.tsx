import type React from 'react';

import type { List as ImmutableList } from 'immutable';

import type {
  AccountCategory,
  AccountCategoryShape,
} from '@/mastodon/models/account_categories';

const CATEGORY_COLORS = {
  borderRed: '#dd3333',
  borderBlack: '#000000',
  borderGrey: '#6c757d',
};

interface CategoryBadgesProps {
  // Immutable records come from the legacy account store; plain objects come
  // from selectors that call `toJS()` (e.g. the 5.0 status components).
  categories?:
    | ImmutableList<AccountCategory>
    | readonly AccountCategoryShape[]
    | null;
  className?: string;
}

export const CategoryBadges: React.FC<CategoryBadgesProps> = ({
  categories,
  className = '',
}) => {
  const list: readonly AccountCategoryShape[] = Array.isArray(categories)
    ? categories
    : ((categories as ImmutableList<AccountCategory> | null | undefined)
        ?.toArray()
        .map((category) => category.toJS()) ?? []);

  if (list.length === 0) {
    return null;
  }

  return (
    <div className={`category-badges ${className}`.trim()}>
      {list.map((category, index) => {
        const color = category.mandatory_for_readers
          ? CATEGORY_COLORS.borderRed
          : CATEGORY_COLORS.borderGrey;

        return (
          <span
            key={index}
            className='category-badge'
            style={{
              display: 'inline-block',
              border: `1px solid ${color}`,
              color,
              backgroundColor: 'transparent',
              padding: '2px 6px',
              borderRadius: '4px',
              fontSize: '12px',
              fontWeight: 500,
              marginRight: '4px',
              marginBottom: '4px',
            }}
            title={
              category.mandatory_for_readers
                ? `${category.name} (featured)`
                : category.name
            }
          >
            {category.name}
          </span>
        );
      })}
    </div>
  );
};
