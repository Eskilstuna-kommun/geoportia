import { createElement, useState } from 'react';
import Form from '@rjsf/material-ui';
import validator from '@rjsf/validator-ajv8';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DropdownTextBoxWidget } from './DropdownTextBoxWidget';

const sourceChoices = [
  { id: 'Lantmäteriet', name: 'Lantmäteriet', description: 'Lantmäteriet' },
  { id: 'SCB', name: 'SCB', description: 'SCB' },
];

const TestForm = () => {
  const [formData, setFormData] = useState({
    source: 'Lantmäteriet',
    sourceText: '',
  });

  const updateMetadataFields = (updates: Record<string, unknown>) => {
    setFormData(current => ({ ...current, ...updates }));
  };

  return createElement(
    'div',
    null,
    createElement(
      Form,
      {
        schema: {
          type: 'object',
          properties: {
            source: {
              type: 'string',
              enum: sourceChoices.map(choice => choice.id),
            },
            sourceText: { type: 'string' },
          },
        },
        uiSchema: {
          source: {
            'ui:widget': 'DropdownTextBoxWidget',
            'ui:options': {
              valueFieldName: 'source',
              textFieldName: 'sourceText',
              selectLabel: 'Källa',
              textLabel: 'Källa (fritext)',
              choices: sourceChoices,
            },
          },
          sourceText: { 'ui:widget': 'hidden' },
        },
        widgets: { DropdownTextBoxWidget },
        validator,
        formData,
        formContext: { parentFormData: formData, updateMetadataFields },
        onChange: event => setFormData(event.formData),
      },
      createElement('div'),
    ),
    createElement(
      'output',
      { 'data-testid': 'form-data' },
      JSON.stringify(formData),
    ),
  );
};

describe('DropdownTextBoxWidget', () => {
  it('updates both source fields when a choice is selected and the text is edited', async () => {
    const user = userEvent.setup();
    render(createElement(TestForm));

    await user.click(screen.getByLabelText('Källa'));
    await user.click(await screen.findByRole('option', { name: 'SCB' }));

    const textBox = screen.getByRole('textbox', { name: 'Källa (fritext)' });
    expect(textBox).toHaveValue('SCB');
    expect(screen.getByTestId('form-data')).toHaveTextContent(
      '{"source":"SCB","sourceText":"SCB"}',
    );

    await user.clear(textBox);
    await user.type(textBox, 'Nationell statistik');

    expect(screen.getByTestId('form-data')).toHaveTextContent(
      '{"source":"SCB","sourceText":"Nationell statistik"}',
    );
  });
});
