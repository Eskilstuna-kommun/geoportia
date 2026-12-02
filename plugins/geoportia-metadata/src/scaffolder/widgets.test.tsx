import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import Form from '@rjsf/material-ui';
import validator from '@rjsf/validator-ajv8';
import { customWidgets } from './widgets';

describe('numeric text input validation', () => {
  it('rejects non-numeric input and more than two decimal places', () => {
    const onChange = jest.fn();

    render(
      <Form
        schema={{ type: 'number', multipleOf: 0.01 }}
        validator={validator}
        widgets={customWidgets}
        formData={1.23}
        onChange={onChange}
      >
        <></>
      </Form>,
    );

    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '1.234' } });
    expect(input).toHaveValue('1.23');
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: '1x' } });
    expect(input).toHaveValue('1.23');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('converts a decimal comma to a number', () => {
    const onChange = jest.fn();

    render(
      <Form
        schema={{ type: 'number', multipleOf: 0.01 }}
        validator={validator}
        widgets={customWidgets}
        formData={1}
        onChange={onChange}
      >
        <></>
      </Form>,
    );

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '1,25' } });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ formData: 1.25 }),
      expect.anything(),
    );
  });

  it('preserves commas in regular text fields', () => {
    const onChange = jest.fn();

    render(
      <Form
        schema={{ type: 'string' }}
        validator={validator}
        widgets={customWidgets}
        formData="north,east"
        onChange={onChange}
      >
        <></>
      </Form>,
    );

    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'north,east,altitude' } });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ formData: 'north,east,altitude' }),
      expect.anything(),
    );
  });
});
