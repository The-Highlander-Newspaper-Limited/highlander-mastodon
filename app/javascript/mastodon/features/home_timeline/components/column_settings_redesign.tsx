import { FormattedMessage } from 'react-intl';

import { SlidersHorizontalIcon } from '@phosphor-icons/react';

import { ColumnSettingsMenu } from '@/mastodon/components/column_header';

export const HomeColumnSettings: React.FC<{
  children?: React.ReactNode;
}> = ({ children }) => {
  // highlander: the show boosts/quotes/replies toggles are removed; the home
  // feed is filtered by category instead (see CategoryFilters)
  return (
    <ColumnSettingsMenu
      icon={SlidersHorizontalIcon}
      label={
        <FormattedMessage
          id='column.home_settings'
          defaultMessage='Home Settings'
        />
      }
    >
      {children}
    </ColumnSettingsMenu>
  );
};
