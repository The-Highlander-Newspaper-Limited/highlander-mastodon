import type React from 'react';

import classNames from 'classnames';

import IconLogoSvg from '@/images/logo-symbol-icon.svg?react';
import WordmarkLogoSvg from '@/images/logo-symbol-wordmark.svg?react';
import logo from '@/images/logo.svg';

// highlander: the Highlander logo replaces Mastodon's in every variant
export const WordmarkLogo: React.FC = () => (
  <WordmarkLogoSvg
    viewBox='0 0 160 160'
    className='logo logo--wordmark'
    role='img'
    aria-label='The Highlander'
  />
);

export const IconLogo: React.FC<React.ComponentPropsWithRef<'svg'>> = ({
  className,
  role = 'img',
  ...otherProps
}) => (
  <IconLogoSvg
    viewBox='0 0 160 160'
    className={classNames('logo logo--icon', className)}
    role={role}
    aria-label={role !== 'presentation' ? 'The Highlander' : undefined}
    {...otherProps}
  />
);

export const SymbolLogo: React.FC = () => (
  <img src={logo} alt='The Highlander' className='logo logo--icon' />
);
