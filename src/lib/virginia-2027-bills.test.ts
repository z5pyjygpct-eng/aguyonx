import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  categoryCounts,
  categoryIdsOf,
  continuedFilings,
  daysSinceFiled,
  displayStatus,
  filedDateLabel,
  filedWindowCounts,
  filterBills,
  formatFiledDate,
  isContinued,
  isNewlyFiled,
  isNewFiling,
  isWithinFiledWindow,
  ledgerProblems,
  leftInCommitteeStatus,
  matchesFilters,
  matchesQuery,
  newFilings,
  parseBillQuery,
  parseOfficialFiledDate,
  patronNamesOf,
  patronOptions,
  sortBills,
  statusOptions,
  type BillFilters,
  type Ledger,
} from "./virginia-2027-bills.ts";

const ledger = JSON.parse(
  fs.readFileSync(path.join(import.meta.dirname, "../content/virginia-2027-bills.json"), "utf8"),
) as Ledger;

const bills = newFilings(ledger);
const continued = continuedFilings(ledger);
const mixed = [...bills, ...continued];

test("published ledger keeps 143 new filings and 443 continued records", () => {
  assert.equal(bills.length, 143);
  assert.equal(continued.length, 443);
  assert.equal(ledger.new_filings.length, 143);
  assert.equal(ledger.continued.length, 443);
  assert.deepEqual(ledgerProblems(ledger), []);
  assert.equal(JSON.stringify(ledger).includes("source_fields"), false);
  assert.equal(ledger.meta.session_code, "20271");
  assert.equal(new Set(bills.map((b) => b.bill_number)).size, 143);
  const sb852 = bills.find((b) => b.bill_number === "SB852");
  assert.ok(sb852);
  assert.equal(sb852.title, "Virginia Clean Energy & Community Flood Preparedness Act; repeal, electric utility customer credit.");
  assert.equal(sb852.chief_patron_name, "Bill DeSteph");
  assert.equal(sb852.chief_patron_party_code, "R");
  assert.equal(sb852.introduction_date, "11/9/2026");
  assert.deepEqual(categoryIdsOf(sb852), ["energy-data-centers"]);
  assert.equal(bills.find((b) => b.bill_number === "SB851")?.title, "Persons with disabilities; nondiscrimination, integration.");
  assert.equal(bills.find((b) => b.bill_number === "SR173")?.title, "Lucas, L. Louise; seeking expulsion from Senate.");
  const sb858 = bills.find((b) => b.bill_number === "SB858")!;
  assert.equal(sb858.title, "Labor and employment; denial or abridgement of right to work; repeal.");
  assert.equal(sb858.chief_patron_name, "Jennifer D. Carroll Foy");
  assert.equal(sb858.chief_patron_party_code, "D");
  assert.equal(sb858.introduction_date, "11/17/2026");
  assert.deepEqual(categoryIdsOf(sb858), ["uncategorized"]);
  const sb859 = bills.find((b) => b.bill_number === "SB859")!;
  assert.equal(sb859.title, "Appellate review; preservation of issues, contemporaneous objection, exceptions.");
  assert.equal(sb859.chief_patron_name, "Jennifer D. Carroll Foy");
  assert.equal(sb859.chief_patron_party_code, "D");
  assert.equal(sb859.introduction_date, "11/17/2026");
  assert.deepEqual(categoryIdsOf(sb859), ["courts-justice"]);
  assert.ok(sb852.sponsors.some((s) => s.member_name === "Ryan T. McDougle" && s.patron_type === "3 - Co-Patron"));
  const sb854 = bills.find((b) => b.bill_number === "SB854")!;
  assert.ok(sb854.sponsors.some((s) => s.member_name === "Christie New Craig" && s.patron_type === "2 - Chief Co-Patron"));
  assert.ok(sb854.sponsors.some((s) => s.member_name === "Timmy French" && s.patron_type === "4 - Co-Patron"));
  assert.ok(sb854.sponsors.some((s) => s.member_name === "Ryan T. McDougle" && s.patron_type === "5 - Co-Patron"));
  assert.equal(sb854.sponsors.length, 8);
  const sb855 = bills.find((b) => b.bill_number === "SB855")!;
  assert.ok(sb855.sponsors.some((s) => s.member_name === "Timmy French" && s.patron_type === "3 - Co-Patron"));
  const sb860 = bills.find((b) => b.bill_number === "SB860")!;
  assert.equal(sb860.title, "Virtual currency; fraud investigations and recovery.");
  assert.equal(sb860.chief_patron_name, "Russet Perry");
  assert.equal(sb860.chief_patron_party_code, "D");
  assert.equal(sb860.introduction_date, "11/18/2026");
  assert.deepEqual(categoryIdsOf(sb860), ["uncategorized"]);
  const sb861 = bills.find((b) => b.bill_number === "SB861")!;
  assert.equal(sb861.title, "Motor sports facility; action for private nuisance, civil immunity.");
  assert.equal(sb861.chief_patron_name, "William M. Stanley, Jr.");
  assert.equal(sb861.chief_patron_party_code, "R");
  assert.equal(sb861.introduction_date, "11/18/2026");
  assert.deepEqual(categoryIdsOf(sb861), ["uncategorized"]);
  const sb862 = bills.find((b) => b.bill_number === "SB862")!;
  assert.equal(sb862.title, "Electric utilities; construction of certain transmission lines, grid-enhancing technologies.");
  assert.equal(sb862.chief_patron_name, "Russet Perry");
  assert.equal(sb862.chief_patron_party_code, "D");
  assert.equal(sb862.introduction_date, "11/19/2026");
  assert.deepEqual(categoryIdsOf(sb862), ["uncategorized"]);
  const sb863 = bills.find((b) => b.bill_number === "SB863")!;
  assert.equal(sb863.title, "Schools, Childcare & Youth Orgs., volunteers & staff; Virginia Rap Back & criminal history reqmnts.");
  assert.equal(sb863.chief_patron_name, "Russet Perry");
  assert.equal(sb863.chief_patron_party_code, "D");
  assert.equal(sb863.introduction_date, "11/19/2026");
  assert.deepEqual(categoryIdsOf(sb863), ["uncategorized"]);
  const sj297 = bills.find((b) => b.bill_number === "SJ297")!;
  assert.equal(sj297.title, "Celebrating the life of Charles Gregory Hackworth.");
  assert.equal(sj297.chief_patron_name, "Christie New Craig");
  assert.equal(sj297.chief_patron_party_code, "R");
  assert.equal(sj297.introduction_date, "11/25/2026");
  assert.deepEqual(categoryIdsOf(sj297), ["uncategorized"]);
  const sj298 = bills.find((b) => b.bill_number === "SJ298")!;
  assert.equal(sj298.title, "Celebrating the life of the Honorable Janet Evans Denison Howell.");
  assert.equal(sj298.chief_patron_name, "L. Louise Lucas");
  assert.equal(sj298.chief_patron_party_code, "D");
  assert.equal(sj298.introduction_date, "11/30/2026");
  assert.deepEqual(categoryIdsOf(sj298), ["uncategorized"]);
  const sb864 = bills.find((b) => b.bill_number === "SB864")!;
  assert.equal(sb864.title, "Absentee voting, in person; available beginning 15 days prior to election.");
  assert.equal(sb864.chief_patron_name, "Christie New Craig");
  assert.equal(sb864.chief_patron_party_code, "R");
  assert.equal(sb864.introduction_date, "11/25/2026");
  assert.deepEqual(categoryIdsOf(sb864), ["uncategorized"]);
  const sb865 = bills.find((b) => b.bill_number === "SB865")!;
  assert.equal(sb865.title, "Firearms; carrying in certain locations, exemption for off-duty or retired law-enforcement officers.");
  assert.equal(sb865.chief_patron_name, "Christie New Craig");
  assert.equal(sb865.chief_patron_party_code, "R");
  assert.equal(sb865.introduction_date, "11/25/2026");
  assert.deepEqual(categoryIdsOf(sb865), ["uncategorized"]);
  const hb1536 = bills.find((b) => b.bill_number === "HB1536")!;
  assert.equal(hb1536.title, "Group homes and residential facilities; electronic monitoring in resident rooms.");
  assert.equal(hb1536.chief_patron_name, "R. Lee Ware");
  assert.equal(hb1536.chief_patron_party_code, "R");
  assert.equal(hb1536.introduction_date, "11/27/2026");
  assert.deepEqual(categoryIdsOf(hb1536), ["uncategorized"]);
  const sb866 = bills.find((b) => b.bill_number === "SB866")!;
  assert.equal(sb866.title, "License plates, stolen; requires Department of Motor Vehicles to cancel or invalidate, and replace.");
  assert.equal(sb866.chief_patron_name, "J.D. \"Danny\" Diggs");
  assert.equal(sb866.chief_patron_party_code, "R");
  assert.equal(sb866.introduction_date, "11/30/2026");
  assert.deepEqual(categoryIdsOf(sb866), ["uncategorized"]);
  const sb867 = bills.find((b) => b.bill_number === "SB867")!;
  assert.equal(sb867.title, "Firearms or explosive materials; carrying into Commonwealth buildings, exception for rest areas.");
  assert.equal(sb867.chief_patron_name, "J.D. \"Danny\" Diggs");
  assert.equal(sb867.chief_patron_party_code, "R");
  assert.equal(sb867.introduction_date, "11/30/2026");
  assert.deepEqual(categoryIdsOf(sb867), ["uncategorized"]);
  const sb868 = bills.find((b) => b.bill_number === "SB868")!;
  assert.equal(sb868.title, "Evidence; lighted vehicle headlights, lawful stop by law-enforcement officer, admissibility.");
  assert.equal(sb868.chief_patron_name, "J.D. \"Danny\" Diggs");
  assert.equal(sb868.chief_patron_party_code, "R");
  assert.equal(sb868.introduction_date, "11/30/2026");
  assert.deepEqual(categoryIdsOf(sb868), ["uncategorized"]);
  const sb869 = bills.find((b) => b.bill_number === "SB869")!;
  assert.equal(sb869.title, "Standards of Quality, specialized student support & nurse staffing requirements & ratios, waivers.");
  assert.equal(sb869.chief_patron_name, "Barbara A. Favola");
  assert.equal(sb869.chief_patron_party_code, "D");
  assert.equal(sb869.introduction_date, "11/30/2026");
  assert.deepEqual(categoryIdsOf(sb869), ["uncategorized"]);
  const sb870 = bills.find((b) => b.bill_number === "SB870")!;
  assert.equal(sb870.title, "Virginia Rap Back Service; criminal history record monitoring; public elementary and secondary schools.");
  assert.equal(sb870.chief_patron_name, "Stella G. Pekarsky");
  assert.equal(sb870.chief_patron_party_code, "D");
  assert.equal(sb870.introduction_date, "11/30/2026");
  assert.deepEqual(categoryIdsOf(sb870), ["uncategorized"]);
  const sb871 = bills.find((b) => b.bill_number === "SB871")!;
  assert.equal(sb871.title, "Electric utilities; renewable energy portfolio standard program.");
  assert.equal(sb871.chief_patron_name, "Bill DeSteph");
  assert.equal(sb871.chief_patron_party_code, "R");
  assert.equal(sb871.introduction_date, "11/30/2026");
  assert.deepEqual(categoryIdsOf(sb871), ["uncategorized"]);
  const sb872 = bills.find((b) => b.bill_number === "SB872")!;
  assert.equal(sb872.title, "Children in foster care; requires federal benefits applications, conservation of funds.");
  assert.equal(sb872.chief_patron_name, "Barbara A. Favola");
  assert.equal(sb872.chief_patron_party_code, "D");
  assert.equal(sb872.introduction_date, "12/1/2026");
  assert.deepEqual(categoryIdsOf(sb872), ["uncategorized"]);
  const sb873 = bills.find((b) => b.bill_number === "SB873")!;
  assert.equal(sb873.title, "Judges; raises to seven the max. number of general district court judges in 31st Judicial District.");
  assert.equal(sb873.chief_patron_name, "Jennifer D. Carroll Foy");
  assert.equal(sb873.chief_patron_party_code, "D");
  assert.equal(sb873.introduction_date, "12/2/2026");
  assert.deepEqual(categoryIdsOf(sb873), ["courts-justice"]);
  const sb874 = bills.find((b) => b.bill_number === "SB874")!;
  assert.equal(sb874.title, "Court Date Reminder Program; established, work group, report.");
  assert.equal(sb874.chief_patron_name, "Jennifer D. Carroll Foy");
  assert.equal(sb874.chief_patron_party_code, "D");
  assert.equal(sb874.introduction_date, "12/2/2026");
  assert.deepEqual(categoryIdsOf(sb874), ["courts-justice"]);
  const hb1537 = bills.find((b) => b.bill_number === "HB1537")!;
  assert.equal(hb1537.title, "Kratom; distributing, possessing with intent to distribute Va. Consumer Protection Act; penalties.");
  assert.equal(hb1537.chief_patron_name, "Hillary Pugh Kent");
  assert.equal(hb1537.chief_patron_party_code, "R");
  assert.equal(hb1537.introduction_date, "12/4/2026");
  assert.deepEqual(categoryIdsOf(hb1537), ["uncategorized"]);
  const hj318 = bills.find((b) => b.bill_number === "HJ318")!;
  assert.equal(hj318.title, "Rett Syndrome Awareness Month.");
  assert.equal(hj318.chief_patron_name, "Leslie Chambers Mehta");
  assert.equal(hj318.chief_patron_party_code, "D");
  assert.equal(hj318.introduction_date, "12/4/2026");
  assert.deepEqual(categoryIdsOf(hj318), ["uncategorized"]);
  const hr487 = bills.find((b) => b.bill_number === "HR487")!;
  assert.equal(hr487.title, "Celebrating the life of Raymond Faison, Jr.");
  assert.equal(hr487.chief_patron_name, "Joshua G. Cole");
  assert.equal(hr487.chief_patron_party_code, "D");
  assert.equal(hr487.introduction_date, "12/5/2026");
  assert.deepEqual(categoryIdsOf(hr487), ["uncategorized"]);
  const hr488 = bills.find((b) => b.bill_number === "HR488")!;
  assert.equal(hr488.title, "Commending Stafford Senior High School.");
  assert.equal(hr488.chief_patron_name, "Joshua G. Cole");
  assert.equal(hr488.chief_patron_party_code, "D");
  assert.equal(hr488.introduction_date, "12/5/2026");
  assert.deepEqual(categoryIdsOf(hr488), ["uncategorized"]);
  const sb843 = bills.find((b) => b.bill_number === "SB843")!;
  assert.ok(sb843.sponsors.some((s) => s.member_name === "Stella G. Pekarsky" && s.patron_type === "3 - Co-Patron"));
  assert.ok(sb843.sponsors.some((s) => s.member_name === "Sam Rasoul" && s.patron_type === "4 - Co-Patron"));
  for (const bill of ledger.new_filings) assert.equal(isNewFiling(bill), true);
  for (const bill of ledger.continued) assert.equal(isContinued(bill), true);
  for (const bill of continued) {
    assert.deepEqual(categoryIdsOf(bill), ["continued-uncategorized"]);
    assert.ok(bill.categories.every((c) => c.confidence === "unsupported"));
  }
});

