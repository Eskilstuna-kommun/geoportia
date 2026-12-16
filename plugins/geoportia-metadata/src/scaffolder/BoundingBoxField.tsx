import * as React from 'react';
import type { ChangeEvent } from 'react';
import { Box, Grid, MenuItem, TextField } from '@material-ui/core';
import type { FieldProps, RJSFSchema, UIOptionsType } from '@rjsf/utils';

interface BoundingBoxCoordinates {
  west: number;
  south: number;
  east: number;
  north: number;
}

interface BoundingBoxValue extends Partial<BoundingBoxCoordinates> {
  boundingboxtyp?: string;
}

type BoundingBoxUiOptions = UIOptionsType & {
  coordinateDefinitions: Record<string, BoundingBoxCoordinates>;
  placeholderValue: string;
};

const coordinateFields: Array<{
  key: keyof BoundingBoxCoordinates;
  label: string;
}> = [
  { key: 'west', label: 'Västligaste koordinat' },
  { key: 'south', label: 'Södra koordinat' },
  { key: 'east', label: 'Östra koordinat' },
  { key: 'north', label: 'Nordligaste koordinat' },
];

const getBoundingBoxTypes = (schema: RJSFSchema): string[] => {
  const typeSchema = schema.properties?.boundingboxtyp;
  if (
    !typeSchema ||
    typeof typeSchema !== 'object' ||
    Array.isArray(typeSchema) ||
    !Array.isArray(typeSchema.enum)
  ) {
    throw new Error(
      'BoundingBoxField requires properties.boundingboxtyp.enum',
    );
  }

  const types = typeSchema.enum.filter(
    (value): value is string => typeof value === 'string',
  );
  if (types.length !== typeSchema.enum.length || types.length === 0) {
    throw new Error(
      'BoundingBoxField requires at least one string bounding box type',
    );
  }

  return types;
};

export const BoundingBoxField = (props: FieldProps<BoundingBoxValue>) => {
  const { formData, onChange, schema, uiSchema, rawErrors, disabled, readonly } =
    props;
  const uiOptions = uiSchema?.['ui:options'] as
    | BoundingBoxUiOptions
    | undefined;
  const boundingBoxTypes = getBoundingBoxTypes(schema);
  if (!uiOptions?.placeholderValue || !uiOptions.coordinateDefinitions) {
    throw new Error(
      'BoundingBoxField requires placeholderValue and coordinateDefinitions',
    );
  }

  const selectedType =
    formData?.boundingboxtyp ?? uiOptions.placeholderValue;
  const coordinates = uiOptions.coordinateDefinitions[selectedType];
  const errorMessage = rawErrors?.join(', ');

  const handleTypeChange = (
    event: ChangeEvent<{ value: unknown }>,
  ) => {
    const nextType = boundingBoxTypes.find(
      type => type === event.target.value,
    );
    if (!nextType) return;

    onChange({
      boundingboxtyp: nextType,
      ...(uiOptions.coordinateDefinitions[nextType] ?? {}),
    });
  };

  return (
    <Box>
      <TextField
        select
        fullWidth
        label={schema.properties?.boundingboxtyp?.title ?? "Typ av bounding box"}
        variant="outlined"
        value={selectedType}
        onChange={handleTypeChange}
        disabled={disabled || readonly}
        error={Boolean(errorMessage)}
        helperText={errorMessage}
      >
        {boundingBoxTypes.map(type => (
          <MenuItem key={type} value={type}>
            {type}
          </MenuItem>
        ))}
      </TextField>
      {coordinates && (
        <Grid container spacing={2} style={{ marginTop: 4 }}>
          {coordinateFields.map(({ key, label }) => (
            <Grid item xs={12} sm={6} key={key}>
              <TextField
                fullWidth
                label={schema.properties?.[key]?.title ?? label}
                type="number"
                variant="outlined"
                value={coordinates[key]}
                InputProps={{ readOnly: true }}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};
