import preview from '../../.storybook/preview';
import { Field, FieldRow, Input, Select } from './field';

const meta = preview.meta({
  title: 'UI/Field',
  component: Field,
  tags: ['autodocs'],
  args: { label: 'Name', children: <Input name="name" placeholder="Streaming" /> },
  decorators: [
    (Story) => (
      <div className="max-w-xs">
        <Story />
      </div>
    ),
  ],
});

export const TextInput = meta.story({});

export const DateInput = meta.story({
  args: {
    label: 'First billing date',
    children: <Input name="startDate" type="date" defaultValue="2026-12-12" />,
  },
});

export const WithSelect = meta.story({
  args: {
    label: 'Unit',
    children: (
      <Select name="unit" defaultValue="month">
        <option value="week">week(s)</option>
        <option value="month">month(s)</option>
      </Select>
    ),
  },
});

export const MultipleControls = meta.story({
  args: {
    label: 'Every',
    children: (
      <FieldRow>
        <Input name="interval" type="number" defaultValue="1" aria-label="Interval" />
        <Select name="unit" defaultValue="month" aria-label="Unit">
          <option value="week">week(s)</option>
          <option value="month">month(s)</option>
        </Select>
      </FieldRow>
    ),
  },
});
