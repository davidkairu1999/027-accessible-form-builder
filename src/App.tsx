import { useRef, useState } from "react";
import FieldEditor from "./FieldEditor";
import Preview from "./Preview";
import {
  createField,
  fieldTypes,
  loadDefinition,
  MAX_FIELDS,
  moveField,
  saveDefinition,
} from "./schema";
import type { Field } from "./schema";
const icons = {
  text: "T",
  email: "@",
  number: "#",
  select: "≡",
  checkbox: "✓",
  textarea: "¶",
};
const names = {
  text: "Short text",
  email: "Email",
  number: "Number",
  select: "Select",
  checkbox: "Checkbox",
  textarea: "Long text",
};
function initialDefinition() {
  try {
    return loadDefinition(window.localStorage);
  } catch {
    return {
      fields: [],
      blocked: true,
      error:
        "Browser storage is unavailable. Form changes stay in this tab only.",
    };
  }
}
export default function App() {
  const [initial] = useState(initialDefinition),
    [fields, setFields] = useState(initial.fields),
    [selected, setSelected] = useState<string | null>(
      initial.fields[0]?.id ?? null,
    ),
    [storageError, setStorageError] = useState<string | null>(initial.error),
    [announcement, setAnnouncement] = useState(""),
    [revision, setRevision] = useState(0);
  const addFirst = useRef<HTMLButtonElement>(null);
  const persist = (next: Field[]) => {
    setFields(next);
    setRevision((r) => r + 1);
    if (!initial.blocked) {
      try {
        setStorageError(saveDefinition(window.localStorage, next));
      } catch {
        setStorageError(
          "Browser storage is unavailable. Keep this tab open to preserve your changes.",
        );
      }
    }
  };
  const focusSelection = (id: string | null) =>
    requestAnimationFrame(() => {
      if (id) document.getElementById(`select-${id}`)?.focus();
      else addFirst.current?.focus();
    });
  const remove = (field: Field) => {
    if (
      window.confirm(
        `Remove “${field.label}” from the form? This cannot be undone.`,
      )
    ) {
      const next = fields.filter((f) => f.id !== field.id);
      persist(next);
      const id = next[Math.max(0, fields.indexOf(field) - 1)]?.id ?? null;
      setSelected(id);
      focusSelection(id);
      setAnnouncement("Field removed. Preview answers cleared.");
    }
  };
  const move = (field: Field, direction: -1 | 1) => {
    const next = moveField(fields, field.id, direction);
    persist(next);
    setSelected(field.id);
    focusSelection(field.id);
    setAnnouncement(
      `${field.label} moved to position ${next.findIndex((f) => f.id === field.id) + 1}. Preview answers cleared.`,
    );
  };
  const active = fields.find((f) => f.id === selected);
  return (
    <div className="app">
      <a href="#builder" className="skip-link">
        Skip to form builder
      </a>
      <header className="header">
        <a href="#builder" className="brand">
          <span className="brand-symbol" aria-hidden="true">
            ▤
          </span>
          fieldwork<span className="studio">FORM STUDIO</span>
        </a>
        <span className="header-note">Thoughtfully built. Browser only.</span>
      </header>
      <main>
        <div className="intro">
          <div>
            <p className="eyebrow">SMALL DETAILS. BETTER EXPERIENCES.</p>
            <h1>Build a better conversation.</h1>
            <p>Shape your questions. Give every answer a clear path.</p>
          </div>
          <span className="project-badge">
            PROJECT 027 <span>Accessible Form Builder</span>
          </span>
        </div>
        {storageError && (
          <div className="storage-alert" role="alert">
            <strong>Definition not saved</strong>
            <p>{storageError}</p>
            {!initial.blocked && (
              <button
                onClick={() => {
                  try {
                    setStorageError(
                      saveDefinition(window.localStorage, fields),
                    );
                  } catch {
                    setStorageError(
                      "Storage is still unavailable. Your definition remains in this tab.",
                    );
                  }
                }}
              >
                Retry save
              </button>
            )}
          </div>
        )}
        <div className="studio-grid">
          <section
            className="builder"
            id="builder"
            tabIndex={-1}
            aria-labelledby="builder-heading"
          >
            <div className="builder-heading">
              <div>
                <h2 id="builder-heading">Your form, your way</h2>
                <p>Add fields, then make them your own.</p>
              </div>
              <span className={storageError ? "unsaved" : "saved"}>
                {storageError ? "In this tab only" : "Browser-local definition"}
              </span>
            </div>
            <section className="add-fields" aria-label="Add a field">
              <div className="section-caption">
                <h3>Add a field</h3>
                <span>
                  {fields.length} / {MAX_FIELDS}
                </span>
              </div>
              <div className="field-types">
                {fieldTypes.map((type, i) => (
                  <button
                    ref={i === 0 ? addFirst : undefined}
                    key={type}
                    disabled={fields.length >= MAX_FIELDS}
                    onClick={() => {
                      const field = createField(type);
                      persist([...fields, field]);
                      setSelected(field.id);
                      setAnnouncement(
                        `${names[type]} field added. Preview answers cleared.`,
                      );
                      focusSelection(field.id);
                    }}
                  >
                    <span aria-hidden="true">{icons[type]}</span>
                    {names[type]}
                  </button>
                ))}
              </div>
            </section>
            <div className="builder-columns">
              <section
                className="field-list-section"
                aria-labelledby="structure-heading"
              >
                <div className="panel-heading">
                  <h2 id="structure-heading">Form structure</h2>
                  <span>{fields.length} fields</span>
                </div>
                {fields.length ? (
                  <ol className="field-list">
                    {fields.map((field, index) => (
                      <li
                        key={field.id}
                        className={
                          selected === field.id ? "selected-field" : ""
                        }
                      >
                        <button
                          className="select-field"
                          id={`select-${field.id}`}
                          aria-pressed={selected === field.id}
                          onClick={() => setSelected(field.id)}
                        >
                          <span className="sr-only">Configure</span>{" "}
                          <span className="field-icon" aria-hidden="true">
                            {icons[field.type]}
                          </span>
                          <span>
                            <strong>{field.label}</strong>{" "}
                            <span className="field-subtype">
                              {names[field.type]}
                              {field.required ? " · Required" : ""}
                            </span>
                          </span>
                        </button>
                        <div className="field-actions">
                          <button
                            aria-label={`Move ${field.label} up`}
                            disabled={index === 0}
                            onClick={() => move(field, -1)}
                          >
                            Up
                          </button>
                          <button
                            aria-label={`Move ${field.label} down`}
                            disabled={index === fields.length - 1}
                            onClick={() => move(field, 1)}
                          >
                            Down
                          </button>
                          <button
                            className="remove-field"
                            aria-label={`Remove ${field.label}`}
                            onClick={() => remove(field)}
                          >
                            Remove
                          </button>
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <div className="empty-builder">
                    <p>No fields yet.</p>
                    <p>Choose a field type above to begin.</p>
                  </div>
                )}
                <p className="structure-note">
                  Use Up and Down to reorder with your keyboard. Every field
                  keeps its identity.
                </p>
              </section>
              {active ? (
                <FieldEditor
                  key={JSON.stringify(active)}
                  field={active}
                  save={(field) => {
                    persist(fields.map((f) => (f.id === field.id ? field : f)));
                    setAnnouncement("Field saved. Preview answers cleared.");
                  }}
                />
              ) : (
                <section className="inspector empty-inspector">
                  <h2>Field settings</h2>
                  <p>
                    Select a field to edit its label, help text, and validation.
                  </p>
                </section>
              )}
            </div>
            <div className="builder-footer">
              <span aria-hidden="true">◇</span>
              <p>Clear labels. Helpful hints. A little care goes a long way.</p>
            </div>
          </section>
          <Preview key={revision} fields={fields} />
        </div>
        <p className="sr-only" role="status">
          {announcement}
        </p>
      </main>
      <footer>
        <span>Fieldwork · Project 100</span>
        <span>A schema-driven demo. No submissions leave your browser.</span>
      </footer>
    </div>
  );
}