test("default filters and sort keep every new filing", () => {
  assert.equal(filterBills(bills, {}).length, 143);
  assert.equal(filterBills(mixed, {}).length, 143);
  assert.equal(filterBills(mixed, { party: "R" }).length, 41);
  assert.equal(filterBills(continued, {}).length, 0);
  const sorted = sortBills(bills);
  assert.equal(sorted.length, 143);
  assert.deepEqual(new Set(sorted.map((b) => b.bill_number)), new Set(bills.map((b) => b.bill_number)));
  const newest = sorted[0]!;
  assert.equal(newest.bill_number, "HB1593");
  assert.equal(newest.introduction_date, "12/31/2026");
});

test("every bill is findable by its own number, title fragment, patron, category, chamber, party, and status", () => {
  for (const bill of bills) {
    const own: BillFilters = {
      q: bill.bill_number,
      category: bill.primary_category_id ?? categoryIdsOf(bill)[0],
      patron: bill.chief_patron_id ?? undefined,
      chamber: bill.chamber,
      party: bill.chief_patron_party_code ?? undefined,
      status: bill.status_label,
    };
    assert.equal(matchesFilters(bill, {}), true, bill.bill_number);
    assert.equal(matchesFilters(bill, { q: bill.bill_number }), true, bill.bill_number);
    const spaced = `${bill.bill_number.slice(0, 2)} ${bill.bill_number.slice(2)}`;
    assert.equal(matchesFilters(bill, { q: spaced }), true, spaced);
    const last = bill.chief_patron_name?.split(" ").pop();
    assert.ok(last, `${bill.bill_number} chief patron`);
    assert.equal(matchesFilters(bill, { q: last }), true, last);
    assert.equal(matchesFilters(bill, own), true, JSON.stringify(own));
    for (const id of categoryIdsOf(bill)) {
      assert.equal(matchesFilters(bill, { category: id }), true, `${bill.bill_number} ${id}`);
    }
  }
});

