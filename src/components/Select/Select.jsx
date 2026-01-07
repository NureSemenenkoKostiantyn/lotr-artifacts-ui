import React from 'react';
import SelectMui from '@mui/material/Select';
import useTheme from 'misc/hooks/useTheme';

const variants = {
  standard: 'standard',
  outlined: 'outlined',
};

const sizes = {
  medium: 'medium',
  small: 'small',
};

const Select = ({
  colorVariant = 'primary',
  isError = false,
  disabled = false,
  disableUnderline = true,
  children,
  fullHeight = true,
  fullWidth = false,
  multiple = false,
  onChange,
  renderValue,
  size = sizes.medium,
  value,
  variant = variants.standard,
}) => {

  const { theme } = useTheme();

  return (
    <SelectMui
      disabled={disabled}
      disableUnderline={disableUnderline}
      fullWidth={fullWidth}
      MenuProps={{
        PaperProps: {
          sx: { maxHeight: fullHeight ? '100%' : '300px' },
        },
      }}
      multiple={multiple}
      onChange={onChange}
      renderValue={renderValue}
      sx={{
        '& .MuiInput-root:before': { display: 'none' },
        '& .MuiInput-root:after': { display: 'none' },

        '& .MuiInput-underline': {
          borderBottom: `1px solid ${isError ? theme.colors.text.error : theme.input.color[colorVariant].border}`,
          marginTop: `${theme.spacing(1.5)}px`,
        },

        '& .MuiInput-root:hover:not(.Mui-disabled)': {
          marginBottom: '-0.5px !important',
          borderBottom: `2px solid ${isError ? theme.colors.text.error : theme.input.color[colorVariant].border}`,
        },

        '.MuiSelect-select': {
          alignItems: 'center',
          display: 'flex',
        },
      }}
      size={size}
      value={value}
      variant={variant}
    >
      {children}
    </SelectMui>
  );
};

export default Select;
