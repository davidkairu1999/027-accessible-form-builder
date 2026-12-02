import { useState } from "react";
import { applyDraft, fieldDraft } from "./schema";
import type { Field, FieldDraft } from "./schema";
export default function FieldEditor({
  field,
  save,
}: {
  field: Field;
  save: (field: Field) => void;
}) {
  const [draft, setDraft] = useState(() => fieldDraft(field)),
    [error, setError] = useState("");
  const change = (updates: Partial<FieldDraft>) =>
    setDraft({ ...draft, ...updates });
  const hasBounds =
    field.type === "number" ||
    field.type === "text" ||
    field.type === "email" ||
    field.type === "textarea";
  return (
    <section className="inspector" aria-labelledby="properties-heading">
      <div className="panel-heading">
        <h2 id="properties-heading">Field settings</h2>
        <span className="type-label">{field.type}</span>
      </div>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const result = applyDraft(field, draft);
          if ("error" in result) setError(result.error);
          else {
            setError("");
            save(result.field);
          }
        }}
      >
        <label htmlFor="field-label">Field label</label>
        <input
          id="field-label"
          value={draft.label}
          maxLength={100}
          onChange={(e) => change({ label: e.target.value })}
          required
          aria-describedby={error ? "settings-error" : undefined}
          aria-invalid={!!error}
        />
        <label htmlFor="field-help">Help text</label>
        <textarea
          id="field-help"
          value={draft.help}
          maxLength={300}
          onChange={(e) => change({ help: e.target.value })}
          rows={3}
        />
        <label className="checkbox-label" htmlFor="field-required">
          <input
            id="field-required"
            type="checkbox"
            checked={draft.required}
            onChange={(e) => change({ required: e.target.checked })}
          />
          <span>Required field</span>
        </label>
        <p className="control-hint">Respondents must complete this field.</p>
        {hasBounds && (
          <fieldset>
            <legend>
              {field.type === "number" ? "Number range" : "Answer length"}
            </legend>
            <div className="bounds">
              <div>
                <label htmlFor="field-minimum">Minimum</label>
                <input
                  id="field-minimum"
                  type="number"
                  step={field.type === "number" ? "any" : 1}
                  min={field.type === "number" ? undefined : 0}
                  max={field.type === "number" ? undefined : 2000}
                  value={draft.minimum}
                  onChange={(e) => change({ minimum: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="field-maximum">Maximum</label>
                <input
                  id="field-maximum"
                  type="number"
                  step={field.type === "number" ? "any" : 1}
                  min={field.type === "number" ? undefined : 0}
                  max={field.type === "number" ? undefined : 2000}
                  value={draft.maximum}
                  onChange={(e) => change({ maximum: e.target.value })}
                />
              </div>
            </div>
            <p className="control-hint">Leave blank for no bound.</p>
          </fieldset>
        )}
        {field.type === "select" && (
          <>
            <label htmlFor="field-options">Options</label>
            <textarea
              id="field-options"
              rows={5}
              value={draft.options}
              onChange={(e) => change({ options: e.target.value })}
              aria-describedby="options-help"
            />
            <p id="options-help" className="control-hint">
              One option per line. Up to 25 unique options.
            </p>
          </>
        )}
        {error && (
          <p className="error" id="settings-error" role="alert">
            {error}
          </p>
        )}
        <button className="primary save-field" type="submit">
          Save field
        </button>
        <p className="control-hint">Changes apply when you save this field.</p>
      </form>
    </section>
  );
}