test("category counts include secondary tags and do not drop multi-category bills", () => {
  const counts = new Map(categoryCounts(ledger, bills).map((c) => [c.value, c.count]));
  const sb841 = bills.find((b) => b.bill_number === "SB841")!;
  for (const id of categoryIdsOf(sb841)) {
    const hits = filterBills(bills, { category: id });
    assert.ok(hits.some((b) => b.bill_number === "SB841"), id);
    assert.equal(hits.length, counts.get(id));
  }
  assert.ok(categoryIdsOf(sb841).length >= 2);
  const sum = [...counts.values()].reduce((n, c) => n + c, 0);
  const assigned = bills.reduce((n, b) => n + categoryIdsOf(b).length, 0);
  assert.equal(sum, assigned);
  assert.ok(sum > bills.length);
  for (const bill of bills) assert.ok(categoryIdsOf(bill).length > 0, bill.bill_number);
});

test("chamber, party, and status partitions cover every filing exactly once", () => {
  for (const key of ["chamber", "party", "status"] as const) {
    const groups = new Map<string, number>();
    for (const bill of bills) {
      // Jan 1: HB1593 and HB1594 (chief patron H0408, not in the roster snapshots) have no party; they fall in the "missing" party group.
      const value = key === "chamber" ? bill.chamber : key === "party" ? bill.chief_patron_party_code || "missing" : bill.status_label;
      assert.ok(value, `${bill.bill_number} ${key}`);
      groups.set(value!, (groups.get(value!) ?? 0) + 1);
    }
    let seen = 0;
    for (const [value, count] of groups) {
      const f: BillFilters = key === "chamber" ? { chamber: value } : key === "party" ? { party: value } : { status: value };
      const hits = filterBills(bills, f);
      assert.equal(hits.length, count, `${key}=${value}`);
      seen += hits.length;
    }
    assert.equal(seen, 143, key);
  }
});

