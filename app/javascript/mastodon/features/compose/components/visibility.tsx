import { useCallback } from 'react';

import { FormattedMessage } from 'react-intl';

import classNames from 'classnames';

import { changeComposeVisibility } from '@/mastodon/actions/compose_typed';
import type { StatusVisibility } from '@/mastodon/api_types/statuses';
import { Button, CaretIcon } from '@/mastodon/components/button';
import {
  Menu,
  MenuList,
  MenuTrigger,
  MenuItemGroup,
  MenuItemRadio,
} from '@/mastodon/components/menu';
import { Tooltip } from '@/mastodon/components/tooltip';
import { trendsEnabled } from '@/mastodon/initial_state';
import { useAppDispatch, useAppSelector } from '@/mastodon/store';

import classes from '../styles.module.scss';

import { selectComposePrivacy } from './selectors';

export const ComposeVisibility: React.FC<{ className?: string }> = ({
  className,
}) => {
  const privacy = useAppSelector(selectComposePrivacy);
  const isEditing = useAppSelector((state) => !!state.compose.get('id'));

  if (privacy === 'direct') {
    return (
      <div className={classNames(className, classes.toolbarMessage)}>
        <FormattedMessage
          id='compose.privacy.direct.hint'
          defaultMessage='Visible to mentions, including people you reply to. Not encrypted.'
        />
      </div>
    );
  }

  if (isEditing) {
    return (
      <div className={className}>
        <Tooltip
          renderTextWhenClosed
          text={
            <FormattedMessage
              id='compose.privacy.editing'
              defaultMessage='Visibility can’t be edited after a post has been published.'
            />
          }
        >
          {({ getTooltipProps, tooltipId }) => (
            <Button
              {...getTooltipProps()}
              size='sm'
              aria-disabled
              aria-describedby={tooltipId}
            >
              <ComposeVisibilityButtonText privacy={privacy} />
            </Button>
          )}
        </Tooltip>
      </div>
    );
  }

  return (
    <div className={className}>
      <Menu>
        <MenuTrigger as={Button} size='sm' trailingIcon={CaretIcon}>
          <ComposeVisibilityButtonText privacy={privacy} />
        </MenuTrigger>

        <ComposeVisibilityMenu />
      </Menu>
    </div>
  );
};

export const ComposeVisibilityButtonText: React.FC<{
  privacy: StatusVisibility;
}> = ({ privacy }) => {
  if (privacy === 'public') {
    return (
      <FormattedMessage id='privacy.public.short' defaultMessage='Public' />
    );
  } else if (privacy === 'unlisted') {
    // highlander: shown as "Quiet public", as on 4.7
    return (
      <FormattedMessage
        id='privacy.unlisted.short'
        defaultMessage='Quiet public'
      />
    );
  } else if (privacy === 'private') {
    return (
      <FormattedMessage
        id='compose.privacy.followers'
        defaultMessage='Followers (+ mentions)'
      />
    );
  }

  return '-';
};

// highlander: posts can only be Public or Quiet public ("unlisted"); the
// followers-only and private message options are not available.
const ComposeVisibilityMenu: React.FC = () => {
  const privacy = useAppSelector(selectComposePrivacy);

  const dispatch = useAppDispatch();
  const handlePrivacyChange = useCallback(
    ({ value }: { value: string }) => {
      if (value === 'public' || value === 'unlisted') {
        dispatch(changeComposeVisibility(value));
      }
    },
    [dispatch],
  );

  return (
    <MenuList placement='bottom-start' offset={4} maxWidth={280}>
      <MenuItemGroup
        label={
          <FormattedMessage
            id='compose.visibility.title'
            defaultMessage='Visibility'
          />
        }
      >
        <MenuItemRadio
          name='visibility'
          value='public'
          checked={privacy === 'public'}
          onChange={handlePrivacyChange}
          description={
            <FormattedMessage
              id='compose.privacy.public.hint'
              defaultMessage='Anyone on and off The Highlander'
            />
          }
        >
          <FormattedMessage id='privacy.public.short' defaultMessage='Public' />
        </MenuItemRadio>

        <MenuItemRadio
          name='visibility'
          value='unlisted'
          checked={privacy !== 'public'}
          onChange={handlePrivacyChange}
          description={
            trendsEnabled ? (
              <FormattedMessage
                id='compose.privacy.quiet_public.hint'
                defaultMessage='Hidden from The Highlander search results, trending, and public timelines'
              />
            ) : (
              <FormattedMessage
                id='compose.privacy.quiet_public.hint_no_trends'
                defaultMessage='Hidden from The Highlander search results and public timelines'
              />
            )
          }
        >
          <FormattedMessage
            id='privacy.unlisted.short'
            defaultMessage='Quiet public'
          />
        </MenuItemRadio>
      </MenuItemGroup>
    </MenuList>
  );
};
