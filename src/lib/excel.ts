import ExcelJS from "exceljs";
import path from "path";
import fs from "fs";

// The "database": a single .xlsx file that lives on disk next to the project.
// No internet connection, Google account, or external service required.
const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "feedback.xlsx");
const SHEET_NAME = "Feedback";

const HEADERS = [
  "Timestamp",
  "Rating",
  "Name",
  "Phone",
  "Staff Experience",
  "Comments",
] as const;

export interface FeedbackEntry {
  rating: number;
  name: string;
  phone: string;
  staffExperience: string;
  comments: string;
}

// A very simple in-memory write lock. exceljs has no built-in file locking,
// and two requests writing at the same instant could corrupt the file.
// This serializes writes within a single running server process.
let writeQueue: Promise<unknown> = Promise.resolve();
function withWriteLock<T>(fn: () => Promise<T>): Promise<T> {
  const result = writeQueue.then(fn, fn);
  // Swallow errors here so one failed write doesn't jam the queue forever.
  writeQueue = result.catch(() => undefined);
  return result;
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

async function loadOrCreateWorkbook(): Promise<{
  workbook: ExcelJS.Workbook;
  sheet: ExcelJS.Worksheet;
}> {
  ensureDataDir();
  const workbook = new ExcelJS.Workbook();

  if (fs.existsSync(DB_PATH)) {
    await workbook.xlsx.readFile(DB_PATH);
  }

  let sheet = workbook.getWorksheet(SHEET_NAME);
  if (!sheet) {
    sheet = workbook.addWorksheet(SHEET_NAME);
    sheet.addRow([...HEADERS]);
    sheet.getRow(1).font = { bold: true };
    sheet.columns = [
      { width: 22 }, // Timestamp
      { width: 10 }, // Rating
      { width: 24 }, // Name
      { width: 16 }, // Phone
      { width: 18 }, // Staff Experience
      { width: 50 }, // Comments
    ];
  }

  return { workbook, sheet };
}

/**
 * Appends one feedback entry as a new row and saves the workbook back to disk.
 */
export async function appendFeedback(entry: FeedbackEntry): Promise<void> {
  await withWriteLock(async () => {
    const { workbook, sheet } = await loadOrCreateWorkbook();

    sheet.addRow([
      new Date().toISOString(),
      entry.rating,
      entry.name,
      entry.phone,
      entry.staffExperience,
      entry.comments,
    ]);

    await workbook.xlsx.writeFile(DB_PATH);
  });
}

/**
 * Returns the raw bytes of the current database file, creating an empty
 * one (headers only) first if it doesn't exist yet. Used for the
 * "download the spreadsheet" admin export.
 */
export async function readDatabaseFile(): Promise<Buffer> {
  return withWriteLock(async () => {
    if (!fs.existsSync(DB_PATH)) {
      const { workbook } = await loadOrCreateWorkbook();
      await workbook.xlsx.writeFile(DB_PATH);
    }
    return fs.readFileSync(DB_PATH);
  });
}

export function databaseExists(): boolean {
  return fs.existsSync(DB_PATH);
}