test("patron filter keeps co-patron bills and does not invent a party for them", () => {
  const roem = patronOptions(bills).find((p) => p.label.includes("Roem"));
  assert.ok(roem, "Roem is a sponsor in the ledger");
  assert.equal(roem!.role, "Senator");
  assert.equal(roem!.party, null);
  const hits = filterBills(bills, { patron: roem!.value }).map((b) => b.bill_number).sort();
  assert.deepEqual(hits, ["SB839", "SB841", "SB843"]);
  const cherry = patronOptions(bills).find((p) => p.label.includes("Cherry"))!;
  assert.equal(cherry.role, "Delegate");
  assert.equal(cherry.party, "Republican");
  assert.deepEqual(
    filterBills(bills, { patron: cherry.value }).map((b) => b.bill_number).sort(),
    ["HB1532", "HB1533"],
  );
});

test("a filter excludes only non-matches", () => {
  const house = filterBills(bills, { chamber: "House" });
  assert.ok(house.length > 0 && house.length < 143);
  assert.ok(house.every((b) => b.chamber === "House"));
  const senateNumbers = new Set(bills.filter((b) => b.chamber === "Senate").map((b) => b.bill_number));
  for (const bill of house) assert.equal(senateNumbers.has(bill.bill_number), false);
  assert.equal(filterBills(bills, { q: "not-a-real-patron-xyz" }).length, 0);
  assert.equal(filterBills(bills, { category: "not-a-category" }).length, 0);
  const withSummary = bills.filter((b) => b.summary_plain);
  const without = bills.filter((b) => !b.summary_plain);
  assert.equal(withSummary.length, 143);
  assert.equal(without.length, 0);
  assert.ok(without.every((b) => b.summary_plain == null));
});

test("Republican and Democrat shortcuts follow the chief patron only", () => {
  const republican = filterBills(bills, { party: "R" });
  const democrat = filterBills(bills, { party: "D" });
  assert.deepEqual(republican.map((b) => b.bill_number).sort(), ["HB1532", "HB1533", "HB1534", "HB1536", "HB1537", "HB1538", "HB1539", "HB1540", "HB1541", "HB1542", "HB1543", "HB1544", "HB1545", "HB1550", "HB1551", "HB1571", "HB1572", "HB1573", "HB1574", "HB1577", "HB1578", "HB1582", "HJ321", "SB852", "SB854", "SB855", "SB856", "SB861", "SB864", "SB865", "SB866", "SB867", "SB868", "SB871", "SB890", "SB891", "SB892", "SB893", "SB894", "SJ297", "SR173"]);
  assert.equal(democrat.length, 100);
  assert.equal(republican.length + democrat.length + bills.filter((b) => !b.chief_patron_party_code).length, 143);
  assert.ok(republican.every((b) => b.chief_patron_party_code === "R" && b.chief_patron_party === "Republican"));
  assert.ok(democrat.every((b) => b.chief_patron_party_code === "D" && b.chief_patron_party === "Democrat"));
  for (const number of ["SB839", "SB841", "SB843"]) {
    assert.equal(democrat.some((b) => b.bill_number === number), true, number);
    assert.equal(republican.some((b) => b.bill_number === number), false, number);
  }
  assert.deepEqual(
    filterBills(bills, { party: "R", chamber: "House" }).map((b) => b.bill_number).sort(),
    ["HB1532", "HB1533", "HB1534", "HB1536", "HB1537", "HB1538", "HB1539", "HB1540", "HB1541", "HB1542", "HB1543", "HB1544", "HB1545", "HB1550", "HB1551", "HB1571", "HB1572", "HB1573", "HB1574", "HB1577", "HB1578", "HB1582", "HJ321"],
  );
  assert.deepEqual(filterBills(bills, { party: "D", q: "Favola" }).map((b) => b.bill_number).sort(), ["SB837", "SB844", "SB851", "SB857", "SB869", "SB872", "SB875", "SB877", "SB883", "SB889", "SB895"]);
  assert.equal(filterBills(bills, { party: "R", q: "Favola" }).length, 0);
  assert.deepEqual(filterBills(bills, { party: "R", q: "Cherry" }).map((b) => b.bill_number).sort(), ["HB1532", "HB1533"]);
  assert.equal(filterBills(bills, {}).length, 143);
  const energy = filterBills(bills, { category: "energy-data-centers" }).map((b) => b.bill_number);
  assert.ok(energy.includes("SB852") && energy.includes("SB856"));
});

