import { FormattedMessage } from 'react-intl';

import { NavLink } from 'react-router-dom';

import {
  statusPageUrl,
  termsOfServiceEnabled,
  profile_directory as canViewProfileDirectory,
  title,
  domain,
} from '@/mastodon/initial_state';

import classes from './footer_links.module.scss';

export const FooterLinks: React.FC<{
  multiColumn?: boolean;
}> = ({ multiColumn }) => {
  const multiColumnLinkAttrs = multiColumn
    ? {
        target: '_blank',
      }
    : undefined;

  // highlander: the Mastodon links section (source code, apps, help,
  // feedback, version) is removed, matching the legacy footer
  return (
    <div className={classes.root}>
      <section>
        <h2 className={classes.heading}>{title ?? domain}</h2>
        <ul className={classes.list}>
          <li>
            <NavLink to='/about' {...multiColumnLinkAttrs}>
              <FormattedMessage
                id='footer.about_this_server'
                defaultMessage='About'
              />
            </NavLink>
          </li>
          {termsOfServiceEnabled && (
            <li>
              <NavLink
                to='/terms-of-service'
                rel='terms-of-service'
                {...multiColumnLinkAttrs}
              >
                <FormattedMessage
                  id='footer.terms_of_service_short'
                  defaultMessage='Terms'
                />
              </NavLink>
            </li>
          )}
          <li>
            <NavLink
              to='/privacy-policy'
              rel='privacy-policy'
              {...multiColumnLinkAttrs}
            >
              <FormattedMessage
                id='footer.privacy_policy_short'
                defaultMessage='Privacy'
              />
            </NavLink>
          </li>
          {statusPageUrl && (
            <li>
              <a href={statusPageUrl} target='_blank' rel='noopener'>
                <FormattedMessage id='footer.status' defaultMessage='Status' />
              </a>
            </li>
          )}
          <li>
            <NavLink to='/keyboard-shortcuts'>
              <FormattedMessage
                id='footer.keyboard_shortcuts'
                defaultMessage='Keyboard shortcuts'
              />
            </NavLink>
          </li>
          {canViewProfileDirectory && (
            <li>
              <NavLink to='/directory'>
                <FormattedMessage
                  id='footer.directory_short'
                  defaultMessage='Directory'
                />
              </NavLink>
            </li>
          )}
        </ul>
      </section>
    </div>
  );
};
