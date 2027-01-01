import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { validateHelpsPays } from "../../scripts/check-bill-helps-pays.mjs";

const repoRoot = path.resolve(import.meta.dirname, "../..");
const ledger = JSON.parse(fs.readFileSync(path.join(repoRoot, "src/content/virginia-2027-bills.json"), "utf8"));
const catalog = JSON.parse(fs.readFileSync(path.join(repoRoot, "src/lib/va2027-bill-helps-pays.json"), "utf8"));

describe("va2027-bill-helps-pays catalog", () => {
  it("passes validator cleanly against the current ledger", () => {
    const report = validateHelpsPays({ ledger, catalog, repoRoot });
    assert.equal(report.ok, true, JSON.stringify(report, null, 2));
    assert.equal(report.missing, 0);
    assert.equal(report.invalid_status.length, 0);
    assert.equal(report.schema_issues.length, 0);
    assert.equal(report.url_issues.length, 0);
    assert.equal(report.opinion_issues.length, 0);
    assert.equal(report.unsourced_digits.length, 0);
    assert.equal(report.version_issues.length, 0);
  });

  it("includes reviewed entries for HB92, HB1574, and SB895 with official LIS links", () => {
    for (const id of ["HB92", "HB1574", "SB895"]) {
      const row = catalog.bills[id];
      assert.ok(row, `expected entry for ${id}`);
      assert.equal(row.status, "reviewed", `expected ${id} to be reviewed`);
      assert.ok(row.helps.text.trim().length > 10);
      assert.ok(row.pays.text.trim().length > 10);
      assert.match(row.helps.sourceUrl, /^https:\/\/lis\.(virginia\.gov|blob\.core\.windows\.net)\//);
    }
    assert.match(catalog.bills.HB92.pays.sourceUrl, /^https:\/\/lis\.blob\.core\.windows\.net\//);
  });
});

describe("validateHelpsPays rules", () => {
  const miniLedger = {
    new_filings: [
      {
        bill_number: "HB9999",
        carried_over: false,
        title: "Sample credit",
        summary_plain: "Provides a $500 credit for families earning up to $100,000.",
      },
    ],
    continued: [],
  };

  it("flags unsourced numbers in reviewed lines", () => {
    const badCatalog = {
      generatedAt: "2026-12-31",
      note: "test",
      bills: {
        HB9999: {
          status: "reviewed",
          updatedAt: "2026-12-31",
          helps: {
            text: "Families earning up to $250,000 receive a $500 credit.",
            sourceLabel: "Official LIS summary, as introduced",
            sourceUrl: "https://lis.virginia.gov/bill-details/20271/HB9999",
            date: "Dec 31, 2026",
          },
          pays: {
            text: "Not stated in the official record.",
            notStated: true,
            sourceLabel: "No fiscal impact statement is posted for this bill yet.",
            sourceUrl: "",
            date: "",
          },
        },
      },
    };
    const report = validateHelpsPays({ ledger: miniLedger, catalog: badCatalog, sourcesDir: "" });
    assert.equal(report.ok, false);
    assert.equal(report.unsourced_digits.length, 1);
    assert.equal(report.unsourced_digits[0].token, "$250000");
  });

  it("flags missing bills, non-LIS URLs, and loaded opinion words", () => {
    const badCatalog = {
      generatedAt: "2026-12-31",
      note: "test",
      bills: {
        HB9999: {
          status: "reviewed",
          updatedAt: "2026-12-31",
          helps: {
            text: "This unfair giveaway helps families.",
            sourceLabel: "Blog",
            sourceUrl: "https://example.com/blog",
            date: "Dec 31, 2026",
          },
          pays: {
            text: "Taxpayers get screwed.",
            sourceLabel: "Blog",
            sourceUrl: "https://example.com/blog",
            date: "Dec 31, 2026",
          },
        },
      },
    };
    const report = validateHelpsPays({ ledger: miniLedger, catalog: badCatalog, sourcesDir: "" });
    assert.equal(report.ok, false);
    assert.equal(report.url_issues.length, 2);
    assert.ok(report.opinion_issues.length >= 2);
  });

  it("flags version mismatches between helps and pays sources", () => {
    const badCatalog = {
      generatedAt: "2026-12-31",
      note: "test",
      bills: {
        HB9999: {
          status: "reviewed",
          updatedAt: "2026-12-31",
          helps: {
            text: "Families earning up to $100,000 receive a $500 credit.",
            sourceLabel: "Official LIS summary, as introduced",
            sourceUrl: "https://lis.virginia.gov/bill-details/20271/HB9999",
            date: "Dec 31, 2026",
          },
          pays: {
            text: "The state general fund.",
            sourceLabel: "Fiscal Impact Statement (HB9999H1, House substitute)",
            sourceUrl: "https://lis.blob.core.windows.net/files/example.PDF",
            date: "Feb 19, 2026",
          },
        },
      },
    };
    const report = validateHelpsPays({ ledger: miniLedger, catalog: badCatalog, sourcesDir: "" });
    assert.equal(report.ok, false);
    assert.equal(report.version_issues.length, 1);
    assert.equal(report.version_issues[0].helpsVersion, "INTRODUCED");
    assert.equal(report.version_issues[0].paysVersion, "H1");
  });

  it("flags reviewed entries where both helps and pays are not stated", () => {
    const badCatalog = {
      generatedAt: "2026-12-31",
      note: "test",
      bills: {
        HB9999: {
          status: "reviewed",
          updatedAt: "2026-12-31",
          helps: {
            text: "Not stated in the official record.",
            notStated: true,
            sourceLabel: "Official LIS summary, as introduced",
            sourceUrl: "https://lis.virginia.gov/bill-details/20271/HB9999",
            date: "Dec 31, 2026",
          },
          pays: {
            text: "Not stated in the official record.",
            notStated: true,
            sourceLabel: "No fiscal impact statement is posted for this bill yet.",
            sourceUrl: "",
            date: "",
          },
        },
      },
    };
    const report = validateHelpsPays({ ledger: miniLedger, catalog: badCatalog, sourcesDir: "" });
    assert.equal(report.ok, false);
    assert.ok(report.schema_issues.some((x) => x.side === "both"));
  });

  it("allows pending entries without displaying or flagging them", () => {
    const pendingCatalog = {
      generatedAt: "2026-12-31",
      note: "test",
      bills: {
        HB9999: {
          status: "pending",
          updatedAt: "2026-12-31",
          helps: { text: "", sourceLabel: "", sourceUrl: "", date: "" },
          pays: { text: "", sourceLabel: "", sourceUrl: "", date: "" },
        },
      },
    };
    const report = validateHelpsPays({ ledger: miniLedger, catalog: pendingCatalog, sourcesDir: "" });
    assert.equal(report.ok, true);
    assert.equal(report.pending, 1);
    assert.equal(report.reviewed, 0);
  });
});