test("continued subset stays separate from the 50 new filings", () => {
  assert.equal(filterBills(mixed, { filing: "continued" }).length, 443);
  assert.equal(filterBills(mixed, { filing: "continued", party: "R" }).length, 140);
  // Dec 17: departed 2026 members restored from official LIS 20261 sponsors; no chief patron is missing a party.
  assert.equal(filterBills(mixed, { filing: "continued", party: "D" }).length, 303);
  assert.equal(filterBills(mixed, { filing: "continued", party: "missing" }).length, 0);
  const restored: Record<string, string> = {
    HB1314: "Michelle Lopes Maldonado",
    HB635: "Michelle Lopes Maldonado",
    HB638: "Michelle Lopes Maldonado",
    HB377: "Elizabeth B. Bennett-Parker",
    HB382: "Elizabeth B. Bennett-Parker",
    HB96: "Elizabeth B. Bennett-Parker",
    SB318: "Adam P. Ebbin",
    SB638: "Adam P. Ebbin",
    SB760: "Adam P. Ebbin",
  };
  for (const [id, name] of Object.entries(restored)) {
    const bill = continued.find((b) => b.bill_number === id)!;
    assert.equal(bill.chief_patron_name, name, id);
    assert.equal(bill.chief_patron_party_code, "D", id);
  }
  assert.ok([...bills, ...continued].every((b) => Boolean(b.chief_patron_name)));
  const sb624 = continued.find((b) => b.bill_number === "SB624")!;
  assert.equal(sb624.chief_patron_name, "Saddam Azlan Salim");
  assert.equal(sb624.sponsors.length, 18);
  assert.ok(sb624.sponsors.some((s) => s.member_name === "Michelle Lopes Maldonado"));
  assert.equal(filterBills(mixed, { q: "HB1003" }).length, 0);
  assert.deepEqual(filterBills(mixed, { filing: "continued", q: "HB1003" }).map((b) => b.bill_number), ["HB1003"]);
  const backToNew = filterBills(mixed, { party: "R" });
  assert.equal(backToNew.length, 41);
  assert.ok(backToNew.every((b) => isNewFiling(b)));
  assert.equal(filterBills(mixed, { filing: "new", chamber: "Senate" }).length, bills.filter((b) => b.chamber === "Senate").length);
  assert.ok(filterBills(mixed, { filing: "continued", category: "energy-data-centers" }).length === 0);
  assert.equal(filterBills(mixed, { filing: "continued", category: "continued-uncategorized" }).length, 443);
});

test("search does not use summary text", () => {
  const hb = bills.find((b) => b.bill_number === "HB1532")!;
  assert.match(hb.summary_plain ?? "", /July 1, 2028/);
  assert.equal(hb.title.includes("July 1, 2028"), false);
  assert.equal(matchesFilters(hb, { q: "July 1, 2028" }), false);
  assert.equal(matchesFilters(hb, { q: "emergency dispatchers" }), true);
});


const JONES_ALL = ["HB278", "SB222", "SB355", "SB624", "SB728", "SB739", "SB740", "SB839", "SB840", "SB841", "SB842", "SB850", "SB886", "SB887", "SB888", "SB898", "SB899", "SB901", "SB902"];
const JONES_NEW = ["SB839", "SB840", "SB841", "SB842", "SB850", "SB886", "SB887", "SB888", "SB898", "SB899", "SB901", "SB902"];
const MCCLURE = ["HB1003", "HB1409", "HB278", "HB339", "HB35", "HB839", "HB865", "HB92", "HB96"];
const SD13 = ["HB1280", "SB274", "SB284", "SB287", "SB355", "SB475", "SB624", "SB678"];
const HD45 = ["HB1162", "HB13", "HB703"];

function hits(q: string): string[] {
  return mixed.filter((b) => matchesQuery(b, q)).map((b) => b.bill_number).sort();
}

function assertSameSet(actual: string[], expected: string[], label: string) {
  assert.deepEqual(actual, [...expected].sort(), label);
}

test("patronNamesOf includes the full member name and the short LIS name", () => {
  const sb839 = mixed.find((b) => b.bill_number === "SB839")!;
  const names = patronNamesOf(sb839);
  assert.ok(names.includes("Michael J. Jones"), names.join(" | "));
  assert.ok(names.includes("Jones"), names.join(" | "));
});

test("name queries tokenize and ignore middle initials and leftover honorifics", () => {
  assertSameSet(hits("Jones"), JONES_ALL, "Jones");
  assertSameSet(hits("Michael Jones"), JONES_ALL, "Michael Jones");
  assertSameSet(hits("Senator Michael J. Jones"), JONES_ALL, "Senator Michael J. Jones");
  assertSameSet(hits("Sen. Jones"), JONES_ALL, "Sen. Jones");
  assertSameSet(hits("Sen Jones"), JONES_ALL, "Sen Jones");
  // Default tracker view is new filings only.
  assertSameSet(
    filterBills(mixed, { q: "Senator Michael J. Jones" }).map((b) => b.bill_number).sort(),
    JONES_NEW,
    "new-filing view",
  );
});

test("Delegate Adele Y. McClure and Del. McClure find her House-patron bills", () => {
  assertSameSet(hits("Delegate Adele Y. McClure"), MCCLURE, "Delegate Adele Y. McClure");
  assertSameSet(hits("Del. McClure"), MCCLURE, "Del. McClure");
  // A Senate-title + House surname should not return her bills.
  assert.equal(hits("Sen. McClure").length, 0);
});

test("Sen / Delegate alone narrow to bills with a patron from that chamber", () => {
  const sen = hits("Senator");
  const del = hits("Delegate");
  assert.ok(sen.length > 0 && del.length > 0);
  for (const id of sen) {
    const bill = mixed.find((b) => b.bill_number === id)!;
    assert.ok(
      [bill.chief_patron_id, ...(bill.sponsors ?? []).map((s) => s.member_id)].some((m) => m?.startsWith("S")),
      id,
    );
  }
  for (const id of del) {
    const bill = mixed.find((b) => b.bill_number === id)!;
    assert.ok(
      [bill.chief_patron_id, ...(bill.sponsors ?? []).map((s) => s.member_id)].some((m) => m?.startsWith("H")),
      id,
    );
  }
  assert.equal(sen.length, mixed.filter((b) => [b.chief_patron_id, ...(b.sponsors ?? []).map((s) => s.member_id)].some((m) => m?.startsWith("S"))).length);
  assert.equal(del.length, mixed.filter((b) => [b.chief_patron_id, ...(b.sponsors ?? []).map((s) => s.member_id)].some((m) => m?.startsWith("H"))).length);
});

test("combinations AND together", () => {
  assertSameSet(hits("Sen Jones data"), ["SB841", "SB850"], "Sen Jones data");
  assert.deepEqual(hits("Sen Jones energy"), [], "Sen Jones energy has no official title hit");
});

test("forgiving Senate District 13 formats all match the same bills", () => {
  const variants = ["SD13", "SD-13", "SD 13", "S.D. 13", "Senate District 13", "SD013", "sd13"];
  for (const q of variants) assertSameSet(hits(q), SD13, q);
});

