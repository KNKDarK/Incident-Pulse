import { describe, expect, it, vi } from "vitest";
import readXlsxFile from "read-excel-file/browser";
import { normalizeIncidentRows, parseCsvRows, parseIncidentDataset } from "./datasetImport";

vi.mock("read-excel-file/browser", () => ({ default: vi.fn() }));

describe("dataset import parsing", () => {
  it("parses quoted CSV values containing commas and escaped quotes", () => {
    expect(parseCsvRows(
      '\uFEFFtitle,service,description,owner\r\n"Payments, API outage",payments,"Raised ""alert""",On-call\r\n',
    )).toEqual([
      ["title", "service", "description", "owner"],
      ["Payments, API outage", "payments", 'Raised "alert"', "On-call"],
    ]);
  });

  it("normalizes headers and supplies defaults for optional incident fields", () => {
    expect(normalizeIncidentRows([
      [" Title ", "Service", "Description", "Owner"],
      [" Search latency ", " Search ", "Slow requests observed.", " Search team "],
    ])).toEqual([
      {
        title: "Search latency",
        service: "Search",
        severity: "P3",
        status: "Investigating",
        description: "Slow requests observed.",
        owner: "Search team",
      },
    ]);
  });

  it("rejects datasets missing required columns", () => {
    expect(() => normalizeIncidentRows([
      ["title", "service"],
      ["Search latency", "search"],
    ])).toThrow("Missing required columns: description, owner");
  });

  it("rejects datasets above the supported row limit", () => {
    const rows = [
      ["title", "service", "description", "owner"],
      ...Array.from({ length: 501 }, (_, index) => [
        `Incident ${index}`,
        "payments",
        "Request failures are increasing.",
        "On-call",
      ]),
    ];

    expect(() => normalizeIncidentRows(rows))
      .toThrow("Datasets cannot contain more than 500 incidents.");
  });

  it("reads the first worksheet from an Excel upload", async () => {
    readXlsxFile.mockResolvedValue([
      {
        sheet: "Data",
        data: [
          ["title", "service", "description", "owner"],
          ["Search latency", "search", "Slow requests observed.", "Search team"],
        ],
      },
    ]);

    await expect(parseIncidentDataset({ name: "incidents.xlsx", size: 100 }))
      .resolves.toMatchObject([{ title: "Search latency", severity: "P3" }]);
    expect(readXlsxFile).toHaveBeenCalledOnce();
  });
});
