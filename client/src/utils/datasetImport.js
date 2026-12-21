import readXlsxFile from "read-excel-file/browser";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_ROWS = 500;
const REQUIRED_COLUMNS = ["title", "service", "description", "owner"];

export function parseCsvRows(csv) {
  if (csv.charCodeAt(0) === 0xfeff) csv = csv.slice(1);
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;

  for (let index = 0; index < csv.length; index += 1) {
    const character = csv[index];

    if (quoted) {
      if (character === '"' && csv[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        cell += character;
      }
    } else if (character === '"' && cell.length === 0) {
      quoted = true;
    } else if (character === ",") {
      row.push(cell);
      cell = "";
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && csv[index + 1] === "\n") index += 1;
      row.push(cell);
      if (row.some((value) => value.trim() !== "")) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += character;
    }
  }

  if (quoted) throw new Error("CSV contains an unclosed quoted field.");
  row.push(cell);
  if (row.some((value) => value.trim() !== "")) rows.push(row);
  return rows;
}

export function normalizeIncidentRows(rows) {
  if (rows.length === 0) throw new Error("The selected dataset is empty.");

  const headers = rows[0].map((value) => String(value ?? "").trim().toLowerCase());
  const missing = REQUIRED_COLUMNS.filter((column) => !headers.includes(column));
  if (missing.length) {
    throw new Error(`Missing required columns: ${missing.join(", ")}`);
  }

  const dataRows = rows.slice(1)
    .filter((row) => row.some((value) => String(value ?? "").trim() !== ""));
  if (dataRows.length > MAX_ROWS) {
    throw new Error(`Datasets cannot contain more than ${MAX_ROWS} incidents.`);
  }

  const records = dataRows.map((row) => {
    const get = (column) => {
      const value = row[headers.indexOf(column)];
      return String(value ?? "").trim();
    };
    return {
      title: get("title"),
      service: get("service"),
      severity: get("severity") || "P3",
      status: get("status") || "Investigating",
      description: get("description"),
      owner: get("owner"),
    };
  });

  if (records.length === 0) throw new Error("The selected dataset has no incident rows.");
  return records;
}

export async function parseIncidentDataset(file) {
  const extension = file.name.toLowerCase().split(".").pop();
  if (!["csv", "xlsx"].includes(extension)) {
    throw new Error("Choose a CSV or Excel (.xlsx) file.");
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Dataset files must be 5 MB or smaller.");
  }

  const rows = extension === "csv"
    ? parseCsvRows(await file.text())
    : (await readXlsxFile(file))[0]?.data;
  if (!Array.isArray(rows)) {
    throw new Error("The Excel file does not contain a readable worksheet.");
  }
  return normalizeIncidentRows(rows);
}