test("forgiving House District 45 formats all match the same bills", () => {
  const variants = ["HD45", "HD-45", "HD 45", "hd45", "H.D. 45", "House District 45", "District 45", "HD045", "45th"];
  for (const q of variants) assertSameSet(hits(q), HD45, q);
});

test("forgiving bill-number formats for real ledger bills, including leading zeros", () => {
  const cases: Record<string, string[]> = {
    SB852: ["SB852", "SB-852", "SB 852", "S.B. 852", "sb852", "SB0852", "sb 852"],
    HB1532: ["HB1532", "HB-1532", "HB 1532", "H.B. 1532", "hb1532", "HB01532"],
    HB13: ["HB13", "HB-13", "HB 13", "H.B. 13", "hb13", "HB013", "HB0013"],
    HJ14: ["HJ14", "HJ-14", "HJ 14", "H.J. 14", "hj14", "HJ014"],
    SJ31: ["SJ31", "SJ-31", "SJ 31", "S.J. 31", "sj31", "SJ031"],
    SR173: ["SR173", "SR-173", "SR 173", "S.R. 173", "sr173", "SR0173"],
    SR6: ["SR6", "SR-6", "SR 6", "S.R. 6", "sr6", "SR06"],
  };
  for (const [bill, variants] of Object.entries(cases)) {
    for (const q of variants) {
      assertSameSet(hits(q), [bill], `${q} -> ${bill}`);
    }
  }
});

test("bare bill prefixes select every bill of that kind, including the new HR resolutions", () => {
  assert.equal(hits("SB").length, 240);
  assert.ok(hits("SB").every((id) => id.startsWith("SB")));
  assert.equal(hits("HB").length, 319);
  assert.ok(hits("HB").every((id) => id.startsWith("HB")));
  assert.equal(hits("HJ").length, 18);
  assert.ok(hits("HJ").every((id) => id.startsWith("HJ")));
  assert.equal(hits("SJ").length, 4);
  assert.deepEqual(hits("SJ"), ["SJ297", "SJ298", "SJ299", "SJ31"].sort());
  assert.equal(hits("SR").length, 2);
  assert.deepEqual(hits("SR"), ["SR173", "SR6"].sort());
  assert.equal(hits("HR").length, 3);
  assert.deepEqual(hits("HR"), ["HR487", "HR488", "HR489"]);
  assert.deepEqual(hits("H.B."), hits("HB"));
  assert.deepEqual(hits("S.B."), hits("SB"));
});

test("H.B. and S.D. period forms do not break ordinary name tokens", () => {
  const name = parseBillQuery("Senator Michael J. Jones");
  assert.equal(name.patronChamber, "Senate");
  assert.deepEqual(name.tokens, ["michael", "jones"]);
  assert.equal(name.billPrefix, null);
  assert.equal(name.districtNumber, null);

  const bill = parseBillQuery("H.B. 1532");
  assert.equal(bill.billPrefix, "HB");
  assert.equal(bill.billDigits, "1532");
  assert.deepEqual(bill.tokens, []);

  const district = parseBillQuery("S.D. 13");
  assert.equal(district.districtChamber, "Senate");
  assert.equal(district.districtNumber, 13);
  assert.deepEqual(district.tokens, []);
  assert.equal(district.billPrefix, null);
});


const TODAY = { y: 2026, m: 11, d: 17 };

test("official filed dates parse from LIS M/D/YYYY and never invent a date", () => {
  assert.deepEqual(parseOfficialFiledDate("11/12/2026"), { y: 2026, m: 11, d: 12 });
  assert.deepEqual(parseOfficialFiledDate("9/17/2026"), { y: 2026, m: 9, d: 17 });
  assert.equal(parseOfficialFiledDate(""), null);
  assert.equal(parseOfficialFiledDate(null), null);
  assert.equal(parseOfficialFiledDate("2026-11-12"), null);
  assert.equal(parseOfficialFiledDate("11/31/2026"), null);
  assert.equal(formatFiledDate("11/12/2026"), "Nov 12, 2026");
  assert.equal(filedDateLabel(""), "Date not posted");
  assert.equal(filedDateLabel("not a date"), "Date not posted");
  assert.equal(daysSinceFiled("11/17/2026", TODAY), 0);
  assert.equal(daysSinceFiled("11/10/2026", TODAY), 7);
  assert.equal(daysSinceFiled("10/18/2026", TODAY), 30);
  assert.equal(daysSinceFiled("", TODAY), null);
});

