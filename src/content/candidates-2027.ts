import { NEWS, type NewsItem } from "@/content/news";

/** Public taste only: name, office sought, locality, sourced status. No shop files. */
export type CandidateStatus = "declared" | "potential";

export type Candidate2027 = {
  id: string;
  name: string;
  officeSought: string;
  locality?: string;
  /** Only when a public news clip or filing supports it. */
  status?: CandidateStatus;
};

export const CANDIDATES_2027_DEK =
  "Declared and potential Democratic candidates for 2027 (House, Senate, local). 2027 also covers constitutional officers (Commonwealth's Attorney, Commissioner of Revenue, Treasurer, Sheriff) when a Democrat is sitting or declared. This is a name file, not the shop. Links to already-public news when we have them.";

export const CANDIDATES_2027_EMPTY =
  "No sourced 2027 Democratic candidates on this roster yet. Tips and corrections: @VaChangeAgent on X.";

/** Seed only people with a public source. Do not invent a caucus-wide list. */
export const CANDIDATES_2027: Candidate2027[] = [
  {
    id: "glen-pine",
    name: "Glen Pine",
    officeSought: "House of Delegates, District 5 (Democratic primary vs. Del. Kirk McPike)",
    locality: "Alexandria",
    status: "declared",
  },
  {
    id: "john-michael-forrest",
    name: "John Michael Forrest",
    officeSought: "House of Delegates, District 14 (Democratic primary vs. Del. Vivian Watts)",
    locality: "Fairfax County",
    status: "declared",
  },
  {
    id: "brittany-dunn-pirio",
    name: "Brittany Dunn-Pirio",
    officeSought: "Fairfax Commonwealth's Attorney",
    locality: "Fairfax County",
    status: "declared",
  },
  {
    id: "lisa-zargarpur",
    name: "Lisa Zargarpur",
    officeSought: "Prince William Coles District Supervisor",
    locality: "Prince William County",
    status: "declared",
  },
  {
    id: "juli-briskman",
    name: "Juli Briskman",
    officeSought: "Loudoun Chair",
    locality: "Loudoun County",
    status: "declared",
  },
  {
    id: "ryan-ruzic",
    name: "Ryan Ruzic",
    officeSought: "Loudoun Commonwealth's Attorney",
    locality: "Loudoun County",
    status: "declared",
  },
  {
    id: "rachna-sizemore-heizer",
    name: "Rachna Sizemore Heizer",
    officeSought: "Fairfax Braddock District Supervisor (reelection)",
    locality: "Fairfax County",
    status: "declared",
  },  {
    id: "rodney-willett",
    name: "Rodney Willett",
    officeSought: "House of Delegates, District 58 (reelection)",
    locality: "Henrico",
    status: "declared",
  },
  {
    id: "schuyler-vanvalkenburg",
    name: "Schuyler VanValkenburg",
    officeSought: "Virginia Senate, District 16 (reelection)",
    locality: "Henrico",
    status: "declared",
  },
  {
    id: "kimberly-pope-adams",
    name: "Kimberly Pope Adams",
    officeSought: "House of Delegates, District 82 (reelection)",
    locality: "Petersburg, Surry, Dinwiddie, Prince George",
    status: "declared",
  },
  {
    id: "phyllis-randall",
    name: "Phyllis Randall",
    officeSought: "Loudoun Chair (reelection)",
    locality: "Loudoun County",
    status: "declared",
  },
  {
    id: "andres-jimenez",
    name: "Andres Jimenez",
    officeSought: "Fairfax Mason District Supervisor (reelection)",
    locality: "Fairfax County",
    status: "declared",
  },
  {
    id: "melanie-meren",
    name: "Melanie Meren",
    officeSought: "Fairfax Board of Supervisors Chair (Democratic primary)",
    locality: "Fairfax County",
    status: "declared",
  },
  {
    id: "dalia-palchik",
    name: "Dalia Palchik",
    officeSought: "Fairfax Board of Supervisors Chair (Democratic primary)",
    locality: "Fairfax County",
    status: "declared",
  },
  {
    id: "mark-keam",
    name: "Mark Keam",
    officeSought: "Fairfax Board of Supervisors Chair (Democratic primary)",
    locality: "Fairfax County",
    status: "declared",
  },
  {
    id: "karl-frisch",
    name: "Karl Frisch",
    officeSought: "Fairfax Providence District Supervisor (Democratic primary vs. Bryan Graham)",
    locality: "Fairfax County",
    status: "declared",
  },
  {
    id: "bryan-graham",
    name: "Bryan Graham",
    officeSought: "Fairfax Providence District Supervisor",
    locality: "Fairfax County",
    status: "declared",
  },
  {
    id: "william-moore",
    name: "William Moore",
    officeSought: "Fairfax Sully District Supervisor (Democratic primary vs. Supervisor Kathy Smith)",
    locality: "Fairfax County",
    status: "declared",
  },
  {
    id: "kathy-smith",
    name: "Kathy Smith",
    officeSought: "Fairfax Sully District Supervisor (reelection)",
    locality: "Fairfax County",
    status: "declared",
  },
  {
    id: "walter-alcorn",
    name: "Walter Alcorn",
    officeSought: "Fairfax Hunter Mill District Supervisor (reelection)",
    locality: "Fairfax County",
    status: "declared",
  },
  {
    id: "dan-storck",
    name: "Dan Storck",
    officeSought: "Fairfax Mount Vernon District Supervisor (reelection)",
    locality: "Fairfax County",
    status: "declared",
  },
  {
    id: "natalie-nguyen-woodruff",
    name: "Natalie Nguyen Woodruff",
    officeSought: "Fairfax Springfield District Supervisor (planning to run)",
    locality: "Fairfax County",
    status: "potential",
  },
  {
    id: "josh-cole",
    name: "Josh Cole",
    officeSought: "State Senate, District 27 (currently Del., Stafford)",
    locality: "Stafford",
    status: "declared",
  },
  {
    id: "may-nivar",
    name: "May Nivar",
    officeSought: "House of Delegates, District 57 (reelection)",
    locality: "Henrico and Goochland",
    status: "declared",
  },
  {
    id: "atoosa-reaser",
    name: "Atoosa Reaser",
    officeSought: "House of Delegates, District 27 (reelection)",
    locality: "Loudoun County",
    status: "declared",
  },
  {
    id: "russet-perry",
    name: "Russet Perry",
    officeSought: "Virginia Senate, District 31 (reelection)",
    locality: "Loudoun and Fauquier",
    status: "declared",
  },
  {
    id: "deshundra-jefferson",
    name: "Deshundra Jefferson",
    officeSought: "Prince William Board of County Supervisors Chair (reelection)",
    locality: "Prince William County",
    status: "declared",
  },
  {
    id: "dan-helmer",
    name: "Dan Helmer",
    officeSought: "Fairfax County Board of Supervisors Chair",
    locality: "Fairfax County",
    status: "declared",
  },
  {
    id: "shavonda-fernandez",
    name: "Shavonda Fernandez",
    officeSought: "House of Delegates, District 77 (Democratic primary vs. Del. Charlie Schmidt)",
    locality: "Richmond",
    status: "declared",
  },
  {
    id: "barbara-favola",
    name: "Barbara Favola",
    officeSought: "Virginia Senate, District 40 (reelection)",
    locality: "Arlington",
    status: "declared",
  },
  {
    id: "paul-gilbert",
    name: "Paul Gilbert",
    officeSought: "Virginia Senate, District 35 (Democratic primary for Sen. Dave Marsden's seat)",
    locality: "Fairfax County",
    status: "declared",
  },
  {
    id: "saddam-azlan-salim",
    name: "Saddam Azlan Salim",
    officeSought: "Virginia Senate, District 37 (reelection)",
    locality: "Fairfax City, Falls Church, Fairfax County",
    status: "declared",
  },
  {
    id: "mike-williamson",
    name: "Mike Williamson",
    officeSought: "Virginia Senate, District 17 (Democratic primary vs. Del. Nadarius Clark)",
    locality: "Suffolk, Isle of Wight",
    status: "declared",
  },
  {
    id: "nadarius-clark",
    name: "Nadarius Clark",
    officeSought: "Virginia Senate, District 17 (Democratic primary vs. Mike Williamson; currently Del., HD-84)",
    locality: "Suffolk, Isle of Wight",
    status: "declared",
  },
  {
    id: "marty-martinez",
    name: "Marty Martinez",
    officeSought: "House of Delegates, District 29 (reelection)",
    locality: "Loudoun County",
    status: "declared",
  },
  {
    id: "jimmy-bierman",
    name: "Jimmy Bierman",
    officeSought: "Fairfax Dranesville District Supervisor (reelection)",
    locality: "Fairfax County",
    status: "declared",
  },
  {
    id: "jessica-burgess",
    name: "Jessica Burgess",
    officeSought: "House of Delegates, District 84 (Democratic nomination to succeed Del. Nadarius Clark)",
    locality: "Suffolk, Isle of Wight",
    status: "declared",
  },
  {
    id: "alis-wang",
    name: "Alis Wang",
    officeSought: "Virginia Senate, District 35 (Democratic nomination for Sen. Dave Marsden's seat)",
    locality: "Fairfax County",
    status: "declared",
  },
  {
    id: "mary-hayes",
    name: "Mary Hayes",
    officeSought: "Loudoun Ashburn District Supervisor",
    locality: "Loudoun County",
    status: "declared",
  },
  {
    id: "andrew-coolen",
    name: "Andrew Coolen",
    officeSought: "Loudoun Ashburn District Supervisor",
    locality: "Loudoun County",
    status: "declared",
  },
  {
    id: "oriella-mejia",
    name: "Oriella Mejia",
    officeSought: "Prince William Woodbridge District Supervisor",
    locality: "Prince William County",
    status: "declared",
  },
  {
    id: "carylee-carrington",
    name: "Carylee Carrington",
    officeSought: "Prince William Brentsville District Supervisor",
    locality: "Prince William County",
    status: "declared",
  },
  {
    id: "loree-williams",
    name: "Loree Williams",
    officeSought: "Prince William Woodbridge District Supervisor",
    locality: "Prince William County",
    status: "declared",
  },
  {
    id: "irene-shin",
    name: "Irene Shin",
    officeSought: "House of Delegates, District 8 (reelection)",
    locality: "Fairfax County",
    status: "declared",
  },
  {
    id: "vicky-hu",
    name: "Vicky Hu",
    officeSought: "Loudoun Sterling District Supervisor (Democratic nomination vs. Supervisor Koran Saines)",
    locality: "Loudoun County",
    status: "declared",
  },
  {
    id: "jennifer-boysko",
    name: "Jennifer Boysko",
    officeSought: "Virginia Senate, District 38 (reelection)",
    locality: "Fairfax County",
    status: "declared",
  },
  {
    id: "trivelle-gambrell",
    name: "Trivelle Gambrell",
    officeSought: "House of Delegates, District 84 (Democratic nomination to succeed Del. Nadarius Clark)",
    locality: "Suffolk",
    status: "declared",
  },
  {
    id: "shane-boswell",
    name: "Shane Boswell",
    officeSought: "House of Delegates, District 31",
    locality: "Clarke County",
    status: "declared",
  },
  {
    id: "harris-mahedavi",
    name: "Harris Mahedavi",
    officeSought: "Loudoun Ashburn District Supervisor",
    locality: "Loudoun County",
    status: "declared",
  },
  {
    id: "brian-allman",
    name: "Brian Allman",
    officeSought: "Loudoun Ashburn District Supervisor",
    locality: "Loudoun County",
    status: "declared",
  },
  {
    id: "matt-mullin",
    name: "Matt Mullin",
    officeSought: "Virginia Senate, District 35 (Democratic primary)",
    locality: "Fairfax County",
    status: "declared",
  },
  {
    id: "andrew-chen",
    name: "Andrew Chen",
    officeSought: "Virginia Senate, District 35 (Democratic primary)",
    locality: "Fairfax County",
    status: "declared",
  },
  {
    id: "tyler-ray",
    name: "Tyler Ray",
    officeSought: "Fairfax Mason District Supervisor",
    locality: "Fairfax County",
    status: "declared",
  },
];

export function newsForCandidate(name: string): NewsItem[] {
  const needle = name.trim().toLowerCase();
  if (!needle) return [];
  return NEWS.filter((item) => item.people.some((p) => p.name.toLowerCase() === needle));
}
