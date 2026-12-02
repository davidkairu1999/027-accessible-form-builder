import { useRef, useState } from "react";
import { validateAnswers } from "./schema";
import type { Answers, Errors, Field } from "./schema";
export default function Preview({ fields }: { fields: Field[] }) {
  const [answers, setAnswers] = useState<Answers>({}),
    [errors, setErrors] = useState<Errors>({}),
    [success, setSuccess] = useState(false);
  const summary = useRef<HTMLDivElement>(null);
  const setAnswer = (id: string, answer: string | boolean) => {
    setAnswers((a) => ({ ...a, [id]: answer }));
    setSuccess(false);
    setErrors((old) => {
      const next = { ...old };
      delete next[id];
      return next;
    });
  };
  return (
    <section className="preview-section" aria-labelledby="preview-heading">
      <div className="preview-toolbar">
        <h2 id="preview-heading">Live preview</h2>
        <span>Try your form</span>
      </div>
      <div className="preview-paper">
        <div className="form-emblem" aria-hidden="true">
          ✳
        </div>
        <p className="eyebrow">LET’S MAKE SOMETHING</p>
        <h3>A small project brief</h3>
        <p className="preview-intro">
          Good ideas start with a few thoughtful questions.
        </p>
        <div className="local-notice">
          Use fictional answers. Nothing is sent or saved.
        </div>
        <p className="required-note">
          Fields marked <span aria-hidden="true">*</span> are required.
        </p>
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            const result = validateAnswers(fields, answers);
            setErrors(result);
            setSuccess(Object.keys(result).length === 0);
            if (Object.keys(result).length)
              requestAnimationFrame(() => summary.current?.focus());
            else setAnswers({});
          }}
        >
          {Object.keys(errors).length > 0 && (
            <div
              className="error-summary"
              ref={summary}
              tabIndex={-1}
              role="alert"
              aria-labelledby="errors-heading"
            >
              <h4 id="errors-heading">
                Please review {Object.keys(errors).length}{" "}
                {Object.keys(errors).length === 1 ? "field" : "fields"}
              </h4>
              <ul>
                {fields
                  .filter((f) => errors[f.id])
                  .map((f) => (
                    <li key={f.id}>
                      <a
                        href={`#answer-${f.id}`}
                        onClick={(event) => {
                          event.preventDefault();
                          document.getElementById(`answer-${f.id}`)?.focus();
                        }}
                      >
                        {f.label}: {errors[f.id]}
                      </a>
                    </li>
                  ))}
              </ul>
            </div>
          )}
          {fields.length === 0 && (
            <div className="preview-empty">
              <h4>Your form starts here</h4>
              <p>Add a field in the builder to start the conversation.</p>
            </div>
          )}
          {fields.map((field) => {
            const id = `answer-${field.id}`,
              errorId = `error-${field.id}`,
              helpId = `help-${field.id}`;
            const describedBy =
              [field.help ? helpId : "", errors[field.id] ? errorId : ""]
                .filter(Boolean)
                .join(" ") || undefined;
            const common = {
              id,
              name: field.id,
              required: field.required,
              "aria-invalid": !!errors[field.id],
              "aria-describedby": describedBy,
            };
            const answer = answers[field.id];
            const value = typeof answer === "string" ? answer : "";
            return (
              <div className="preview-field" key={field.id}>
                {field.type === "checkbox" ? (
                  <label className="checkbox-label" htmlFor={id}>
                    <input
                      {...common}
                      type="checkbox"
                      checked={answers[field.id] === true}
                      onChange={(e) => setAnswer(field.id, e.target.checked)}
                    />
                    <span>
                      {field.label}
                      {field.required && (
                        <span className="required-mark" aria-hidden="true">
                          {" "}
                          *
                        </span>
                      )}
                    </span>
                  </label>
                ) : (
                  <>
                    <label htmlFor={id}>
                      {field.label}
                      {field.required && (
                        <span className="required-mark" aria-hidden="true">
                          {" "}
                          *
                        </span>
                      )}
                    </label>
                    {field.type === "textarea" ? (
                      <textarea
                        {...common}
                        rows={4}
                        value={value}
                        onChange={(e) => setAnswer(field.id, e.target.value)}
                      />
                    ) : field.type === "select" ? (
                      <select
                        {...common}
                        value={value}
                        onChange={(e) => setAnswer(field.id, e.target.value)}
                      >
                        <option value="">Choose an option</option>
                        {field.options.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        {...common}
                        type={field.type}
                        step={field.type === "number" ? "any" : undefined}
                        min={
                          field.type === "number"
                            ? (field.min ?? undefined)
                            : undefined
                        }
                        max={
                          field.type === "number"
                            ? (field.max ?? undefined)
                            : undefined
                        }
                        autoComplete="off"
                        value={value}
                        onChange={(e) => setAnswer(field.id, e.target.value)}
                      />
                    )}
                  </>
                )}
                {field.help && (
                  <p className="field-help" id={helpId}>
                    {field.help}
                  </p>
                )}
                {errors[field.id] && (
                  <p className="error" id={errorId}>
                    {errors[field.id]}
                  </p>
                )}
              </div>
            );
          })}
          <button
            className="primary submit-preview"
            type="submit"
            disabled={!fields.length}
          >
            Test submission
          </button>
          {success && (
            <div className="success" role="status">
              <strong>Looks good. Your form works.</strong>
              <p>
                Simulation complete. Answers were cleared and were never sent or
                saved.
              </p>
            </div>
          )}
        </form>
        <p className="preview-footer">Made with Fieldwork · Local preview</p>
      </div>
    </section>
  );
}
