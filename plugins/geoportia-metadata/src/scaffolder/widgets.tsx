import React from 'react';
import { TextField, FormControl, Select, MenuItem, Checkbox, ListItemText, Chip, Box } from '@material-ui/core';
import type { WidgetProps, EnumOptionsType } from '@rjsf/utils';
import { makeStyles } from '@material-ui/core/styles';
import { DatasetSelectWithModal } from './DatasetSelectWithModal';
import { DatabaseSelectWidget } from './DatabaseSelectWidget';
import { UserSearchWidget } from './UserSearchWidget';
import { TableSelectWidget } from './TableSelectWidget';

const useMultiSelectStyles = makeStyles((theme) => ({
  chips: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: theme.spacing(0.5),
  },
  chip: {
    maxWidth: '100%',
  },
  menuItem: {
    whiteSpace: 'normal',
    wordBreak: 'break-word',
  },
}));

export const FullWidthTextWidget = (props: WidgetProps) => {
  const { id, readonly, disabled, value, onChange, onBlur, onFocus, uiSchema, schema } = props;
  const rows = uiSchema?.['ui:options']?.rows as number | undefined;
  const multiline = rows !== undefined && rows > 1;
  const hasHundredthsStep = schema.type === 'number' && schema.multipleOf === 0.01;

  return (
    <TextField
      id={id}
      type={hasHundredthsStep ? 'text' : undefined}
      inputProps={hasHundredthsStep ? { inputMode: 'decimal' } : undefined}
      disabled={disabled || readonly}
      value={value ?? ''}
      onChange={event => {
        const nextValue = event.target.value;
        if (hasHundredthsStep && !/^[+-]?\d*(?:[.,]\d{0,2})?$/.test(nextValue)) {
          return;
        }
        const valueToSend = hasHundredthsStep ? nextValue.replace(',', '.') : nextValue;
        onChange(valueToSend === '' ? undefined : valueToSend);
      }}
      onBlur={(e) => onBlur && onBlur(id, e.target.value)}
      onFocus={(e) => onFocus && onFocus(id, e.target.value)}
      fullWidth
      multiline={multiline}
      minRows={rows}
      variant="outlined"
      size="small"
    />
  );
};

export const CharacterCountTextareaWidget = (props: WidgetProps) => {
  const {
    id,
    readonly,
    disabled,
    value,
    onChange,
    onBlur,
    onFocus,
    schema,
    uiSchema,
  } = props;
  const textValue = typeof value === 'string' ? value : '';
  const maxLength = schema.maxLength;
  const rows = uiSchema?.['ui:options']?.rows as number | undefined;

  return (
    <TextField
      id={id}
      disabled={disabled || readonly}
      value={textValue}
      onChange={event => onChange(event.target.value === '' ? undefined : event.target.value)}
      onBlur={event => onBlur && onBlur(id, event.target.value)}
      onFocus={event => onFocus && onFocus(id, event.target.value)}
      inputProps={maxLength !== undefined ? { maxLength } : undefined}
      helperText={maxLength !== undefined ? `${textValue.length} / ${maxLength} tecken` : undefined}
      fullWidth
      multiline
      minRows={rows ?? 4}
      variant="outlined"
      size="small"
    />
  );
};

export const FullWidthSelectWidget = (props: WidgetProps) => {
  const { id, readonly, disabled, value, onChange, options } = props;
  const enumOptions = options.enumOptions || [];

  return (
    <FormControl fullWidth variant="outlined" size="small" disabled={disabled || readonly}>
      <Select
        id={id}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        displayEmpty
      >
        {enumOptions.map((opt: EnumOptionsType) => (
          <MenuItem key={String(opt.value)} value={opt.value}>
            {opt.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

export const MultiSelectWidget = (props: WidgetProps) => {
  const classes = useMultiSelectStyles();
  const { id, readonly, disabled, value, onChange, options, placeholder } = props;
  const enumOptions = (options.enumOptions || []) as EnumOptionsType[];
  const selectedValues = Array.isArray(value) ? value : [];

  // Create a map for quick lookup of labels
  const labelMap = new Map<string, string>();
  enumOptions.forEach((opt) => {
    labelMap.set(String(opt.value), String(opt.label));
  });

  // Get short label (text before " - ")
  const getShortLabel = (label: string) => {
    const dashIndex = label.indexOf(' - ');
    return dashIndex > 0 ? label.substring(0, dashIndex) : label;
  };

  return (
    <FormControl fullWidth variant="outlined" size="small" disabled={disabled || readonly}>
      <Select
        id={id}
        multiple
        value={selectedValues}
        onChange={(e) => onChange(e.target.value as string[])}
        displayEmpty
        renderValue={(selected) => {
          const selectedArray = selected as string[];
          if (selectedArray.length === 0) {
            return <em>{placeholder || 'Välj...'}</em>;
          }
          return (
            <Box className={classes.chips}>
              {selectedArray.map((val) => (
                <Chip
                  key={val}
                  label={getShortLabel(labelMap.get(val) || val)}
                  size="small"
                  className={classes.chip}
                />
              ))}
            </Box>
          );
        }}
        MenuProps={{
          PaperProps: {
            style: {
              maxHeight: 400,
            },
          },
          anchorOrigin: {
            vertical: 'bottom',
            horizontal: 'left',
          },
          transformOrigin: {
            vertical: 'top',
            horizontal: 'left',
          },
          getContentAnchorEl: null,
        }}
      >
        {enumOptions.map((opt: EnumOptionsType) => (
          <MenuItem key={String(opt.value)} value={opt.value} className={classes.menuItem}>
            <Checkbox checked={selectedValues.includes(opt.value as string)} />
            <ListItemText primary={opt.label} />
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

export const customWidgets = {
  TextWidget: FullWidthTextWidget,
  TextareaWidget: FullWidthTextWidget,
  CharacterCountTextareaWidget: CharacterCountTextareaWidget,
  SelectWidget: FullWidthSelectWidget,
  MultiSelectWidget: MultiSelectWidget,
  DatasetSelectWidget: DatasetSelectWithModal,
  DatabaseSelectWidget: DatabaseSelectWidget,
  UserSearchWidget: UserSearchWidget,
  TableSelectWidget: TableSelectWidget,
};
