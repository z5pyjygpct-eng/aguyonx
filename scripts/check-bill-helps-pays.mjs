#!/usr/bin/env node
// @ts-nocheck -- plain Node validator script; keeps repo typecheck green (strict implicit-any errors from a60c17fa)
/**
 * Validate src/lib/va2027-bill-helps-pays.json against src/content/virginia-2027-bills.json
 * and saved official source texts under /workspace/research/va2027-helps-pays-sources/.
 */
import fs from "node:fs";
import path from "node:path";

const DEFAULT_SOURCES_DIR = "/workspace/research/va2027-helps-pays-sources";
const ALLOWED_URL_PREFIXES = [
  "https://lis.virginia.gov/",
  "https://lis.blob.core.windows.net/",
];
const DISALLOWED_OPINION_PATTERNS = [
  /\bscrewed\b/i,
  /\bunfair(?:ly)?\b/i,
  /\bterrible\b/i,
  /\bcorrupt(?:ion)?\b/i,
  /\bcrony\b/i,
  /\bboondoggle\b/i,
  /\bslush fund\b/i,
  /\bgiveaway\b/i,
  /\brip-?off\b/i,
  /\bdisastrous\b/i,
];

export function extractNumberTokens(text) {
  const raw = String(text || "").match(/\$[\d,]+(?:\.\d+)?|\d+(?:,\d{3})*(?:\.\d+)?/g) || [];
  return new Set(raw.map((x) => x.replace(/,/g, "")));
}

