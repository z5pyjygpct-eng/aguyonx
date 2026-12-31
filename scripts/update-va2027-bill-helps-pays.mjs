#!/usr/bin/env node
/**
 * Daily sync for src/lib/va2027-bill-helps-pays.json after installing a new ledger.
 * - Never overwrites any reviewed entry.
 * - Adds newly appearing bills as status: "pending".
 * - Runs scripts/check-bill-helps-pays.mjs and prints a concise report.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const ledgerPath = path.join(root, "src/content/virginia-2027-bills.json");
const hpPath = path.join(root, "src/lib/va2027-bill-helps-pays.json");

const ledger = JSON.parse(fs.readFileSync(ledgerPath, "utf8"));
const catalog = fs.existsSync(hpPath)
  ? JSON.parse(fs.readFileSync(hpPath, "utf8"))
  : {
      generatedAt: "",
      note: "Official-record-only 'Who it helps' and 'Who pays' notes for Virginia 2027 bills. Keyed by bill number. Missing or pending entries are never displayed on the site.",
      bills: {},
    };

const entries = catalog.bills ?? {};
const bills = [...(ledger.new_filings ?? []), ...(ledger.continued ?? [])];
const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });

const added = [];
let reviewedCount = 0;
let pendingCount = 0;

for (const bill of bills) {
  const id = bill.bill_number;
  const row = entries[id];
  if (!row) {
    entries[id] = {
      status: "pending",
      updatedAt: today,
      helps: {
        text: "",
        sourceLabel: "",
        sourceUrl: "",
        date: "",
      },
      pays: {
        text: "",
        sourceLabel: "",
        sourceUrl: "",
        date: "",
      },
    };
    added.push(id);
    pendingCount++;
    continue;
  }
  if (row.status === "reviewed") reviewedCount++;
  else pendingCount++;
}

catalog.bills = entries;
if (added.length > 0) {
  catalog.generatedAt = today;
  fs.writeFileSync(hpPath, `${JSON.stringify(catalog, null, 2)}\n`);
}

const check = spawnSync(process.execPath, [path.join(root, "scripts/check-bill-helps-pays.mjs")], {
  cwd: root,
  encoding: "utf8",
});

let checkReport = null;
try {
  checkReport = JSON.parse(check.stdout || "");
} catch {
  checkReport = { raw: (check.stdout || "").trim(), parse_error: true };
}

const report = {
  ran_at: today,
  ledger_bills: bills.length,
  reviewed: reviewedCount,
  pending: pendingCount,
  added_pending: added,
  wrote_file: added.length > 0,
  note: "Reviewed entries were not overwritten. New bills were added as pending.",
  validator_exit: check.status,
  validator: checkReport,
};

console.log(JSON.stringify(report, null, 2));
if ((check.stderr || "").trim()) console.error(check.stderr.trim());
if (check.status !== 0) process.exit(1);
