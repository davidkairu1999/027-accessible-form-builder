import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
import { STORAGE_KEY } from "./schema";
beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});
describe("form studio", () => {
  it("adds and edits a field, then restores its definition on remount", async () => {
    const user = userEvent.setup();
    const view = render(<App />);
    await user.click(screen.getByRole("button", { name: "Email" }));
    await user.clear(screen.getByLabelText("Field label"));
    await user.type(screen.getByLabelText("Field label"), "Fictional email");
    await user.type(screen.getByLabelText("Help text"), "Use example.test");
    await user.click(screen.getByLabelText("Required field"));
    await user.click(screen.getByRole("button", { name: "Save field" }));
    expect(
      screen.getByRole("textbox", { name: "Fictional email" }),
    ).toBeRequired();
    expect(
      screen.getByRole("textbox", { name: "Fictional email" }),
    ).toHaveAccessibleDescription("Use example.test");
    view.unmount();
    render(<App />);
    expect(
      screen.getByRole("textbox", { name: "Fictional email" }),
    ).toBeInTheDocument();
  });
  it("rejects invalid settings without changing the preview", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.clear(screen.getByLabelText("Field label"));
    await user.click(screen.getByRole("button", { name: "Save field" }));
    expect(screen.getByRole("alert")).toHaveTextContent("field label");
    expect(
      screen.getByRole("textbox", { name: "Project name" }),
    ).toBeInTheDocument();
  });
  it("provides a linked error summary and never persists answers", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Test submission" }));
    const summary = screen.getByRole("alert");
    await waitFor(() => expect(summary).toHaveFocus());
    expect(within(summary).getByRole("heading")).toHaveTextContent("3 fields");
    await user.click(
      within(summary).getByRole("link", { name: /Project name/ }),
    );
    expect(screen.getByRole("textbox", { name: "Project name" })).toHaveFocus();
    await user.type(
      screen.getByRole("textbox", { name: "Project name" }),
      "Imaginary studio",
    );
    await user.selectOptions(
      screen.getByRole("combobox", { name: "What are you creating?" }),
      "A website",
    );
    await user.click(
      screen.getByRole("checkbox", {
        name: "I understand this is a local demo",
      }),
    );
    await user.click(screen.getByRole("button", { name: "Test submission" }));
    expect(
      screen.getByText("Looks good. Your form works."),
    ).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Project name" })).toHaveValue(
      "",
    );
    expect(localStorage.getItem(STORAGE_KEY) || "").not.toContain(
      "Imaginary studio",
    );
  });
  it("reorders and confirms removal while preserving field IDs", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(
      screen.getByRole("button", { name: "Move Project name down" }),
    );
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    expect(saved.fields[1].id).toBe("00000000-0000-4000-8000-000000000001");
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: /^Configure Project name/ }),
      ).toHaveFocus(),
    );
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    await user.click(
      screen.getByRole("button", { name: "Remove Project name" }),
    );
    expect(
      screen.getByRole("textbox", { name: "Project name" }),
    ).toBeInTheDocument();
    confirm.mockReturnValue(true);
    await user.click(
      screen.getByRole("button", { name: "Remove Project name" }),
    );
    expect(
      screen.queryByRole("textbox", { name: "Project name" }),
    ).not.toBeInTheDocument();
  });
  it("updates select options and clears stale preview answers after schema changes", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(
      screen.getByRole("textbox", { name: "Project name" }),
      "Temporary answer",
    );
    await user.click(
      screen.getByRole("button", { name: /^Configure What are you creating/ }),
    );
    await user.clear(screen.getByLabelText("Options"));
    await user.type(screen.getByLabelText("Options"), "Prototype\nExperiment");
    await user.click(screen.getByRole("button", { name: "Save field" }));
    expect(
      screen.getByRole("option", { name: "Prototype" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Project name" })).toHaveValue(
      "",
    );
  });
  it("protects malformed storage and supports unsaved editing", async () => {
    localStorage.setItem(STORAGE_KEY, "{broken");
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByRole("alert")).toHaveTextContent("preserved");
    expect(
      screen.getByRole("button", { name: "Test submission" }),
    ).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Short text" }));
    expect(screen.getByLabelText("Short answer")).toBeInTheDocument();
    expect(localStorage.getItem(STORAGE_KEY)).toBe("{broken");
  });
  it("reports failed writes and retries preserving the definition", async () => {
    const user = userEvent.setup();
    render(<App />);
    const write = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("quota");
      });
    await user.click(screen.getByRole("button", { name: "Number" }));
    expect(screen.getByRole("alert")).toHaveTextContent("could not be saved");
    write.mockRestore();
    await user.click(screen.getByRole("button", { name: "Retry save" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(localStorage.getItem(STORAGE_KEY)).toContain("A number");
  });
});
