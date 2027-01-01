/** Lookup for official-record-only "Who it helps / Who pays" notes on Virginia 2027 bills.
 *  Missing or pending entries return null and are never rendered on the site. */
import raw from "@/lib/va2027-bill-helps-pays.json";

export type HelpsPaysStatus = "reviewed" | "pending";

export type HelpsPaysLine = {
  text: string;
  sourceLabel: string;
  sourceUrl: string;
  date: string;
  notStated?: boolean;
};

export type BillHelpsPaysRecord = {
  status: HelpsPaysStatus;
  helps: HelpsPaysLine;
  pays: HelpsPaysLine;
  updatedAt: string;
  sourceFiles?: string[];
};

export type BillHelpsPaysFile = {
  generatedAt: string;
  note: string;
  bills: Record<string, BillHelpsPaysRecord>;
};

const FILE = raw as BillHelpsPaysFile;

export const NOT_STATED_TEXT = "Not stated in the official record.";
export const NO_FIS_NOTE = "No fiscal impact statement is posted for this bill yet.";

export function isDisplayableHelpsPays(row: BillHelpsPaysRecord | undefined | null): row is BillHelpsPaysRecord {
  if (!row || row.status !== "reviewed") return false;
  return Boolean(row.helps?.text?.trim() && row.pays?.text?.trim());
}

export function helpsPaysFor(billNumber: string): BillHelpsPaysRecord | null {
  const row = FILE.bills[billNumber];
  return isDisplayableHelpsPays(row) ? row : null;
}

export const billHelpsPaysFile = FILE;