test("filed-date windows and New badge use official dates relative to today in Eastern Time", () => {
  const todayBills = filterBills(bills, { filed: "today" }, TODAY);
  const week = filterBills(bills, { filed: "7d" }, TODAY);
  const month = filterBills(bills, { filed: "30d" }, TODAY);
  assert.deepEqual(todayBills.map((b) => b.bill_number).sort(), ["SB858", "SB859"]);
  assert.deepEqual(week.map((b) => b.bill_number).sort(), ["SB854", "SB855", "SB856", "SB857", "SB858", "SB859"]);
  assert.ok(week.every((b) => isNewlyFiled(b, TODAY)));
  assert.equal(month.length, 18);
  assert.ok(month.every((b) => daysSinceFiled(b.introduction_date, TODAY)! <= 30));
  assert.equal(month.some((b) => b.bill_number === "HB1534"), false); // 10/16/2026 is 32 days before Nov 17
  assert.equal(month.some((b) => b.bill_number === "HB1535"), true);
  const older = filterBills(bills, { filed: "older30" }, TODAY);
  assert.equal(older.length, 10);
  assert.ok(older.every((b) => daysSinceFiled(b.introduction_date, TODAY)! > 30));
  assert.equal(older.some((b) => b.bill_number === "HB1534"), true);
  assert.equal(older.some((b) => b.bill_number === "HB1535"), false);
  const counts = new Map(filedWindowCounts(bills, TODAY).map((row) => [row.value, row.count]));
  assert.equal(counts.get("today"), 2);
  assert.equal(counts.get("7d"), 6);
  assert.equal(counts.get("30d"), 18);
  assert.equal(counts.get("older30"), 10);
  assert.equal(isWithinFiledWindow("11/18/2026", "7d", TODAY), false);
  // 30 days is still Last 30 days; the next day is Older than 30 days. No gap or overlap.
  assert.equal(daysSinceFiled("10/18/2026", TODAY), 30);
  assert.equal(isWithinFiledWindow("10/18/2026", "30d", TODAY), true);
  assert.equal(isWithinFiledWindow("10/18/2026", "older30", TODAY), false);
  assert.equal(daysSinceFiled("10/17/2026", TODAY), 31);
  assert.equal(isWithinFiledWindow("10/17/2026", "30d", TODAY), false);
  assert.equal(isWithinFiledWindow("10/17/2026", "older30", TODAY), true);
  // Future official dates, like undated bills, match neither window.
  assert.equal(isWithinFiledWindow("11/18/2026", "30d", TODAY), false);
  assert.equal(isWithinFiledWindow("11/18/2026", "older30", TODAY), false);
  // Window still ANDs with other filters and does not invent dates for bills that lack one.
  assert.deepEqual(
    filterBills(bills, { filed: "7d", party: "R" }, TODAY).map((b) => b.bill_number).sort(),
    ["SB854", "SB855", "SB856"],
  );
  const undated = { ...bills[0]!, bill_number: "SB000", introduction_date: "" };
  assert.equal(isNewlyFiled(undated, TODAY), false);
  assert.equal(isWithinFiledWindow(undated.introduction_date, "30d", TODAY), false);
  assert.equal(isWithinFiledWindow(undated.introduction_date, "older30", TODAY), false);
  assert.equal(filedDateLabel(undated.introduction_date), "Date not posted");
  assert.equal(ledgerProblems({ ...ledger, new_filings: [...ledger.new_filings, undated] }).some((p) => p.includes("SB000") && p.includes("introduction_date")), false);
});

test("Older than 30 days is the complement of Last 30 days on the current filing set", () => {
  // Live page today: Friday, Nov 20, 2026, America/New_York.
  const asOf = { y: 2026, m: 11, d: 20 };
  assert.equal(daysSinceFiled("10/21/2026", asOf), 30);
  assert.equal(isWithinFiledWindow("10/21/2026", "30d", asOf), true);
  assert.equal(isWithinFiledWindow("10/21/2026", "older30", asOf), false);
  assert.equal(daysSinceFiled("10/20/2026", asOf), 31);
  assert.equal(isWithinFiledWindow("10/20/2026", "30d", asOf), false);
  assert.equal(isWithinFiledWindow("10/20/2026", "older30", asOf), true);
  const month = filterBills(bills, { filed: "30d" }, asOf);
  const older = filterBills(bills, { filed: "older30" }, asOf);
  assert.equal(month.length, 21);
  assert.equal(older.length, 11);
  // Bills filed after this asOf date (SJ297, SJ298, the 10 Dec 1 additions, SB873 and SB874, HB1537, and HJ318, HR487 and HR488) match neither window.
  assert.equal(month.length + older.length, bills.length - 111);
  const monthIds = new Set(month.map((b) => b.bill_number));
  const olderIds = new Set(older.map((b) => b.bill_number));
  const future = bills.filter((b) => !monthIds.has(b.bill_number) && !olderIds.has(b.bill_number)).map((b) => b.bill_number).sort();
  assert.deepEqual(future, ["HB1536", "HB1537", "HB1538", "HB1539", "HB1540", "HB1541", "HB1542", "HB1543", "HB1544", "HB1545", "HB1546", "HB1547", "HB1548", "HB1549", "HB1550", "HB1551", "HB1552", "HB1553", "HB1554", "HB1555", "HB1556", "HB1557", "HB1558", "HB1559", "HB1560", "HB1561", "HB1562", "HB1563", "HB1564", "HB1565", "HB1566", "HB1567", "HB1568", "HB1569", "HB1570", "HB1571", "HB1572", "HB1573", "HB1574", "HB1575", "HB1576", "HB1577", "HB1578", "HB1579", "HB1580", "HB1581", "HB1582", "HB1583", "HB1584", "HB1585", "HB1586", "HB1587", "HB1588", "HB1589", "HB1590", "HB1591", "HB1592", "HB1593", "HB1594", "HB1600", "HJ318", "HJ319", "HJ320", "HJ321", "HJ322", "HJ323", "HR487", "HR488", "HR489", "SB864", "SB865", "SB866", "SB867", "SB868", "SB869", "SB870", "SB871", "SB872", "SB873", "SB874", "SB875", "SB876", "SB877", "SB878", "SB879", "SB880", "SB881", "SB882", "SB883", "SB884", "SB885", "SB886", "SB887", "SB888", "SB889", "SB890", "SB891", "SB892", "SB893", "SB894", "SB895", "SB896", "SB897", "SB898", "SB899", "SB900", "SB901", "SB902", "SJ297", "SJ298", "SJ299"]);
  for (const bill of bills) {
    const inMonth = monthIds.has(bill.bill_number);
    const inOlder = olderIds.has(bill.bill_number);
    assert.equal(inMonth && inOlder, false, bill.bill_number);
    if (future.includes(bill.bill_number)) {
      assert.equal(inMonth || inOlder, false, bill.bill_number);
    } else {
      assert.equal(inMonth || inOlder, true, bill.bill_number);
    }
  }
  assert.deepEqual(
    older.map((b) => b.bill_number).sort(),
    ["HB1532", "HB1533", "HB1534", "HB1535", "SB837", "SB838", "SB839", "SB840", "SB841", "SB842", "SB843"],
  );
  const counts = new Map(filedWindowCounts(bills, asOf).map((row) => [row.value, row.count]));
  assert.equal(counts.get("30d"), 21);
  assert.equal(counts.get("older30"), 11);
  // Pill counts stay on the full current filing set and do not shrink when another filter is on.
  assert.deepEqual(
    filterBills(bills, { filed: "older30", party: "R" }, asOf).map((b) => b.bill_number).sort(),
    ["HB1532", "HB1533", "HB1534"],
  );
  assert.equal(counts.get("older30"), 11);
  const continuedCounts = new Map(filedWindowCounts(continued, asOf).map((row) => [row.value, row.count]));
  assert.equal(continuedCounts.get("30d"), 0);
  assert.equal(continuedCounts.get("older30"), 443);
  assert.equal(filterBills(continued, { filed: "older30", filing: "continued" }, asOf).length, 443);
});

