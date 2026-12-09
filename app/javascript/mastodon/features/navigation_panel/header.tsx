import { useCallback, useEffect, useRef } from 'react';

import { FormattedMessage } from 'react-intl';

import classNames from 'classnames';
import { Link } from 'react-router-dom';

import {
  CaretLineLeftIcon,
  CaretLineRightIcon,
  PenNibIcon,
} from '@phosphor-icons/react';

import { Button, IconButton } from '@/mastodon/components/button';
import { WordmarkLogo } from '@/mastodon/components/logo';
import { useIdentity } from '@/mastodon/identity_context';
import { canPost } from '@/mastodon/permissions';
import { openNewComposer } from '@/mastodon/reducers/slices/composer';
import { closeMobileMenu } from '@/mastodon/reducers/slices/navigation';
import { useAppDispatch } from '@/mastodon/store';

import { getNavigationSkipLinkId } from '../ui/components/skip_links';

import classes from './header.module.scss';
import { MiniNav } from './mini_nav';

export const NavigationHeader: React.FC<{
  siteName?: string;
  multiColumn?: boolean;
  isStuck: boolean;
  mode: 'slide-out' | 'static';
  onToggleCollapsed?: () => void;
  shouldFocusToggleButtonRef?: React.RefObject<boolean>;
}> = ({
  siteName,
  multiColumn,
  isStuck,
  mode,
  onToggleCollapsed,
  shouldFocusToggleButtonRef,
}) => {
  const { signedIn, permissions } = useIdentity();
  const dispatch = useAppDispatch();

  const openComposer = useCallback(() => {
    dispatch(closeMobileMenu());
    dispatch(openNewComposer({ type: 'post' }));
  }, [dispatch]);

  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (shouldFocusToggleButtonRef?.current) {
      toggleButtonRef.current?.focus();
      shouldFocusToggleButtonRef.current = false;
    }
  }, [shouldFocusToggleButtonRef]);

  return (
    <header className={classes.root} data-stuck={isStuck}>
      <div className={classes.logoLockupWrapper}>
        <LogoLockup siteName={siteName} />
        {signedIn && mode === 'static' && (
          <IconButton
            icon={multiColumn ? CaretLineLeftIcon : CaretLineRightIcon}
            size='sm'
            tooltipPlacement='bottom'
            onClick={onToggleCollapsed}
            className='rtl-flip'
            ref={toggleButtonRef}
          >
            <FormattedMessage
              id='navigation_bar.minimize'
              defaultMessage='Minimize Menu'
            />
          </IconButton>
        )}
      </div>

      {signedIn && mode === 'static' && (
        <>
          <MiniNav />

          {canPost(permissions) && (
            <Button
              leadingIcon={PenNibIcon}
              onClick={openComposer}
              variant='solid'
              color='accent'
              size='md'
              className={classes.newPostButton}
            >
              <FormattedMessage
                id='tabs_bar.publish'
                defaultMessage='New Post'
              />
            </Button>
          )}
        </>
      )}
    </header>
  );
};

// highlander: the navigation shows only the Highlander "Hi" logo, as it did
// before 5.0 (no site name, no "powered by Mastodon" line)
export const LogoLockup: React.FC<{
  siteName?: string;
  className?: string;
}> = ({ className }) => {
  return (
    <Link
      to='/'
      className={classNames(classes.lockupLink, className)}
      id={getNavigationSkipLinkId()}
    >
      <WordmarkLogo />
    </Link>
  );
};
