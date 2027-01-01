import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { FamilyNotes } from "./FamilyNotes";
import { LanguageProvider, LanguageSelector } from "./localization/LanguageProvider";

function Plan() {
  const [draft, setDraft] = useState({ contact: "", note: "" });
  return (
    <LanguageProvider initialLanguage="en">
      <LanguageSelector />
      <FamilyNotes draft={draft} onChange={setDraft} />
    </LanguageProvider>
  );
}

it("translates the session confirmation without losing notes and clears it on edit", () => {
  render(<Plan />);
  const language = screen.getByRole("combobox");
  const note = screen.getByLabelText("Preparation notes");
  const status = screen.getByRole("status");
  fireEvent.change(note, { target: { value: "Meet at the library" } });
  fireEvent.click(screen.getByRole("button", { name: "Keep for this session" }));
  expect(status).toHaveTextContent("Notes are available for this session.");

  fireEvent.change(language, { target: { value: "ms" } });
  expect(status).toHaveTextContent("Catatan tersedia sepanjang sesi ini.");
  expect(screen.getByLabelText("Catatan persediaan")).toHaveValue("Meet at the library");
  fireEvent.change(language, { target: { value: "en" } });
  expect(status).toHaveTextContent("Notes are available for this session.");

  fireEvent.change(note, { target: { value: "Updated" } });
  expect(status).toBeEmptyDOMElement();
  fireEvent.click(screen.getByRole("button", { name: "Keep for this session" }));
  fireEvent.change(screen.getByLabelText("Contact person"), { target: { value: "Alex" } });
  expect(status).toBeEmptyDOMElement();
});