test("New 2027 default sort is official filed date, newest first", () => {
  const sorted = sortBills(bills);
  assert.equal(sorted[0]?.bill_number, "HB1593");
  assert.equal(sorted[0]?.introduction_date, "12/31/2026");
  assert.deepEqual(
    sorted.slice(0, 6).map((b) => b.bill_number),
    ["HB1593", "HB1594", "SB898", "SB899", "SB901", "SB902"],
  );
  assert.deepEqual(
    sorted.slice(6, 19).map((b) => b.bill_number),
    ["HB1582", "HB1583", "HB1584", "HB1585", "HB1586", "HB1587", "HB1588", "HB1589", "HB1590", "HB1591", "HB1592", "HR489", "SB895"],
  );
  assert.deepEqual(
    sorted.slice(19, 26).map((b) => b.bill_number),
    ["SB896", "SB897", "HB1573", "HB1574", "HB1575", "HB1576", "HB1577"],
  );
  assert.deepEqual(
    sorted.slice(26, 31).map((b) => b.bill_number),
    ["HB1578", "HB1579", "HB1580", "HB1581", "SB890"],
  );
  assert.deepEqual(
    sorted.slice(31, 35).map((b) => b.bill_number),
    ["SB891", "SB892", "SB893", "SB894"],
  );
  const missingFirst = sortBills([
    { ...bills[0]!, bill_number: "SB000", introduction_date: "" },
    ...bills,
  ]);
  assert.equal(missingFirst[0]?.bill_number, "HB1593");
  assert.equal(missingFirst.at(-1)?.bill_number, "SB000");
});

test("Left in Committee status line replaces Continued from prior session only when failed and official action exist", () => {
  const left = continued.filter((b) => leftInCommitteeStatus(b));
  assert.equal(left.length, 443);
  const houseLeft = continued.filter((b) => displayStatus(b).startsWith("Left in Committee ("));
  assert.equal(houseLeft.length, 216);
  assert.ok(left.every((b) => b.status?.failed === true));
  assert.ok(houseLeft.every((b) => (b.status?.last_house_action ?? "").startsWith("Left in Committee ")));
  assert.ok(left.every((b) => b.status_label === "Continued from prior session"));
  const hb1003 = continued.find((b) => b.bill_number === "HB1003")!;
  assert.equal(displayStatus(hb1003), "Left in Committee (Transportation), 11/17/2026");
  assert.equal(hb1003.status_label, "Continued from prior session");
  const unchanged = continued.filter((b) => !leftInCommitteeStatus(b));
  assert.equal(unchanged.length, 0);
  assert.ok(continued.every((b) => displayStatus(b).startsWith("Left in ")));
  assert.equal(continued.filter((b) => displayStatus(b) === "Continued from prior session").length, 0);
  // Senate "Left in <committee>" actions now show the Senate committee line
  for (const [id, line] of [
    ["HB1238", "Left in Senate Committee (Agriculture, Conservation and Natural Resources), 11/17/2026"],
    ["SB228", "Left in Senate Committee (Finance and Appropriations), 11/17/2026"],
    ["SB393", "Left in Senate Committee (Finance and Appropriations), 11/17/2026"],
    ["SB624", "Left in Senate Committee (Courts of Justice), 11/17/2026"],
  ] as const) {
    const bill = continued.find((b) => b.bill_number === id)!;
    assert.equal(bill.status?.failed, true);
    assert.equal(displayStatus(bill), line);
  }
  // House "Left in <committee>" without the word Committee (HB1070)
  const hb1070 = continued.find((b) => b.bill_number === "HB1070")!;
  assert.equal(hb1070.status?.last_house_action, "Left in Courts of Justice");
  assert.equal(displayStatus(hb1070), "Left in House Committee (Courts of Justice), 11/17/2026");
  // new filings are untouched
  assert.ok(bills.every((b) => displayStatus(b) === b.status_label));
});

test("status filter and default view stay honest for Left in Committee cards", () => {
  assert.equal(filterBills(mixed, {}).length, 143);
  assert.equal(filterBills(mixed, { filing: "continued" }).length, 443);
  const transport = "Left in Committee (Transportation), 11/17/2026";
  const hits = filterBills(mixed, { filing: "continued", status: transport });
  assert.equal(hits.length, 8);
  assert.ok(hits.every((b) => displayStatus(b) === transport));
  assert.equal(filterBills(mixed, { filing: "continued", status: "Continued from prior session" }).length, 0);
  const options = statusOptions(continued);
  const leftOpts = options.filter((o) => o.value.startsWith("Left in Committee ("));
  const prior = options.find((o) => o.value === "Continued from prior session");
  assert.equal(leftOpts.reduce((n, o) => n + o.count, 0), 216);
  assert.equal(prior?.count ?? 0, 0);
  assert.equal(options.reduce((n, o) => n + o.count, 0), 443);
  // A status filter from the new-filing set still matches by the displayed label
  const referred = bills[0]!.status_label;
  assert.equal(filterBills(bills, { status: referred }).length, statusOptions(bills).find((o) => o.value === referred)?.count);
});

test("How to Use 2027 Virginia Bills: bullets name only filters that exist on the page", async () => {
  const { BILLS_HOWTO_BULLETS, BILLS_HOWTO_TITLE } = await import("./va2027-bills-howto.ts");
  const { FILED_WINDOWS } = await import("./virginia-2027-bills.ts");
  assert.equal(BILLS_HOWTO_TITLE, "How to Use 2027 Virginia Bills");
  const all = BILLS_HOWTO_BULLETS.join(" ");
  for (const w of FILED_WINDOWS) assert.ok(all.includes(w.label), w.label);
  for (const w of ["New 2027 filings", "Continued from 2026", "Chief patron party", "Patron, Chamber, Party, and Status", "Summary of Bill", "Left in Committee", "LIS"]) assert.ok(all.includes(w), w);
});
