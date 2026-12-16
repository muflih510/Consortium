import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import type { RegistrationField, RegistrationFieldType } from '../../types';
import { OPTIONAL_FIELD_PRESETS } from '../../utils/defaults';
import { slugify } from '../../utils/format';

interface RegistrationFieldBuilderProps {
  fields: RegistrationField[];
  onChange: (fields: RegistrationField[]) => void;
}

const FIELD_TYPES: Array<{ value: RegistrationFieldType; label: string }> = [
  { value: 'text', label: 'Text Input' },
  { value: 'number', label: 'Number Input' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'textarea', label: 'Textarea' },
  { value: 'dropdown', label: 'Dropdown' },
  { value: 'radio', label: 'Radio Options' },
];

export function RegistrationFieldBuilder({ fields, onChange }: RegistrationFieldBuilderProps) {
  const [newLabel, setNewLabel] = useState('');
  const [newType, setNewType] = useState<RegistrationFieldType>('text');
  const [newPlaceholder, setNewPlaceholder] = useState('');
  const [newOptions, setNewOptions] = useState('');
  const [newRequired, setNewRequired] = useState(false);

  const addCustomField = () => {
    const label = newLabel.trim();
    if (!label) return;
    const baseName = slugify(label).replace(/-/g, '_') || `field_${Date.now()}`;
    const uniqueName = fields.some((f) => f.name === baseName)
      ? `${baseName}_${Math.random().toString(36).slice(2, 5)}`
      : baseName;

    const parsedOptions =
      newType === 'dropdown' || newType === 'radio'
        ? newOptions
            .split(',')
            .map((o) => o.trim())
            .filter(Boolean)
        : undefined;

    const next: RegistrationField = {
      id: `field-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: uniqueName,
      label,
      type: newType,
      placeholder: newPlaceholder.trim(),
      required: newRequired,
      options: parsedOptions && parsedOptions.length > 0 ? parsedOptions : undefined,
    };

    onChange([...fields, next]);
    setNewLabel('');
    setNewPlaceholder('');
    setNewOptions('');
    setNewRequired(false);
  };

  const addPreset = (preset: (typeof OPTIONAL_FIELD_PRESETS)[number]) => {
    if (fields.some((f) => f.name === preset.name)) return;
    onChange([
      ...fields,
      {
        ...preset,
        id: `field-${Date.now()}-${preset.name}`,
      },
    ]);
  };

  const updateField = (id: string, patch: Partial<RegistrationField>) => {
    onChange(fields.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  };

  const removeField = (id: string) => {
    onChange(fields.filter((f) => f.id !== id));
  };

  const moveField = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= fields.length) return;
    const copy = [...fields];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onChange(copy);
  };

  return (
    <div className="space-y-6">
      {/* Quick Presets */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-blue">
          Quick-Add Standard Optional Fields
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {OPTIONAL_FIELD_PRESETS.map((preset) => {
            const exists = fields.some((f) => f.name === preset.name);
            return (
              <button
                key={preset.name}
                type="button"
                disabled={exists}
                onClick={() => addPreset(preset)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                  exists
                    ? 'cursor-not-allowed border-light-grey/10 bg-surface text-soft-grey/40'
                    : 'border-muted-blue/45 bg-surface text-light-grey hover:border-muted-blue hover:bg-muted-blue hover:text-[#EAEAEA]'
                }`}
              >
                <Plus className="h-3 w-3" />
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Configured Fields List */}
      <div className="space-y-3">
        {fields.map((field, index) => (
          <div
            key={field.id}
            className="rounded-xl border border-muted-blue/25 bg-surface p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono-num rounded bg-muted-blue px-2 py-0.5 text-[10px] font-semibold uppercase text-[#EAEAEA]">
                  {field.type}
                </span>
                <span className="text-sm font-semibold text-light-grey">{field.label}</span>
                {field.isCore && (
                  <span className="rounded-full border border-muted-blue/30 bg-card px-2 py-0.5 text-[10px] font-medium text-soft-grey">
                    Default Field
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-muted-blue/30 bg-card px-3 py-1 text-xs font-medium text-light-grey">
                  <input
                    type="checkbox"
                    checked={field.required}
                    onChange={(e) => updateField(field.id, { required: e.target.checked })}
                    className="accent-[#AB332E]"
                  />
                  Required
                </label>

                <button
                  type="button"
                  onClick={() => moveField(index, -1)}
                  disabled={index === 0}
                  className="rounded-lg border border-muted-blue/25 bg-card p-1.5 text-light-grey disabled:opacity-35"
                  aria-label="Move field up"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveField(index, 1)}
                  disabled={index === fields.length - 1}
                  className="rounded-lg border border-muted-blue/25 bg-card p-1.5 text-light-grey disabled:opacity-35"
                  aria-label="Move field down"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removeField(field.id)}
                  className="rounded-lg border border-brick-red/40 bg-brick-red/15 p-1.5 text-brick-red hover:bg-brick-red hover:text-light-grey"
                  aria-label="Remove field"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-[11px] font-medium text-soft-grey">Field Label</label>
                <input
                  type="text"
                  value={field.label}
                  onChange={(e) => updateField(field.id, { label: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-muted-blue/30 bg-canvas px-3 py-1.5 text-xs text-light-grey"
                />
              </div>

              {field.type === 'dropdown' || field.type === 'radio' ? (
                <div>
                  <label className="text-[11px] font-medium text-soft-grey">
                    Options (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={(field.options || []).join(', ')}
                    onChange={(e) =>
                      updateField(field.id, {
                        options: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-muted-blue/30 bg-canvas px-3 py-1.5 text-xs text-light-grey"
                  />
                </div>
              ) : (
                <div>
                  <label className="text-[11px] font-medium text-soft-grey">
                    Placeholder Hint
                  </label>
                  <input
                    type="text"
                    value={field.placeholder || ''}
                    onChange={(e) => updateField(field.id, { placeholder: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-muted-blue/30 bg-canvas px-3 py-1.5 text-xs text-light-grey"
                  />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add Custom Field Form */}
      <div className="rounded-xl border border-dashed border-muted-blue/35 bg-surface p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-blue">
          Add Custom Field
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <input
              type="text"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="Field Label (e.g., T-Shirt Size)"
              className="w-full rounded-lg border border-muted-blue/35 bg-canvas px-3 py-2 text-xs text-light-grey placeholder:text-soft-grey/45"
            />
          </div>
          <div className="sm:col-span-3">
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as RegistrationFieldType)}
              className="w-full rounded-lg border border-muted-blue/35 bg-canvas px-3 py-2 text-xs text-light-grey"
            >
              {FIELD_TYPES.map((ft) => (
                <option key={ft.value} value={ft.value}>
                  {ft.label}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-3">
            {newType === 'dropdown' || newType === 'radio' ? (
              <input
                type="text"
                value={newOptions}
                onChange={(e) => setNewOptions(e.target.value)}
                placeholder="Options: S, M, L, XL"
                className="w-full rounded-lg border border-muted-blue/35 bg-canvas px-3 py-2 text-xs text-light-grey placeholder:text-soft-grey/45"
              />
            ) : (
              <input
                type="text"
                value={newPlaceholder}
                onChange={(e) => setNewPlaceholder(e.target.value)}
                placeholder="Optional placeholder"
                className="w-full rounded-lg border border-muted-blue/35 bg-canvas px-3 py-2 text-xs text-light-grey placeholder:text-soft-grey/45"
              />
            )}
          </div>
          <div className="flex items-center justify-between gap-2 sm:col-span-2">
            <label className="inline-flex items-center gap-1 text-xs text-light-grey">
              <input
                type="checkbox"
                checked={newRequired}
                onChange={(e) => setNewRequired(e.target.checked)}
                className="accent-[#AB332E]"
              />
              Req
            </label>
            <button
              type="button"
              onClick={addCustomField}
              className="inline-flex items-center gap-1 rounded-lg bg-brick-red px-3 py-2 text-xs font-semibold text-light-grey hover:bg-brick-red-hover"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
