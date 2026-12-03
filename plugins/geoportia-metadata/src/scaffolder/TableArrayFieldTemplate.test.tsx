import { useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import Form from '@rjsf/material-ui';
import validator from '@rjsf/validator-ajv8';
import { customWidgets } from './widgets';
import { TableArrayFieldTemplate } from './TableArrayFieldTemplate';

describe('TableArrayFieldTemplate', () => {
  it('saves a nested array item from the dialog', async () => {
    const schema = {
      type: 'object',
      properties: {
        raster: {
          type: 'object',
          properties: {
            bands: {
              type: 'array',
              items: {
                type: 'object',
                required: ['bandType', 'wavelengthInterval'],
                properties: {
                  bandType: {
                    type: 'string',
                    title: 'Bandtyp',
                    enum: ['Red', 'Green'],
                  },
                  wavelengthInterval: {
                    type: 'string',
                    title: 'Våglängdsintervall',
                  },
                },
              },
            },
          },
        },
      },
    };
    const formChanges: unknown[] = [];
    const FormHarness = () => {
      const [formData, setFormData] = useState({
        raster: { bands: [] as Array<Record<string, string>> },
      });

      return (
        <Form
          schema={schema}
          validator={validator}
          widgets={customWidgets}
          templates={{ ArrayFieldTemplate: TableArrayFieldTemplate }}
          uiSchema={{
            raster: {
              bands: {
                'ui:options': { addButtonText: 'Lägg till band' },
              },
            },
          }}
          formData={formData}
          onChange={data => {
            formChanges.push(data.formData);
            setFormData(data.formData);
          }}
        >
          <></>
        </Form>
      );
    };

    render(<FormHarness />);

    fireEvent.click(screen.getByText('Lägg till band'));
    fireEvent.mouseDown(document.getElementById('table-item-edit_bandType')!);
    fireEvent.click(screen.getByRole('option', { name: 'Red' }));
    fireEvent.change(document.getElementById('table-item-edit_wavelengthInterval')!, {
      target: { value: '620-750 nm' },
    });

    expect(screen.getByText('Spara').closest('button')).toBeEnabled();
    fireEvent.click(screen.getByText('Spara'));

    await waitFor(() => {
      expect(formChanges).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            raster: expect.objectContaining({
              bands: expect.arrayContaining([
                expect.objectContaining({ bandType: 'Red', wavelengthInterval: '620-750 nm' }),
              ]),
            }),
          }),
        ]),
      );
      expect(screen.getByText('Red')).toBeInTheDocument();
      expect(screen.getByText('620-750 nm')).toBeInTheDocument();
    });
  });
});
