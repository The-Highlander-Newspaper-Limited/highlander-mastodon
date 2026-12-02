import { useCallback } from 'react';

import { FormattedMessage } from 'react-intl';

import { changeColumnParams } from '@/mastodon/actions/columns';
import { openModal } from '@/mastodon/actions/modal';
import { ColumnSettingsMenu } from '@/mastodon/components/column_header';
import { MultiColumnMenuItems } from '@/mastodon/components/column_header/multicolumn_settings';
import {
  MenuItem,
  MenuItemCheckbox,
  MenuItemDivider,
} from '@/mastodon/components/menu';
import type { MenuItemCheckboxChangeHandler } from '@/mastodon/components/menu/items';
import { useHashtag } from '@/mastodon/hooks/useHashtag';
import { useIdentity } from '@/mastodon/identity_context';
import { useAppDispatch } from 'mastodon/store';

import { useColumnSettings } from '../../public_timeline/components/feed_column_settings';

export const HashtagColumnHeaderButtons: React.FC<{
  tagId: string;
  multiColumn?: boolean;
  columnId?: string;
  pinned: boolean;
  onPin: () => void;
  onMove: (dir: number) => void;
}> = ({ tagId, multiColumn, columnId, onPin, onMove }) => {
  const dispatch = useAppDispatch();
  const { signedIn } = useIdentity();

  const { tag, toggleFeature } = useHashtag(tagId);

  const columnSettings = useColumnSettings(columnId);
  const isLocalOnly = columnSettings.get('local') as boolean;
  const toggleIsLocalOnly = useCallback<MenuItemCheckboxChangeHandler>(
    ({ checked }) => {
      dispatch(changeColumnParams(columnId, ['local'], checked));
    },
    [columnId, dispatch],
  );

  const openAdvancedSettings = useCallback(() => {
    dispatch(
      openModal({
        modalType: 'HASHTAG_SETTINGS',
        modalProps: { columnId },
      }),
    );
  }, [columnId, dispatch]);

  if (!tag || !signedIn) {
    return null;
  }

  const pinned = !!columnId;

  return (
    <>
      {/* highlander: following hashtags is not available */}
      <ColumnSettingsMenu
        label={
          <FormattedMessage
            id='hashtag.options'
            defaultMessage='Hashtag options'
          />
        }
      >
        <MenuItem onClick={toggleFeature}>
          {tag.featuring ? (
            <FormattedMessage
              id='hashtag.unfeature'
              defaultMessage="Don't feature on profile"
            />
          ) : (
            <FormattedMessage
              id='hashtag.feature'
              defaultMessage='Feature on profile'
            />
          )}
        </MenuItem>
        {multiColumn && pinned && (
          <>
            <MenuItemDivider />
            <MenuItemCheckbox
              value='local'
              checked={isLocalOnly}
              onChange={toggleIsLocalOnly}
              keepMenuOpenOnClick
            >
              <FormattedMessage
                id='community.column_settings.local_only'
                defaultMessage='Local only'
              />
            </MenuItemCheckbox>
            <MenuItem onClick={openAdvancedSettings}>
              <FormattedMessage
                id='hashtags.add_more_tags'
                defaultMessage='Add more tags to this column…'
              />
            </MenuItem>
          </>
        )}
        {multiColumn && (
          <MultiColumnMenuItems
            withDivider
            pinned={pinned}
            onPin={onPin}
            onMove={onMove}
          />
        )}
      </ColumnSettingsMenu>
    </>
  );
};
