import { describe, expect, it } from "vitest";
import {
  applyDraft,
  createField,
  fieldDraft,
  fieldTypes,
  isField,
  loadDefinition,
  moveField,
  saveDefinition,
  starterFields,
  STORAGE_KEY,
  validateAnswers,
} from "./schema";
import type { Field } from "./schema";
const id = "00000000-0000-4000-8000-000000000010";
const textField: Field = {
  id,
  type: "text",
  label: "Project name",
  help: "",
  required: true,
  minLength: 2,
  maxLength: 8,
};
describe("typed schemas", () => {
  it.each(fieldTypes)("creates a valid stable-ID %s field", (type) => {
    const field = createField(type, id);
    expect(isField(field)).toBe(true);
    expect(field.id).toBe(id);
    expect(field.type).toBe(type);
  });
  it("rejects malformed common fields and unsupported kinds", () => {
    for (const value of [
      null,
      "field",
      { ...textField, id: "broken" },
      { ...textField, label: "" },
      { ...textField, help: "x".repeat(301) },
      { ...textField, required: "yes" },
      { ...textField, type: "html" },
    ])
      expect(isField(value)).toBe(false);
  });
  it("rejects inconsistent, nonfinite and fractional length constraints", () => {
    expect(isField({ ...textField, minLength: 9 })).toBe(false);
    expect(isField({ ...textField, maxLength: 2.5 })).toBe(false);
    expect(isField({ ...createField("number", id), min: NaN })).toBe(false);
    expect(isField({ ...createField("number", id), min: 4, max: 2 })).toBe(
      false,
    );
  });
  it("rejects duplicate, empty, and oversized select options", () => {
    for (const options of [
      [],
      ["one", "one"],
      [""],
      ["a".repeat(81)],
      Array.from({ length: 26 }, (_, i) => String(i)),
    ])
      expect(isField({ ...createField("select", id), options })).toBe(false);
  });
  it("reorders immutably while preserving IDs", () => {
    const before = [...starterFields],
      next = moveField(before, before[0].id, 1);
    expect(next.map((f) => f.id)).toEqual([
      before[1].id,
      before[0].id,
      before[2].id,
      before[3].id,
    ]);
    expect(before).toEqual(starterFields);
    expect(moveField(before, before[0].id, -1)).toBe(before);
    expect(moveField(before, before[3].id, 1)).toBe(before);
    expect(moveField(before, "missing", 1)).toBe(before);
  });
  it("applies trimmed labels and help without changing identity or type", () => {
    const draft = {
      ...fieldDraft(textField),
      label: " New label ",
      help: " New help ",
      required: false,
    };
    expect(applyDraft(textField, draft)).toEqual({
      field: {
        ...textField,
        label: "New label",
        help: "New help",
        required: false,
      },
    });
    expect(textField.label).toBe("Project name");
  });
  it("keeps invalid settings out of the schema", () => {
    for (const updates of [
      { label: " " },
      { help: "x".repeat(301) },
      { minimum: "9", maximum: "2" },
      { minimum: "2.5" },
      { maximum: "2001" },
    ])
      expect(
        applyDraft(textField, { ...fieldDraft(textField), ...updates }),
      ).toHaveProperty("error");
  });
  it("supports optional bounds and distinct newline options", () => {
    const field = createField("number", id);
    expect(
      applyDraft(field, { ...fieldDraft(field), minimum: "-2.5", maximum: "" }),
    ).toEqual({ field: { ...field, min: -2.5, max: null } });
    const select = createField("select", id);
    expect(
      applyDraft(select, { ...fieldDraft(select), options: " One\n\n Two " }),
    ).toEqual({ field: { ...select, options: ["One", "Two"] } });
    expect(
      applyDraft(select, { ...fieldDraft(select), options: "One\nOne" }),
    ).toHaveProperty("error");
  });
});
describe("response validation", () => {
  it("requires text and checkbox values with useful errors", () => {
    const checkbox = starterFields[3];
    expect(validateAnswers([textField, checkbox], {})).toEqual({
      [id]: "Project name is required.",
      [checkbox.id]: "Check this box to continue.",
    });
    expect(validateAnswers([checkbox], { [checkbox.id]: true })).toEqual({});
  });
  it("allows optional empty answers, including checkboxes", () => {
    expect(
      validateAnswers(
        [{ ...textField, required: false }, createField("checkbox")],
        {},
      ),
    ).toEqual({});
  });
  it("checks trimmed text boundaries inclusively", () => {
    expect(validateAnswers([textField], { [id]: " a " })[id]).toContain(
      "at least 2",
    );
    expect(validateAnswers([textField], { [id]: "123456789" })[id]).toContain(
      "no more than 8",
    );
    for (const value of ["ab", "12345678"])
      expect(validateAnswers([textField], { [id]: value })).toEqual({});
  });
  it("validates email addresses without external requests", () => {
    const field = createField("email", id);
    expect(validateAnswers([field], { [id]: "bad@" })[id]).toContain(
      "valid email",
    );
    expect(validateAnswers([field], { [id]: "alex@example.test" })).toEqual({});
  });
  it("checks finite numeric values and inclusive bounds", () => {
    const field: Field = {
      ...createField("number", id),
      type: "number",
      min: 2,
      max: 5,
    };
    expect(validateAnswers([field], { [id]: "NaN" })[id]).toContain(
      "valid number",
    );
    expect(validateAnswers([field], { [id]: "1" })[id]).toContain("at least 2");
    expect(validateAnswers([field], { [id]: "6" })[id]).toContain(
      "no greater than 5",
    );
    expect(validateAnswers([field], { [id]: "2.5" })).toEqual({});
    expect(validateAnswers([field], { [id]: "5" })).toEqual({});
  });
  it("rejects selections outside the schema options", () => {
    const field = createField("select", id);
    expect(validateAnswers([field], { [id]: "unknown" })[id]).toContain(
      "available options",
    );
    expect(validateAnswers([field], { [id]: "First option" })).toEqual({});
  });
});
describe("definition persistence", () => {
  it("starts with a valid fictional schema when storage is absent", () => {
    const result = loadDefinition({ getItem: () => null });
    expect(result.fields).toEqual(starterFields);
    expect(result.fields.every(isField)).toBe(true);
    expect(result.blocked).toBe(false);
  });
  it("round-trips the versioned definition and nothing else", () => {
    let key = "",
      raw = "";
    expect(
      saveDefinition(
        {
          setItem: (k, value) => {
            key = k;
            raw = value;
          },
        },
        [textField],
      ),
    ).toBeNull();
    expect(key).toBe(STORAGE_KEY);
    expect(JSON.parse(raw)).toEqual({ version: 1, fields: [textField] });
    expect(loadDefinition({ getItem: () => raw }).fields).toEqual([textField]);
  });
  it.each([
    "broken",
    "null",
    '{"version":2,"fields":[]}',
    '{"version":1,"fields":[{}]}',
    JSON.stringify({ version: 1, fields: [textField, textField] }),
  ])("preserves invalid or unsupported data: %s", (raw) => {
    const result = loadDefinition({ getItem: () => raw });
    expect(result.blocked).toBe(true);
    expect(result.error).toContain("preserved");
    expect(result.fields).toEqual([]);
  });
  it("accepts an intentionally empty definition", () =>
    expect(
      loadDefinition({ getItem: () => '{"version":1,"fields":[]}' }).fields,
    ).toEqual([]));
  it("reports unavailable reads and quota failures", () => {
    expect(
      loadDefinition({
        getItem: () => {
          throw new Error("denied");
        },
      }).blocked,
    ).toBe(true);
    expect(
      saveDefinition(
        {
          setItem: () => {
            throw new DOMException("full", "QuotaExceededError");
          },
        },
        [],
      ),
    ).toContain("could not be saved");
  });
});
