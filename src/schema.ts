export const fieldTypes = [
  "text",
  "email",
  "number",
  "select",
  "checkbox",
  "textarea",
] as const;
export type FieldType = (typeof fieldTypes)[number];
type BaseField = { id: string; label: string; help: string; required: boolean };
export type Field = BaseField &
  (
    | {
        type: "text" | "email" | "textarea";
        minLength: number | null;
        maxLength: number | null;
      }
    | { type: "number"; min: number | null; max: number | null }
    | { type: "select"; options: string[] }
    | { type: "checkbox" }
  );
export type Answers = Record<string, string | boolean>;
export type Errors = Record<string, string>;
export const STORAGE_KEY = "project100:027:definition:v1";
export const MAX_FIELDS = 30;
const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const boundedString = (
  value: unknown,
  limit: number,
  nonempty = false,
): value is string =>
  typeof value === "string" &&
  value.length <= limit &&
  (!nonempty || (value.trim() === value && value.length > 0));
const optionalNumber = (value: unknown): value is number | null =>
  value === null || (typeof value === "number" && Number.isFinite(value));
const optionalLength = (value: unknown): value is number | null =>
  optionalNumber(value) &&
  (value === null || (Number.isInteger(value) && value >= 0 && value <= 2000));
export function isField(value: unknown): value is Field {
  if (typeof value !== "object" || value === null) return false;
  const f = value as Record<string, unknown>;
  if (
    typeof f.id !== "string" ||
    !uuid.test(f.id) ||
    !boundedString(f.label, 100, true) ||
    !boundedString(f.help, 300) ||
    typeof f.required !== "boolean"
  )
    return false;
  switch (f.type) {
    case "text":
    case "email":
    case "textarea":
      return (
        optionalLength(f.minLength) &&
        optionalLength(f.maxLength) &&
        (f.minLength === null ||
          f.maxLength === null ||
          f.minLength <= f.maxLength)
      );
    case "number":
      return (
        optionalNumber(f.min) &&
        optionalNumber(f.max) &&
        (f.min === null || f.max === null || f.min <= f.max)
      );
    case "select":
      return (
        Array.isArray(f.options) &&
        f.options.length > 0 &&
        f.options.length <= 25 &&
        f.options.every((o) => boundedString(o, 80, true)) &&
        new Set(f.options).size === f.options.length
      );
    case "checkbox":
      return true;
    default:
      return false;
  }
}
export function createField(type: FieldType, id = crypto.randomUUID()): Field {
  const base = {
    id,
    label: {
      text: "Short answer",
      email: "Demo email",
      number: "A number",
      select: "Choose an option",
      checkbox: "Confirm your choice",
      textarea: "Long answer",
    }[type],
    help: "",
    required: false,
  };
  switch (type) {
    case "number":
      return { ...base, type, min: null, max: null };
    case "select":
      return { ...base, type, options: ["First option", "Second option"] };
    case "checkbox":
      return { ...base, type };
    default:
      return { ...base, type, minLength: null, maxLength: 200 };
  }
}
export const starterFields: Field[] = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    type: "text",
    label: "Project name",
    help: "Give your fictional idea a memorable name.",
    required: true,
    minLength: 2,
    maxLength: 80,
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    type: "select",
    label: "What are you creating?",
    help: "Choose the closest fit.",
    required: true,
    options: ["A website", "A dashboard", "Something else"],
  },
  {
    id: "00000000-0000-4000-8000-000000000003",
    type: "textarea",
    label: "What would success look like?",
    help: "A sentence or two is a good start.",
    required: false,
    minLength: null,
    maxLength: 500,
  },
  {
    id: "00000000-0000-4000-8000-000000000004",
    type: "checkbox",
    label: "I understand this is a local demo",
    help: "Your answers are never transmitted or saved.",
    required: true,
  },
];
export function moveField(
  fields: Field[],
  id: string,
  direction: -1 | 1,
): Field[] {
  const index = fields.findIndex((f) => f.id === id),
    destination = index + direction;
  if (index === -1 || destination < 0 || destination >= fields.length)
    return fields;
  const next = [...fields];
  [next[index], next[destination]] = [next[destination], next[index]];
  return next;
}
export function validateAnswers(
  fields: readonly Field[],
  answers: Answers,
): Errors {
  const errors: Errors = {};
  for (const field of fields) {
    const answer = answers[field.id];
    if (field.type === "checkbox") {
      if (field.required && answer !== true)
        errors[field.id] = "Check this box to continue.";
      continue;
    }
    const value = typeof answer === "string" ? answer.trim() : "";
    if (!value) {
      if (field.required) errors[field.id] = `${field.label} is required.`;
      continue;
    }
    if (field.type === "number") {
      const number = Number(value);
      if (!Number.isFinite(number)) errors[field.id] = "Enter a valid number.";
      else if (field.min !== null && number < field.min)
        errors[field.id] = `Enter a number of at least ${field.min}.`;
      else if (field.max !== null && number > field.max)
        errors[field.id] = `Enter a number no greater than ${field.max}.`;
    } else if (field.type === "select") {
      if (!field.options.includes(value))
        errors[field.id] = "Choose one of the available options.";
    } else {
      if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
        errors[field.id] = "Enter a valid email, such as alex@example.test.";
      else if (field.minLength !== null && value.length < field.minLength)
        errors[field.id] = `Use at least ${field.minLength} characters.`;
      else if (field.maxLength !== null && value.length > field.maxLength)
        errors[field.id] = `Use no more than ${field.maxLength} characters.`;
    }
  }
  return errors;
}
export function loadDefinition(storage: Pick<Storage, "getItem">): {
  fields: Field[];
  blocked: boolean;
  error: string | null;
} {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null)
      return { fields: starterFields, blocked: false, error: null };
    const data: unknown = JSON.parse(raw);
    if (
      typeof data !== "object" ||
      data === null ||
      !("version" in data) ||
      data.version !== 1 ||
      !("fields" in data) ||
      !Array.isArray(data.fields) ||
      data.fields.length > MAX_FIELDS ||
      !data.fields.every(isField) ||
      new Set(data.fields.map((f) => f.id)).size !== data.fields.length
    )
      throw new Error("Invalid definition");
    return { fields: data.fields, blocked: false, error: null };
  } catch {
    return {
      fields: [],
      blocked: true,
      error:
        "This saved definition could not be read. Its original data is preserved. Changes in this tab cannot be saved until the stored definition is repaired or cleared.",
    };
  }
}
export function saveDefinition(
  storage: Pick<Storage, "setItem">,
  fields: Field[],
): string | null {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, fields }));
    return null;
  } catch {
    return "The form definition could not be saved. Keep this tab open and retry when browser storage is available.";
  }
}
export type FieldDraft = {
  label: string;
  help: string;
  required: boolean;
  minimum: string;
  maximum: string;
  options: string;
};
export function fieldDraft(field: Field): FieldDraft {
  return {
    label: field.label,
    help: field.help,
    required: field.required,
    minimum: String(
      ("min" in field
        ? field.min
        : "minLength" in field
          ? field.minLength
          : null) ?? "",
    ),
    maximum: String(
      ("max" in field
        ? field.max
        : "maxLength" in field
          ? field.maxLength
          : null) ?? "",
    ),
    options: field.type === "select" ? field.options.join("\n") : "",
  };
}
export function applyDraft(
  field: Field,
  draft: FieldDraft,
): { field: Field } | { error: string } {
  const base = {
    ...field,
    label: draft.label.trim(),
    help: draft.help.trim(),
    required: draft.required,
  };
  if (!base.label || base.label.length > 100)
    return { error: "Use a field label between 1 and 100 characters." };
  if (base.help.length > 300)
    return { error: "Help text must be 300 characters or fewer." };
  let candidate: Field = base;
  if (field.type === "select")
    candidate = {
      ...base,
      type: "select",
      options: draft.options
        .split("\n")
        .map((o) => o.trim())
        .filter(Boolean),
    };
  if (field.type === "number")
    candidate = {
      ...base,
      type: "number",
      min: draft.minimum.trim() === "" ? null : Number(draft.minimum),
      max: draft.maximum.trim() === "" ? null : Number(draft.maximum),
    };
  if (
    field.type === "text" ||
    field.type === "email" ||
    field.type === "textarea"
  )
    candidate = {
      ...base,
      type: field.type,
      minLength: draft.minimum.trim() === "" ? null : Number(draft.minimum),
      maxLength: draft.maximum.trim() === "" ? null : Number(draft.maximum),
    };
  if (!isField(candidate))
    return {
      error:
        field.type === "select"
          ? "Enter 1–25 unique options, each 1–80 characters, one per line."
          : field.type === "number"
            ? "Use finite bounds with minimum no greater than maximum."
            : "Use whole-number lengths from 0 to 2000, with minimum no greater than maximum.",
    };
  return { field: candidate };
}
