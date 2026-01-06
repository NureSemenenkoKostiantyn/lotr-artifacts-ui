import React from 'react';
import useTheme from 'misc/hooks/useTheme';

import SvgIcon from '../SvgIcon';

const Edit = ({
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
        d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z"
      />
      <path
        fill={actualColor}
        d="M20.71 7.04a1.003 1.003 0 0 0 0-1.42l-2.34-2.34a1.003 1.003 0 0 0-1.42 0L14.13 4.1l3.75 3.75 2.83-2.81z"
      />
    </SvgIcon>
  );
};

export default Edit;