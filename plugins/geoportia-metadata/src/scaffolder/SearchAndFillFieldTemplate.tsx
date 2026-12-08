// SearchAndFillFieldTemplate.tsx

import type { FieldProps } from '@rjsf/utils';
import { TextField, FormControl, Select, MenuItem, InputLabel } from '@material-ui/core';
import React from 'react';

type SearchAndFillChoice = {
  id: string;
  name: string;
  description: string;
};

type SearchAndFillUiOptions = {
  choices?: SearchAndFillChoice[];
  valueFieldName?: string;
  textFieldName?: string;
  selectLabel?: string;
  textLabel?: string;
  rows?: number;
};

type SearchAndFillValue = {
  selectedOption?: string;
  text?: string;
};



export const SearchAndFillFieldTemplate = (props: FieldProps) => {
  const {
    idSchema,
    readonly,
    disabled,
    required,
    formData,
    onChange,
    uiSchema,
  } = props;
  const uiOptions = uiSchema?.['ui:options'] as
    | SearchAndFillUiOptions
    | undefined;
  const choices = uiOptions?.choices ?? [];
  const id = idSchema.$id;
  const source: SearchAndFillValue =
    formData && typeof formData === 'object' && !Array.isArray(formData)
      ? (formData as SearchAndFillValue)
      : {};

  return (
    <>
      <FormControl
        fullWidth
        variant="outlined"
        size="small"
        disabled={disabled || readonly}
      >
        <InputLabel id={`${id}-select-label`}>
          {uiOptions?.selectLabel ?? 'Select an option'}
        </InputLabel>
        <Select
          id={`${id}-select`}
          labelId={`${id}-select-label`}
          value={source.selectedOption ?? ''}
          onChange={event => {
            const selectedOption = String(event.target.value);
            const choice = choices.find(item => item.id === selectedOption);

            onChange({
              ...source,
              selectedOption,
              text: choice?.description ?? '',
            });
          }}
          label={uiOptions?.selectLabel ?? 'Select an option'}
        >
          {choices.map(choice => (
            <MenuItem key={choice.id} value={choice.id}>
              {choice.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <TextField
        id={id}
        fullWidth
        multiline
        minRows={uiOptions?.rows ?? 3}
        label={uiOptions?.textLabel ?? 'Description'}
        variant="outlined"
        margin="normal"
        required={required}
        disabled={disabled || readonly}
        value={source.text ?? '' }
        onChange={event => onChange({ ...source, text: event.target.value })}
      />
    </>
  );
};
