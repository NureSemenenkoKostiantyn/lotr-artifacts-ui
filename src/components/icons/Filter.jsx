import React from 'react';
import useTheme from 'misc/hooks/useTheme';

import SvgIcon from '../SvgIcon';

const Filter = ({
  color = 'default',
  size = 32,
}) => {
  const { theme } = useTheme();
  const actualColor = theme.icon.color[color] || color;
  return (
    <SvgIcon
      style={{
        height: `${size}px`,
        width: `${size}px`,
      }}
      viewBox="0 0 24 24"
    >
      <path
        fill={actualColor}
        d="M4 6v2h16V6H4zm3 7h10v-2H7v2zm3 5h4v-2h-4v2z"
      />
    </SvgIcon>
  );
};

export default Filter;