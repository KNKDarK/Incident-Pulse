import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DeveloperTools from "./DeveloperTools";
import { importIncidents } from "../api/incidents";
import { parseIncidentDataset } from "../utils/datasetImport";

vi.mock("../api/incidents", () => ({
  importIncidents: vi.fn(),
}));

vi.mock("../utils/datasetImport", () => ({
  parseIncidentDataset: vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
});

describe("DeveloperTools", () => {
  it("imports a selected dataset and refreshes the incident list", async () => {
    const user = userEvent.setup();
    const rows = [{ title: "Payments outage" }];
    const onImported = vi.fn();
    parseIncidentDataset.mockResolvedValue(rows);
    importIncidents.mockResolvedValue({ imported: 1 });
    render(<DeveloperTools onImported={onImported} />);

    await user.upload(
      screen.getByLabelText("Dataset file"),
      new File(["dataset"], "incidents.csv", { type: "text/csv" }),
    );

    await waitFor(() => expect(importIncidents).toHaveBeenCalledWith(rows));
    expect(onImported).toHaveBeenCalledOnce();
    expect(screen.getByRole("status")).toHaveTextContent("Imported 1 incident.");
  });

  it("provides a bug-report email link", () => {
    render(<DeveloperTools onImported={vi.fn()} />);

    expect(screen.getByRole("link", { name: "Email the IncidentPulse team" }))
      .toHaveAttribute("href", expect.stringContaining("mailto:knkssmk@gmail.com"));
  });
});