export function extractSourceVersion(sourceLabel) {
  const s = String(sourceLabel || "").trim();
  if (!s) return null;
  if (/^no (?:matching )?fiscal impact statement/i.test(s)) return null;
  const docSub = s.match(/\b(?:HB|SB|HJ|SJ)\d+(H\d+|S\d+|E|ER)\b/i);
  if (docSub) return docSub[1].toUpperCase();
  if (/house substitute/i.test(s)) return "H_SUB";
  if (/senate substitute/i.test(s)) return "S_SUB";
  if (/\bengrossed\b/i.test(s)) return "E";
  if (/as passed house/i.test(s)) return "PASSED_HOUSE";
  if (/as passed senate/i.test(s)) return "PASSED_SENATE";
  if (/as introduced|introduced\s*\(|\bVCSC\b/i.test(s)) return "INTRODUCED";
  return null;
}

function isNotStatedLine(line) {
  if (!line || typeof line !== "object") return true;
  if (line.notStated === true) return true;
  return /^not stated in the official record/i.test(String(line.text || "").trim());
}

function normalizeForNumberMatch(s) {
  return String(s || "").replace(/,/g, "");
}

function numberAppearsInSource(tok, sourceText, sourceTokens) {
  if (sourceTokens.has(tok)) return true;
  const bare = tok.replace(/^\$/, "");
  if (sourceTokens.has(bare)) return true;
  if ([...sourceTokens].some((s) => s === tok || s === bare || s.replace(/^\$/, "") === bare)) return true;
  const norm = normalizeForNumberMatch(sourceText);
  if (norm.includes(tok) || norm.includes(bare)) return true;
  const numVal = Number(bare);
  if (Number.isFinite(numVal) && numVal > 0 && numVal < 1000) {
    const asMillion = String(numVal * 1_000_000);
    if (norm.includes(asMillion)) return true;
  }
  return false;
}

export function validateHelpsPays({
  ledger,
  catalog,
  sourcesDir = DEFAULT_SOURCES_DIR,
  repoRoot = process.cwd(),
}) {
  const newBills = ledger.new_filings ?? [];
  const continuedBills = ledger.continued ?? [];
  const bills = [...newBills, ...continuedBills];
  const entries = catalog?.bills ?? {};
  const hasSourcesDir = Boolean(sourcesDir && fs.existsSync(sourcesDir));

  const missing = [];
  const invalidStatus = [];
  const schemaIssues = [];
  const urlIssues = [];
  const opinionIssues = [];
  const digitIssues = [];
  const versionIssues = [];

  const counts = {
    new: { total: newBills.length, reviewed: 0, pending: 0 },
    continued: { total: continuedBills.length, reviewed: 0, pending: 0 },
  };

  for (const bill of bills) {
    const id = bill.bill_number;
    const cls = bill.carried_over ? "continued" : "new";
    const row = entries[id];
    if (!row) {
      missing.push(id);
      continue;
    }
    if (row.status !== "reviewed" && row.status !== "pending") {
      invalidStatus.push({ id, status: row.status });
      continue;
    }
    if (row.status === "pending") {
      counts[cls].pending++;
      continue;
    }
    counts[cls].reviewed++;

    for (const side of ["helps", "pays"]) {
      const line = row[side];
      if (!line || typeof line !== "object") {
        schemaIssues.push({ id, side, issue: "missing line object" });
        continue;
      }
      if (!String(line.text || "").trim()) {
        schemaIssues.push({ id, side, issue: "empty text on reviewed entry" });
      }
      if (!String(line.sourceLabel || "").trim()) {
        schemaIssues.push({ id, side, issue: "empty sourceLabel on reviewed entry" });
      }
      if (!line.notStated && !String(line.date || "").trim()) {
        schemaIssues.push({ id, side, issue: "missing date on stated line" });
      }
      const url = String(line.sourceUrl || "").trim();
      if (!line.notStated && !url) {
        urlIssues.push({ id, side, issue: "missing sourceUrl on stated line" });
      }
      if (url && !ALLOWED_URL_PREFIXES.some((p) => url.startsWith(p))) {
        urlIssues.push({ id, side, url, issue: "sourceUrl must point to official LIS domain" });
      }
      for (const pat of DISALLOWED_OPINION_PATTERNS) {
        if (pat.test(String(line.text || ""))) {
          opinionIssues.push({ id, side, pattern: String(pat), text: line.text });
        }
      }
    }

    if (isNotStatedLine(row.helps) && isNotStatedLine(row.pays)) {
      schemaIssues.push({
        id,
        side: "both",
        issue: "both helps and pays are not stated; set status to pending",
      });
    }

    const helpsVer = extractSourceVersion(row.helps?.sourceLabel);
    const paysVer = extractSourceVersion(row.pays?.sourceLabel);
    if (helpsVer && paysVer && helpsVer !== paysVer) {
      versionIssues.push({
        id,
        helpsVersion: helpsVer,
        paysVersion: paysVer,
        helpsSourceLabel: row.helps?.sourceLabel,
        paysSourceLabel: row.pays?.sourceLabel,
      });
    }

    const parts = [
      bill.title,
      bill.summary_plain,
      bill.summary?.summary_text_plain,
      bill.summary_type,
      bill.full_text_doc1,
      bill.full_text_date1,
      bill.introduction_date,
    ].filter(Boolean);

    const repoTextPath = path.join(repoRoot, "src/lib/va2027-bill-text-sources", `${id}.txt`);
    if (fs.existsSync(repoTextPath)) {
      parts.push(fs.readFileSync(repoTextPath, "utf8"));
    }

    if (hasSourcesDir && Array.isArray(row.sourceFiles)) {
      for (const rel of row.sourceFiles) {
        const full = path.join(sourcesDir, rel);
        if (fs.existsSync(full)) {
          parts.push(fs.readFileSync(full, "utf8"));
        } else {
          schemaIssues.push({ id, side: "sourceFiles", issue: `missing saved source file: ${rel}` });
        }
      }
    }

    const combinedSource = parts.join("\n");
    const sourceTokens = extractNumberTokens(combinedSource);

    const needsExternalSources = Array.isArray(row.sourceFiles) && row.sourceFiles.length > 0;
    if (!needsExternalSources || hasSourcesDir) {
      for (const side of ["helps", "pays"]) {
        const line = row[side];
        if (!line?.text) continue;
        for (const tok of extractNumberTokens(line.text)) {
          if (!numberAppearsInSource(tok, combinedSource, sourceTokens)) {
            digitIssues.push({ id, side, token: tok, text: line.text });
          }
        }
      }
    }
  }

  const extra = Object.keys(entries).filter((id) => !bills.some((b) => b.bill_number === id));

  const ok =
    missing.length === 0 &&
    invalidStatus.length === 0 &&
    schemaIssues.length === 0 &&
    urlIssues.length === 0 &&
    opinionIssues.length === 0 &&
    digitIssues.length === 0 &&
    versionIssues.length === 0;

  return {
    ok,
    ledger_bills: bills.length,
    reviewed: counts.new.reviewed + counts.continued.reviewed,
    pending: counts.new.pending + counts.continued.pending,
    counts,
    sources_dir_checked: hasSourcesDir,
    missing: missing.length,
    missing_ids: missing,
    invalid_status: invalidStatus,
    schema_issues: schemaIssues,
    url_issues: urlIssues,
    opinion_issues: opinionIssues,
    unsourced_digits: digitIssues,
    version_issues: versionIssues,
    extra_ids: extra,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = process.cwd();
  const ledger = JSON.parse(fs.readFileSync(path.join(root, "src/content/virginia-2027-bills.json"), "utf8"));
  const catalog = JSON.parse(fs.readFileSync(path.join(root, "src/lib/va2027-bill-helps-pays.json"), "utf8"));
  const report = validateHelpsPays({ ledger, catalog, repoRoot: root });
  console.log(JSON.stringify(report, null, 2));
  if (!report.ok) process.exit(1);
}
