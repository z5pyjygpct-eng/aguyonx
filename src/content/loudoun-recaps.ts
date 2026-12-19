import { sortRecapsNewestFirst } from "./recap-sort";
import { LOUDOUN_RECAPS_BACKFILL } from "./loudoun-recaps-backfill";
/**
 * Loudoun BOS meeting recaps — one short page per meeting.
 *
 * HARD RULES (do not relax):
 *  - Decisions and votes come ONLY from official county records (eScribe
 *    minutes / Action Report / county-posted results). Cite and link each.
 *  - If the official record is not posted yet, say so and link the agenda.
 *    Never infer outcomes or votes from the video or the machine transcript.
 *  - "Moments" are neutral one-line topic labels + a video jump. Quotes, if
 *    any, must be verbatim from the transcript and flagged machine-transcribed;
 *    no speaker attribution unless the record clearly identifies the speaker.
 *  - Neutral tone. No commentary.
 */

export type RecapLink = { label: string; href: string };

export type RecapDecision = {
  /** Agenda item number, e.g. "14.g". */
  item: string;
  /** Plain description of the official action as recorded. */
  action: string;
  /** Official tally as recorded, e.g. "9-0" or "7-2 (Kershner, Letourneau opposed)". */
  tally?: string;
  source: RecapLink;
};

export type RecapAgendaItem = {
  num: string;
  title: string;
  /** Staff report on eScribe. */
  href?: string;
};

export type RecapAgendaGroup = {
  heading: string;
  dek?: string;
  items: RecapAgendaItem[];
};

export type RecapMoment = {
  /** Seconds into the meeting video. */
  seconds: number;
  /** Agenda item, when the moment maps to one. */
  item?: string;
  /** Neutral one-line description of the topic. */
  label: string;
  /** Optional verbatim machine-transcript quote (flagged on the page). */
  quote?: string;
};

export type RecapContextNote = { text: string; source: RecapLink };

export type LoudounRecap = {
  slug: string;
  /** Catalog meeting id (BOS LOUDOUN_MEETINGS or LCPS_MEETINGS). */
  meetingId: string;
  /** Venue for kicker / jump URL. Defaults to Board of Supervisors. */
  venue?: "loudoun-bos" | "loudoun-lcps";
  title: string;
  dateLabel: string;
  whenWhere: string;
  official: {
    /** True once minutes / Action Report with votes are posted and entered below. */
    votesPosted: boolean;
    /** When we last checked the county's posting (ET). */
    checkedLabel: string;
    note: string;
    links: RecapLink[];
  };
  decisions: RecapDecision[];
  context: RecapContextNote[];
  agenda: RecapAgendaGroup[];
  moments: RecapMoment[];
  /** Pilot: show Share controls (copy link / post on X) on each moment. */
  shareEnabled?: boolean;
  /** Short context for share text, e.g. "Loudoun BOS, Oct 6, 2026". */
  shareContext?: string;
  /**
   * Downloadable full machine transcript (built by scripts/ftm-transcript-download.mjs).
   * Omit until the files exist under public/.
   */
  transcriptDownloads?: {
    pdfUrl: string;
    txtUrl: string;
    /** Short size hint shown next to the PDF link, e.g. "76 pages". */
    pdfNote?: string;
  };
};

const ESCRIBE = "https://pub-loudoun.escribemeetings.com";
const doc = (id: number) => `${ESCRIBE}/FileStream.ashx?DocumentId=${id}`;
const ACTION_SEP15 =
  "https://lfportal.loudoun.gov/LFPortalinternet/0/edoc/1975550/09-15-26%20Business%20Meeting%20Action%20Report.pdf";
const ACTION_OCT6 =
  "https://lfportal.loudoun.gov/LFPortalInternet/0/edoc/1975929/Action%20Report%2010-06-26%20Business%20Meeting.pdf";
const ACTION_SEP9 =
  "https://lfportal.loudoun.gov/LFPortalinternet/0/edoc/1975535/09-09-26%20Public%20Hearing%20Action%20Report.pdf";
const ACTION_SEP1 =
  "https://lfportal.loudoun.gov/LFPortalinternet/0/edoc/1975185/09-01-26%20Business%20Meeting%20Action%20Report.pdf";

const ACTION_OCT14 =
  "https://lfportal.loudoun.gov/LFPortalinternet/0/edoc/1976056/10-14-26%20Public%20Hearing%20Action%20Report.pdf";
const ACTION_OCT20 =
  "https://lfportal.loudoun.gov/LFPortalinternet/0/edoc/1976200/10-20-26%20Business%20Meeting%20Action%20Report.pdf";
const ACTION_NOV5 = doc(2446);
const ACTION_NOV12 = doc(2599);
const ACTION_NOV17 = doc(2683);
const ACTION_DEC1 = doc(3125);
const ACTION_DEC9 = doc(3480);
const ACTION_DEC15 = doc(3549);
const ACTION_DEC16 = doc(3573);
const OCT20_AGENDA_HTML = `${ESCRIBE}/Meeting.aspx?Id=22e65f92-8862-46da-afba-f594bd09768a&Agenda=Agenda&lang=English`;
const OCT14_AGENDA_HTML = `${ESCRIBE}/Meeting.aspx?Id=7960f118-c668-45ef-a975-2362de95de1c&Agenda=Agenda&lang=English`;
const OCT6_AGENDA_HTML = `${ESCRIBE}/Meeting.aspx?Id=3a6eea40-36a8-49b2-9488-cedd456be4d9&Agenda=Agenda&lang=English`;
const SEP15_AGENDA_HTML = `${ESCRIBE}/Meeting.aspx?Id=79595442-81c5-4c63-add5-9a91a8d6300b&Agenda=Agenda&lang=English`;
const SEP9_AGENDA_HTML = `${ESCRIBE}/Meeting.aspx?Id=be4b3b17-ccfc-40f8-9ed4-0f8e705e0928&Agenda=Agenda&lang=English`;
const SEP1_AGENDA_HTML = `${ESCRIBE}/Meeting.aspx?Id=929244b6-a7bd-4399-b2dc-47491ce17657&Agenda=Agenda&lang=English`;
const LASERFICHE_BOS =
  "https://lfportal.loudoun.gov/LFPortalInternet/Browse.aspx?startid=1975792&dbid=0";

const granicusAgenda = (clipId: number) =>
  `https://loudoun.granicus.com/AgendaViewer.php?view_id=73&clip_id=${clipId}`;
const granicusAction = (clipId: number, metaId: number) =>
  `https://loudoun.granicus.com/MetaViewer.php?view_id=73&clip_id=${clipId}&meta_id=${metaId}`;
const BOARDDOCS_LCPS = "https://go.boarddocs.com/vsba/loudoun/Board.nsf/Public";
const boarddocsMeeting = (id: string) =>
  `https://go.boarddocs.com/vsba/loudoun/Board.nsf/goto?open&id=${id}`;

const LOUDOUN_RECAPS_RAW: LoudounRecap[] = [
  {
    slug: "bos-2026-12-16-committee-of-the-whole-work-session",
    meetingId: "escribe-4ffdae8c",
    venue: "loudoun-bos",
    title: "Board of Supervisors Committee of the Whole Work Session",
    dateLabel: "Wednesday, December 16, 2026",
    whenWhere: "5:00 p.m. · Board Room, Loudoun County Government Center · video 5h 11m",
    official: {
      votesPosted: true,
      checkedLabel: "Dec 19, 2026, 7:50 AM ET",
      note: "All 23 formal votes below are copied from the official Action Report (County Administrator memo dated Dec 18, 2026; eScribe DocumentId 3573). Consensus staff requests (other noise-sensitive uses, noise measurement/low-frequency definitions, co-located substations, Statement 7 rebalancing, retrofitting language, and Environmental Commission opinion on tree conservation) are noted in the Action Report without formal votes.",
      links: [
        { label: "Action Report (Dec 16, 2026, PDF)", href: ACTION_DEC16 },
        { label: "Agenda (eScribe)", href: "https://pub-loudoun.escribemeetings.com/Meeting.aspx?Id=4ffdae8c-d6ca-4aaa-aa41-61447228612e&Agenda=Agenda&lang=English" },
        { label: "Meeting video (eScribe)", href: "https://pub-loudoun.escribemeetings.com/VideoStream.aspx?MeetingId=4ffdae8c-d6ca-4aaa-aa41-61447228612e" },
      ],
    },
    decisions: [
      {
        item: "3.a",
        action:
          "Setbacks (ZOAM 4.06.02.G.1.a): Directed staff to require data center buildings, mechanical yards, and associated equipment to be set back at least 1,000 feet from property lines of residential properties/districts and school property boundaries (motion by Supervisor Saines, seconded by Supervisor TeKrony).",
        tally: "6-1-2 (Supervisor Umstattd opposed; Supervisors Kershner and Letourneau absent)",
        source: { label: "Dec 16, 2026 Action Report", href: ACTION_DEC16 },
      },
      {
        item: "3.a",
        action:
          "Setbacks (ZOAM 4.06.02.G.1.a.1): Directed staff to amend the Modification of Residential Setback first sentence to apply to data centers that received an occupancy permit prior to March 18, 2025 (motion by Vice Chair Turner, seconded by Chair Randall).",
        tally: "5-2-2 (Supervisors Briskman and Umstattd opposed; Supervisors Kershner and Letourneau absent)",
        source: { label: "Dec 16, 2026 Action Report", href: ACTION_DEC16 },
      },
      {
        item: "3.a",
        action:
          "Setbacks (ZOAM 4.07.09.I.1 & 2): Directed staff to require all electrical substations to be a minimum of 1,000 feet from a residential use (motion by Supervisor Saines, seconded by Chair Randall).",
        tally: "6-1-2 (Supervisor Umstattd opposed; Supervisors Kershner and Letourneau absent)",
        source: { label: "Dec 16, 2026 Action Report", href: ACTION_DEC16 },
      },
      {
        item: "3.a",
        action:
          "Setbacks (ZOAM 4.07.02.B.2.a.4): Directed staff to require battery energy storage systems (BESS) to be at least 1,000 feet from a residential use (motion by Supervisor TeKrony, seconded by Supervisor Saines).",
        tally: "4-3-2 (Supervisors Glass, Turner, and Umstattd opposed; Supervisors Kershner and Letourneau absent)",
        source: { label: "Dec 16, 2026 Action Report", href: ACTION_DEC16 },
      },
      {
        item: "3.a",
        action:
          "Setbacks (ZOAM 4.07.12.B.4): Directed staff to require on-site power generation facilities to be at least 1,000 feet from a residential use and from school properties (motion by Supervisor Saines, seconded by Supervisor TeKrony).",
        tally: "6-1-2 (Supervisor Umstattd opposed; Supervisors Kershner and Letourneau absent)",
        source: { label: "Dec 16, 2026 Action Report", href: ACTION_DEC16 },
      },
      {
        item: "3.a",
        action:
          "Minor Additions and Non-Conformity (ZOAM 1.03.03.B.1.c): Directed that all additions resulting in an expansion to administratively approved data center buildings require Special Exception (SPEX) approval (Alternate motion by Vice Chair Turner, seconded by Chair Randall, as amended).",
        tally: "6-1-2 (Supervisor Umstattd opposed; Supervisors Kershner and Letourneau absent)",
        source: { label: "Dec 16, 2026 Action Report", href: ACTION_DEC16 },
      },
      {
        item: "3.a",
        action:
          "Minor Additions and Non-Conformity (ZOAM draft 1.03.03.B.2): Directed staff to amend Legislative Review and Approval so improvements or enlargements submitted under Subsection 1.03.03.B.1 require legislative approval by the Board of Supervisors (motion by Vice Chair Turner, seconded by Chair Randall).",
        tally: "6-1-2 (Supervisor Umstattd opposed; Supervisors Kershner and Letourneau absent)",
        source: { label: "Dec 16, 2026 Action Report", href: ACTION_DEC16 },
      },
      {
        item: "3.a",
        action:
          "Backup Generators and Power Generation (CPAM): Directed staff to draft language preferring a mix of diesel backup generators, fuel cells, energy storage systems, and/or other appropriate alternatives to reduce the total number of required backup diesel generators (Alternate motion by Supervisor Saines, seconded by Supervisor Glass).",
        tally: "7-0-2 (Supervisors Kershner and Letourneau absent)",
        source: { label: "Dec 16, 2026 Action Report", href: ACTION_DEC16 },
      },
      {
        item: "3.a",
        action:
          "Backup Generators and Power Generation (ZOAM 4.06.02.G.8.a.1): Directed staff to limit routine testing May 1 through September 30 (Monday–Friday, 4:00–8:00 p.m.) to a maximum of two hours (consecutive or nonconsecutive) and prohibit testing on federal, state, and county holidays (motion by Supervisor Saines, seconded by Chair Randall).",
        tally: "7-0-2 (Supervisors Kershner and Letourneau absent)",
        source: { label: "Dec 16, 2026 Action Report", href: ACTION_DEC16 },
      },
      {
        item: "3.a",
        action:
          "Backup Generators and Power Generation (CPAM Action 6.4.J): Directed staff to monitor the evolution of emerging technologies including regulatory requirements, safety considerations, public acceptance, and feasibility for non-traditional uses (motion by Supervisor TeKrony, seconded by Chair Randall).",
        tally: "7-0-2 (Supervisors Kershner and Letourneau absent)",
        source: { label: "Dec 16, 2026 Action Report", href: ACTION_DEC16 },
      },
      {
        item: "3.a",
        action:
          "Backup Generators and Power Generation (CPAM): Directed staff to remove the option of natural gas turbines and natural gas reciprocating engines for on-site power generation (motion by Supervisor TeKrony, seconded by Supervisor Saines).",
        tally: "6-2-1 (Supervisors Turner and Umstattd opposed; Supervisor Kershner absent)",
        source: { label: "Dec 16, 2026 Action Report", href: ACTION_DEC16 },
      },
      {
        item: "3.a",
        action:
          "Backup Generators and Power Generation (ZOAM Ch. 12): Directed staff to amend the definition of Temporary Power Generation and return to the Board with amended language for review (Alternate motion by Chair Randall, seconded by Supervisor TeKrony).",
        tally: "8-0-1 (Supervisor Kershner absent)",
        source: { label: "Dec 16, 2026 Action Report", href: ACTION_DEC16 },
      },
      {
        item: "3.a",
        action:
          "Battery Energy Storage Systems (ZOAM Table 3.02.05-1): Directed staff to require a Special Exception (SPEX) for energy storage systems above a certain threshold in all districts (motion by Vice Chair Turner, seconded by Supervisor TeKrony).",
        tally: "7-0-2 (Supervisors Kershner and Umstattd absent)",
        source: { label: "Dec 16, 2026 Action Report", href: ACTION_DEC16 },
      },
      {
        item: "3.a",
        action:
          "Substations (ZOAM Ch. 12): Directed staff to amend the Substation, Electrical definition to cover utility- or customer-owned facilities including air-insulated, gas-insulated, hybrid, indoor, outdoor, switching, converter, or collector transition substations (motion by Vice Chair Turner, seconded by Chair Randall).",
        tally: "7-0-2 (Supervisors Kershner and Umstattd absent)",
        source: { label: "Dec 16, 2026 Action Report", href: ACTION_DEC16 },
      },
      {
        item: "3.a",
        action:
          "Substations (ZOAM): Directed staff to research and return to the Board with definitions of a reliability substation and what is not a reliability substation (motion by Supervisor Saines, seconded by Chair Randall).",
        tally: "7-0-2 (Supervisors Kershner and Umstattd absent)",
        source: { label: "Dec 16, 2026 Action Report", href: ACTION_DEC16 },
      },
      {
        item: "3.a",
        action:
          "Substations (ZOAM 4.07.09.K): Directed staff to delete Section 4.07.09.K under electrical substations from the Zoning Ordinance (motion by Supervisor TeKrony, seconded by Vice Chair Turner).",
        tally: "7-0-2 (Supervisors Kershner and Umstattd absent)",
        source: { label: "Dec 16, 2026 Action Report", href: ACTION_DEC16 },
      },
      {
        item: "3.a",
        action:
          "Policy Language (CPAM Ch. 3 Strategy 2.6): Directed staff to add an action under Groundwater Resources stating that no data center development is permitted to rely on groundwater or install wells for any onsite water needs including onsite power generation, backup water, and cooling systems (motion by Supervisor TeKrony, seconded by Chair Randall).",
        tally: "7-0-2 (Supervisors Kershner and Umstattd absent)",
        source: { label: "Dec 16, 2026 Action Report", href: ACTION_DEC16 },
      },
      {
        item: "3.a",
        action:
          "Policy Language (CPAM, divided Motion 1): Directed staff to include a statement that data centers are not envisioned in the rural policy area (motion by Supervisor TeKrony, seconded by Chair Randall).",
        tally: "7-0-2 (Supervisors Kershner and Umstattd absent)",
        source: { label: "Dec 16, 2026 Action Report", href: ACTION_DEC16 },
      },
      {
        item: "3.a",
        action:
          "Policy Language (CPAM, divided Motion 2, as amended): Directed staff to amend the 2019 General Plan to remove the reference to the Leesburg Joint Land Management Area (JLMA) as a growth area for data centers and utility substations, and to hold a discussion with the Leesburg Town Council and staff (motion by Supervisor TeKrony, seconded by Chair Randall; friendly amendment by Chair Randall).",
        tally: "6-0-2-1 (Supervisors Kershner and Umstattd absent; Supervisor Letourneau abstained)",
        source: { label: "Dec 16, 2026 Action Report", href: ACTION_DEC16 },
      },
      {
        item: "3.a",
        action:
          "Other Standards (ZOAM 10.11.11.B.2.g): Directed staff to include transmission lines in the Concept Development Plan (motion by Vice Chair Turner, seconded by Supervisor Letourneau).",
        tally: "7-0-2 (Supervisors Kershner and Umstattd absent)",
        source: { label: "Dec 16, 2026 Action Report", href: ACTION_DEC16 },
      },
      {
        item: "3.a",
        action:
          "Definitions (ZOAM): Directed staff to amend the Data Center definition to remove accessory infrastructure and uses and supporting equipment and infrastructure (motion by Supervisor TeKrony, seconded by Supervisor Briskman).",
        tally: "7-0-2 (Supervisors Kershner and Umstattd absent)",
        source: { label: "Dec 16, 2026 Action Report", href: ACTION_DEC16 },
      },
      {
        item: "3.a",
        action:
          "Definitions (ZOAM, as amended): Directed staff to draft Zoning Ordinance language permitting painted or drawn murals on data center walls and to research lighting options for murals and return with recommendations (motion by Chair Randall, seconded by Supervisor Glass; friendly amendment by Supervisor Letourneau).",
        tally: "7-0-2 (Supervisors Kershner and Umstattd absent)",
        source: { label: "Dec 16, 2026 Action Report", href: ACTION_DEC16 },
      },
      {
        item: "3.a",
        action:
          "Referral to Planning Commission: Forwarded CPAM-2025-0001 and ZOAM-2025-0002, as amended during the December 16, 2026 Committee of the Whole Work Session, to the Planning Commission for review and recommendation (motion by Chair Randall, seconded by Vice Chair Turner).",
        tally: "7-0-2 (Supervisors Kershner and Umstattd absent)",
        source: { label: "Dec 16, 2026 Action Report", href: ACTION_DEC16 },
      },
    ],
    context: [],
    agenda: [
      {
        heading: "Action Items (Committee of the Whole)",
        dek: "Single work-session item covering Data Center Standards and Locations Phase 2 (CPAM-2025-0001 and ZOAM-2025-0002), forwarded to the Planning Commission.",
        items: [
          { num: "3.a", title: "CPAM-2025-0001 & ZOAM-2025-0002, Data Center Standards and Locations Phase 2 (Countywide)", href: doc(3485) },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-12-16-committee-of-the-whole-work-session.pdf",
      txtUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-12-16-committee-of-the-whole-work-session.txt",
      pdfNote: "67 pages",
    },
    shareContext: "Loudoun BOS, Dec 16, 2026",
    moments: [
      { seconds: 553, item: "1", label: "Remote participation announcements and opening preliminaries." },
      { seconds: 1104, item: "2", label: "Pledge of Allegiance." },
      { seconds: 1327, item: "3.a", label: "DPZ staff overview of CPAM-2025-0001 and ZOAM-2025-0002 (Data Center Standards and Locations Phase 2)." },
      { seconds: 1370, item: "3.a", label: "Topic: Setbacks for data centers, substations, battery storage, and on-site power generation." },
      { seconds: 4581, item: "3.a", label: "Topic: Minor additions and non-conforming data center structures." },
      { seconds: 7093, item: "3.a", label: "Topic: Backup generators and on-site power generation." },
      { seconds: 11026, label: "Board takes a dinner recess." },
      { seconds: 12952, label: "Board reconvenes from recess." },
      { seconds: 13248, item: "3.a", label: "Topic: Noise standards and noise-sensitive uses." },
      { seconds: 13609, item: "3.a", label: "Topic: Battery Energy Storage Systems (BESS)." },
      { seconds: 14284, item: "3.a", label: "Topic: Electrical substations." },
      { seconds: 16212, item: "3.a", label: "Topic: Comprehensive Plan policy language (groundwater, rural policy area, Leesburg JLMA)." },
      { seconds: 17298, item: "3.a", label: "Topic: Other standards (transmission lines on Concept Development Plans and tree conservation)." },
      { seconds: 17878, item: "3.a", label: "Topic: Definitions and murals on data center walls." },
      { seconds: 18579, item: "3.a", label: "Referral of CPAM-2025-0001 and ZOAM-2025-0002 to the Planning Commission and adjournment." },
    ],
  },

  // --- 2026-12-18 morning: Dec 15 BOS Business Meeting (Whisper transcript + Action Report memo dated Dec 17, eScribe DocumentId 3549) ---
  {
    slug: "bos-2026-12-15-business-meeting",
    shareEnabled: true,
    shareContext: "Loudoun BOS, Dec 15, 2026",
    meetingId: "escribe-2a965834",
    title: "Board of Supervisors Business Meeting",
    dateLabel: "Tuesday, Dec 15, 2026",
    whenWhere: "Board Room, Government Center, Leesburg · video 3h 39m",
    official: {
      votesPosted: true,
      checkedLabel: "Dec 18, 2026, 7:55 AM ET",
      note: "Votes and outcomes below are taken from the county Action Report (memo dated Dec 17, 2026).",
      links: [
        { label: "Agenda (eScribe)", href: "https://pub-loudoun.escribemeetings.com/Meeting.aspx?Id=2a965834-12e8-4343-a1cd-dd771a8f5dfc&Agenda=Agenda&lang=English" },
        { label: "Action Report (PDF)", href: ACTION_DEC15 },
        { label: "Meeting video (eScribe)", href: "https://pub-loudoun.escribemeetings.com/VideoStream.aspx?MeetingId=2a965834-12e8-4343-a1cd-dd771a8f5dfc" },
        { label: "County document folder for Board meetings", href: LASERFICHE_BOS },
      ],
    },
    decisions: [
      {
        item: "4",
        action:
          "Consent Agenda adopted, approving items 7a, 7b, 7c, 7d, 11a, 12a, 13a, 13b (as amended by the Alternate Motion read into the record), 14a, 14c, 14d, 14e, and 14f (motion by Chair Randall, seconded by Vice Chair Turner).",
        tally: "7-0-2 (Supervisors Briskman and Kershner absent)",
        source: { label: "Dec 15, 2026 Action Report", href: ACTION_DEC15 },
      },
      {
        item: "7.a",
        action:
          "Resolution to Honor the Life and Service of Former Broad Run District Supervisor David G. McWatters approved (motion by Chair Randall, seconded by Vice Chair Turner). Consent item.",
        tally: "7-0-2 (Supervisors Briskman and Kershner absent)",
        source: { label: "Dec 15, 2026 Action Report", href: ACTION_DEC15 },
      },
      {
        item: "7.b",
        action:
          "Resolution to Recognize ADAMS Scouting America Troop 1576 Eagle Scout Shayaan Ashraf approved (motion by Chair Randall, seconded by Vice Chair Turner). Consent item.",
        tally: "7-0-2 (Supervisors Briskman and Kershner absent)",
        source: { label: "Dec 15, 2026 Action Report", href: ACTION_DEC15 },
      },
      {
        item: "7.c",
        action:
          "Resolution to Recognize ADAMS Scouting America Troop 1576 Eagle Scout Zayd Ahmed Qidwai approved (motion by Chair Randall, seconded by Vice Chair Turner). Consent item.",
        tally: "7-0-2 (Supervisors Briskman and Kershner absent)",
        source: { label: "Dec 15, 2026 Action Report", href: ACTION_DEC15 },
      },
      {
        item: "7.d",
        action:
          "Resolution to Recognize ADAMS Scouting America Troop 1576 Eagle Scout Shafi Noor Uddin approved (motion by Chair Randall, seconded by Vice Chair Turner). Consent item.",
        tally: "7-0-2 (Supervisors Briskman and Kershner absent)",
        source: { label: "Dec 15, 2026 Action Report", href: ACTION_DEC15 },
      },
      {
        item: "11.a",
        action:
          "FY 2027 CIP amended to establish a capital project and move $2,360,000 from IT Contingency to the Capital Projects Fund to replace the Kinship Platform (Family Services Case Management Information System), and Purchasing Agent authorized to increase Carahsoft Technology Corp Software Solutions and Services contract award authority by $1,500,000 to $5,500,000 (FGOEDC recommendation; motion by Chair Randall, seconded by Vice Chair Turner). Consent item.",
        tally: "7-0-2 (Supervisors Briskman and Kershner absent)",
        source: { label: "Dec 15, 2026 Action Report", href: ACTION_DEC15 },
      },
      {
        item: "12.a",
        action:
          "Agricultural and Forestal District Program 2026 Annual Report endorsed (TLUC recommendation; motion by Chair Randall, seconded by Vice Chair Turner). Consent item.",
        tally: "7-0-2 (Supervisors Briskman and Kershner absent)",
        source: { label: "Dec 15, 2026 Action Report", href: ACTION_DEC15 },
      },
      {
        item: "13.a",
        action:
          "Joint Board of Supervisors and School Board Committee 2027 Schedule of Meetings approved (Joint Committee recommendation; motion by Chair Randall, seconded by Vice Chair Turner). Consent item.",
        tally: "7-0-2 (Supervisors Briskman and Kershner absent)",
        source: { label: "Dec 15, 2026 Action Report", href: ACTION_DEC15 },
      },
      {
        item: "13.b",
        action:
          "Revised 2026–2027 Joint Board of Supervisors and School Board Committee Work Plan approved with the amendment that the Repurposing Schools for Other Public Uses topic be removed and remanded back to the Joint Committee for further discussion (motion by Chair Randall, seconded by Vice Chair Turner). Consent item.",
        tally: "7-0-2 (Supervisors Briskman and Kershner absent)",
        source: { label: "Dec 15, 2026 Action Report", href: ACTION_DEC15 },
      },
      {
        item: "14.a",
        action:
          "Appointments confirmed: Louise Zwicker (Advisory Plans Examiner Board, term expires 12/14/2030), Jacqueline Melton and Anthony Totman (Community Services Board, terms expire 6/30/2029), Thomas Saxon (Leesburg Executive Airport Commission, term expires 12/14/2028), Terrence Allen (Loudoun Water, term expires 12/31/2030), and Tim Cox (Transit Advisory Board, Sterling District, term expires 12/31/2027) (motion by Chair Randall, seconded by Vice Chair Turner). Consent item.",
        tally: "7-0-2 (Supervisors Briskman and Kershner absent)",
        source: { label: "Dec 15, 2026 Action Report", href: ACTION_DEC15 },
      },
      {
        item: "14.c",
        action:
          "Administrative Items Report of December 15, 2026 approved, including: FY 2027 budget adjustments (+$68,944.54 General Fund, +$1,429,400 Rental Assistance Program Fund, +$515,216.37 State and Federal Grant Fund) (14.c.1); FY 2025 Byrne JAG grant application and acceptance (14.c.2); Albertsons opioid settlement resolution (14.c.3); Fred Dodds reactivated as Designated Plans Examiner (14.c.4); RDAB-2000-0003 Kirk Branch Road VDOT Form AM 4.3 (14.c.5); Deed of Partial Vacation and Boundary Line Adjustment (14.c.6); 108-day timeline extension to April 30, 2027 for Planning Commission action on LEGI-2025-0038 Firehouse Substation (14.c.7); acceptance of estate bequest for Animal Services / Animal Program Trust Fund (14.c.8); amended Resolution of Intent to Amend CPAM-2025-0001 & ZOAM-2025-0002 Data Center Standards and Locations Phase 2 (14.c.9); and Board minutes Attachments 1–6 (14.c.10) (motion by Chair Randall, seconded by Vice Chair Turner). Consent item.",
        tally: "7-0-2 (Supervisors Briskman and Kershner absent)",
        source: { label: "Dec 15, 2026 Action Report", href: ACTION_DEC15 },
      },
      {
        item: "14.d",
        action:
          "Resolution of Intent to Amend the Loudoun County Zoning Ordinance (ZOAM-2026-0007), Land Subdivision and Development Ordinance (DOAM-2026-0006), and Chapters 1096, 1410, and 1602 of the Codified Ordinances adopted (motion by Chair Randall, seconded by Vice Chair Turner). Consent item.",
        tally: "7-0-2 (Supervisors Briskman and Kershner absent)",
        source: { label: "Dec 15, 2026 Action Report", href: ACTION_DEC15 },
      },
      {
        item: "14.e",
        action:
          "Response to Board Member Initiative on Addressing Homelessness and Housing Instability: accepted $125,000 grant under MOA with the Community Foundation for Loudoun and Northern Fauquier Counties, appropriated up to $175,000 in County funds, and authorized execution of the MOA (motion by Chair Randall, seconded by Vice Chair Turner). Consent item.",
        tally: "7-0-2 (Supervisors Briskman and Kershner absent)",
        source: { label: "Dec 15, 2026 Action Report", href: ACTION_DEC15 },
      },
      {
        item: "14.f",
        action:
          "Loudoun County Transit Title VI 2026 Program Update, Service Standards Monitoring Results, and Major Service Change, Disparate Impact, and Disproportionate Burden policies acknowledged and approved (motion by Chair Randall, seconded by Vice Chair Turner). Consent item.",
        tally: "7-0-2 (Supervisors Briskman and Kershner absent)",
        source: { label: "Dec 15, 2026 Action Report", href: ACTION_DEC15 },
      },
      {
        item: "14.g",
        action:
          "FY 2027 CIP amendment endorsed directing staff to execute a budget adjustment of $160,600 from Project Management Consulting Services to a newly established capital account in the Capital Projects Fund for the Richland Forest Cut-Through Traffic Study (motion by Chair Randall, seconded by Supervisor TeKrony).",
        tally: "6-0-1-2 (Supervisor Briskman absent; Supervisors Letourneau and Randall abstained)",
        source: { label: "Dec 15, 2026 Action Report", href: ACTION_DEC15 },
      },
      {
        item: "14.h",
        action:
          "LEGI-2026-0008, Old Arcola Residential: ZCPA-2026-0005 deferred to the January 20, 2027 Board Business Meeting at the applicant’s request.",
        tally: "Deferred (no vote)",
        source: { label: "Dec 15, 2026 Action Report", href: ACTION_DEC15 },
      },
      {
        item: "14.i",
        action:
          "LEGI-2025-0001, Western Loudoun Recreation Complex: SPEX-2025-0012, SPEX-2025-0013, & SPEX-2026-0033 approved, subject to Conditions of Approval dated November 16, 2026, and based on Findings for Approval (Attachments 1 and 2) (motion by Supervisor Kershner, seconded by Chair Randall).",
        tally: "8-0-1 (Supervisor Briskman absent)",
        source: { label: "Dec 15, 2026 Action Report", href: ACTION_DEC15 },
      },
      {
        item: "14.j",
        action:
          "APPL-2026-0008 denied, and the Planning Commission’s denial of LEGI-2024-0059, NOVEC-Deimos Substation: CMPT-2024-0010 ratified and affirmed, subject to Findings for Denial (Attachment 5) (motion by Supervisor TeKrony, seconded by Chair Randall).",
        tally: "7-1-1 (Supervisor Umstattd opposed; Supervisor Briskman absent)",
        source: { label: "Dec 15, 2026 Action Report", href: ACTION_DEC15 },
      },
      {
        item: "15.a",
        action:
          "Closed Session Item 15.a (annual performance review of the County Administrator and County Attorney) deferred to the January 5, 2027 Board Business Meeting.",
        tally: "Deferred (no vote)",
        source: { label: "Dec 15, 2026 Action Report", href: ACTION_DEC15 },
      },
    ],
    context: [
      {
        text: "Under Additions/Deletions (Item 3), Chair Randall announced that Closed Session Item 15.a was deferred to January 5, 2027, and Item 14.h (Old Arcola Residential) was deferred to January 20, 2027 at the applicant’s request.",
        source: { label: "Dec 15, 2026 Action Report", href: ACTION_DEC15 },
      },
      {
        text: "Under Item 14.b (Nominations), supervisors nominated Tammie Williams (Advisory Commission on Youth), Alisha Reay (Art Advisory Committee), Shantell McKamey (Family Services Advisory Board), Anthony Howard (Housing Advisory Board), and Deborah Rogers (Housing Choice Voucher Resident Advisory Board).",
        source: { label: "Dec 15, 2026 Action Report", href: ACTION_DEC15 },
      },
    ],
    agenda: [
      {
        heading: "Committee reports",
        dek: "All four committee report items were adopted on the Consent Agenda (13.b with an alternate motion).",
        items: [
          { num: "11.a", title: "Award Authority Increase and CIP Amendment — Family Services Case Management Information System (Countywide)", href: doc(3468) },
          { num: "12.a", title: "Agricultural and Forestal District Program 2026 Annual Report (Countywide)", href: doc(3419) },
          { num: "13.a", title: "Joint Committee 2027 Schedule of Meetings (Countywide)", href: doc(3447) },
          { num: "13.b", title: "Revised 2026–2027 Joint Committee Work Plan (Countywide)", href: doc(3443) },
        ],
      },
      {
        heading: "Action items",
        dek: "Items 14.a and 14.c–14.f passed on consent; 14.h was deferred; 14.g, 14.i, and 14.j were heard separately.",
        items: [
          { num: "14.a", title: "Appointments: Confirmations", href: doc(3408) },
          { num: "14.b", title: "Appointments: Nominations", href: doc(3410) },
          { num: "14.c.1", title: "Fiscal Year 2027 Budget Adjustments", href: doc(3445) },
          { num: "14.c.2", title: "Fiscal Year 2025 Edward Byrne Memorial Justice Assistance Grant Award", href: doc(3466) },
          { num: "14.c.3", title: "Opioid Settlement Resolution — Albertsons", href: doc(3453) },
          { num: "14.c.4", title: "Approval of Fred Dodds as a Reactivated Designated Plans Examiner", href: doc(3448) },
          { num: "14.c.5", title: "RDAB-2000-0003, Kirk Branch Road (Route 754) Abandonment", href: doc(3426) },
          { num: "14.c.6", title: "Deed for Approval (PLAT-2026-0093)", href: doc(3424) },
          { num: "14.c.7", title: "Timeline Extension — LEGI-2025-0038, Firehouse Substation: CMPT-2025-0010 & SPEX-2025-0108", href: doc(3441) },
          { num: "14.c.8", title: "Acceptance and Assignment of Bequeathed Funds to the Department of Animal Services", href: doc(3455) },
          { num: "14.c.9", title: "Resolution of Intent to Amend: CPAM-2025-0001 & ZOAM-2025-0002, Data Center Standards and Locations Phase 2", href: doc(3476) },
          { num: "14.c.10", title: "Board of Supervisors’ Minutes for Approval", href: doc(3469) },
          { num: "14.d", title: "Resolution of Intent to Amend Zoning Ordinance (ZOAM-2026-0007), LSDO (DOAM-2026-0006), and Codified Ordinances Ch. 1096, 1410, 1602", href: doc(3450) },
          { num: "14.e", title: "Response to Board Member Initiative: Addressing Homelessness and Housing Instability in Loudoun County", href: doc(3417) },
          { num: "14.f", title: "Loudoun County Transit Title VI 2026 Program Update", href: doc(3421) },
          { num: "14.g", title: "Proposed Cut-Through Traffic Study in Richland Forest (Algonkian)", href: doc(3412) },
          { num: "14.h", title: "LEGI-2026-0008, Old Arcola Residential: ZCPA-2026-0005 (Dulles) — deferred", href: doc(3428) },
          { num: "14.i", title: "LEGI-2025-0001, Western Loudoun Recreation Complex: SPEX-2025-0012, SPEX-2025-0013, & SPEX-2026-0033 (Catoctin)", href: doc(3433) },
          { num: "14.j", title: "APPL-2026-0008 – LEGI-2024-0059, NOVEC-Deimos Substation: CMPT-2024-0010 (Little River)", href: doc(3456) },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-12-15-board-of-supervisors-business-meeting.pdf",
      txtUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-12-15-board-of-supervisors-business-meeting.txt",
      pdfNote: "46 pages",
    },
    moments: [
      { seconds: 785, item: "1", label: "Meeting called to order." },
      { seconds: 859, item: "2", label: "Pledge of Allegiance and words of inspiration." },
      { seconds: 916, item: "3", label: "Agenda additions and deletions announced (items 15.a and 14.h deferred)." },
      { seconds: 987, item: "4", label: "Consent agenda read, alternate motion for item 13.b entered, and consent motion taken." },
      { seconds: 2357, item: "5", label: "Voice for a Cause presentation (NOVA Creative Reuse Center)." },
      { seconds: 2750, item: "6", label: "County Administrator comments." },
      { seconds: 2990, item: "9", label: "Board disclosures, nominations, and comments." },
      { seconds: 4151, item: "7.a", label: "Presentation of ceremonial resolution honoring a former Broad Run District supervisor." },
      { seconds: 4553, label: "Board recesses before the public input session." },
      { seconds: 6343, item: "8", label: "Public input session opens." },
      { seconds: 8809, item: "14.g", label: "Proposed Cut-Through Traffic Study in Richland Forest taken up." },
      { seconds: 9020, item: "14.i", label: "Western Loudoun Recreation Complex taken up." },
      { seconds: 10259, item: "14.j", label: "NOVEC-Deimos Substation appeal taken up; staff presentation." },
      { seconds: 13145, item: "16", label: "Meeting adjourned." },
    ],
  },

  // --- 2026-12-15 morning: Dec 9 BOS Public Hearing (Whisper transcript + Action Report memo dated Dec 11, eScribe DocumentId 3480) ---
  {
    slug: "bos-2026-12-09-public-hearing",
    shareEnabled: true,
    shareContext: "Loudoun BOS, Dec 9, 2026",
    meetingId: "escribe-69f580e6",
    title: "Board of Supervisors Public Hearing",
    dateLabel: "Wednesday, Dec 9, 2026",
    whenWhere: "Board Room, Government Center, Leesburg · video 1h 42m",
    official: {
      votesPosted: true,
      checkedLabel: "Dec 15, 2026, 7:51 AM ET",
      note: "Votes and outcomes below are taken from the county Action Report (memo dated Dec 11, 2026).",
      links: [
        { label: "Agenda (eScribe)", href: "https://pub-loudoun.escribemeetings.com/Meeting.aspx?Id=69f580e6-8384-4fa8-9843-4adce0e1020e&Agenda=Agenda&lang=English" },
        { label: "Action Report (PDF)", href: ACTION_DEC9 },
        { label: "Meeting video (eScribe)", href: "https://pub-loudoun.escribemeetings.com/VideoStream.aspx?MeetingId=69f580e6-8384-4fa8-9843-4adce0e1020e" },
        { label: "County document folder for Board meetings", href: LASERFICHE_BOS },
      ],
    },
    decisions: [
      {
        item: "3.a",
        action:
          "Resolution adopted approving, solely for purposes of Section 147(f) of the Internal Revenue Code of 1986 and Section 66.0304(11)(a) of the Wisconsin Statutes, the issuance by the Public Finance Authority of up to $140,000,000 Revenue Obligations for the benefit of IAD Hangars LLC (Sky Harbour Washington Dulles International Airport Project), provided as Attachment 1 to the Action Item (motion by Vice Chair Turner, seconded by Supervisor Briskman). Consolidated hearing item.",
        tally: "7-0-2 (Chair Randall and Supervisor Letourneau absent)",
        source: { label: "Dec 9, 2026 Action Report", href: ACTION_DEC9 },
      },
      {
        item: "3.b",
        action:
          "Amendments to the Fiscal Years 2023-2026 Annual Action Plans approved, to acquire up to four properties for low- and moderate-income first-time homebuyers and to increase the available amount in the Community Development Block Grant (CDBG) 2027-2028 Request for Proposals for non-public service activities (motion by Vice Chair Turner, seconded by Supervisor TeKrony). Consolidated hearing item.",
        tally: "7-0-2 (Chair Randall and Supervisor Letourneau absent)",
        source: { label: "Dec 9, 2026 Action Report", href: ACTION_DEC9 },
      },
      {
        item: "3.c",
        action:
          "Real Estate Exchange Agreement with Broadlands Commercial Development, L.L.C. approved, substantially in the form of Attachment 1 to the staff report, and the County Administrator or his designee authorized to execute the Agreement and required documents (motion by Vice Chair Turner, seconded by Supervisor Saines). Consolidated hearing item.",
        tally: "8-0-1 (Chair Randall absent)",
        source: { label: "Dec 9, 2026 Action Report", href: ACTION_DEC9 },
      },
      {
        item: "3.d",
        action:
          "Resolution approved authorizing the future vacation of the County Stormwater Management Pond Easement (SWM 1) on PIN 203-19-0571, subject to the construction of a replacement stormwater management pond easement to Loudoun County (motion by Supervisor Letourneau, seconded by Supervisor Briskman). Consolidated hearing item.",
        tally: "8-0-1 (Chair Randall absent)",
        source: { label: "Dec 9, 2026 Action Report", href: ACTION_DEC9 },
      },
      {
        item: "3.e",
        action:
          "Addition to the Codified Ordinances adopted for Real Estate Tax Exemption of Real Property Owned by Surviving Spouses of Certain Persons Killed in the Line of Duty, as provided in Attachment 1 to the staff report (motion by Vice Chair Turner, seconded by Supervisor Kershner). Consolidated hearing item.",
        tally: "8-0-1 (Chair Randall absent)",
        source: { label: "Dec 9, 2026 Action Report", href: ACTION_DEC9 },
      },
      {
        item: "3.f",
        action:
          "Amendments to Chapter 466 of the Codified Ordinances (Operation of Vehicles) approved, as outlined in Attachment 1 to the staff report (motion by Vice Chair Turner, seconded by Supervisor Saines). Consolidated hearing item.",
        tally: "8-0-1 (Chair Randall absent)",
        source: { label: "Dec 9, 2026 Action Report", href: ACTION_DEC9 },
      },
      {
        item: "3.g",
        action:
          "Motion by Supervisor Briskman to add a Right-to-Work policy statement (support legislation repealing Sections 40.1-58 through 40.1-69 of the Code of Virginia) under Employment and Benefits, and to support S.B. 858, died for lack of a second.",
        tally: "No second; no vote",
        source: { label: "Dec 9, 2026 Action Report", href: ACTION_DEC9 },
      },
      {
        item: "3.g",
        action:
          "Position on JLARC Recommendation #1 replaced with: support legislation prohibiting new data center projects with anticipated peak electrical demand of 25 MW or greater from receiving assistance through the Virginia Business Ready Sites Program or similar state programs, consistent with Executive Order 22 (motion by Supervisor Briskman, seconded by Supervisor TeKrony).",
        tally: "7-1-1 (Supervisor Umstattd opposed; Chair Randall absent)",
        source: { label: "Dec 9, 2026 Action Report", href: ACTION_DEC9 },
      },
      {
        item: "3.g",
        action:
          "Position on JLARC Recommendation #2 amended to read: see policy statement titled “Utilities’ obligation to deliver power” under Energy and Environment (motion by Supervisor Briskman, seconded by Supervisor TeKrony). Board request: Supervisor Umstattd requested staff research whether there are any inconsistencies with the motion and Dominion Energy’s existing policies regarding power grid usage by large power users.",
        tally: "7-1-1 (Supervisor Umstattd opposed; Chair Randall absent)",
        source: { label: "Dec 9, 2026 Action Report", href: ACTION_DEC9 },
      },
      {
        item: "3.g",
        action:
          "Position on JLARC Recommendation #8 amended by striking the final sentence (“Furthermore, support legislation that grandfathers in existing projects.”) (motion by Supervisor Briskman, seconded by Supervisor TeKrony).",
        tally: "7-1-1 (Supervisor Umstattd opposed; Chair Randall absent)",
        source: { label: "Dec 9, 2026 Action Report", href: ACTION_DEC9 },
      },
      {
        item: "3.g",
        action:
          "Divided motion (at Supervisor Saines’ request), Motion 1: final sentence of each of the positions on JLARC Policy Options 1, 5, 6 and 7 struck (motion by Supervisor Briskman, seconded by Supervisor TeKrony).",
        tally: "8-0-1 (Chair Randall absent)",
        source: { label: "Dec 9, 2026 Action Report", href: ACTION_DEC9 },
      },
      {
        item: "3.g",
        action:
          "Divided motion, Motion 2: language under each of the positions on JLARC Policy Options 8, 9 and 10 replaced with “See policy statement titled ‘Sales and Use Tax Exemption’ under Energy and Environment” (motion by Supervisor Briskman, seconded by Supervisor TeKrony).",
        tally: "8-0-1 (Chair Randall absent)",
        source: { label: "Dec 9, 2026 Action Report", href: ACTION_DEC9 },
      },
      {
        item: "3.g",
        action:
          "Divided motion, Motion 3 (amend the final sentence of the “Income / Sales and Use Tax Incentives” policy statement to oppose the elimination of incentives with the exception of the Data Center Retail Sales and Use Tax exemption) tabled indefinitely (motion to table by Vice Chair Turner, seconded by Supervisor Letourneau).",
        tally: "7-1-1 (Supervisor Briskman opposed; Chair Randall absent)",
        source: { label: "Dec 9, 2026 Action Report", href: ACTION_DEC9 },
      },
      {
        item: "3.g",
        action:
          "Motion by Supervisor Briskman to amend the “Sharing Jury Data for List Maintenance Purposes” policy statement by replacing “Support” with “Oppose” died for lack of a second.",
        tally: "No second; no vote",
        source: { label: "Dec 9, 2026 Action Report", href: ACTION_DEC9 },
      },
      {
        item: "3.g",
        action:
          "Motion by Supervisor Briskman to add to the “immigration enforcement” policy statement support for legislation establishing additional protections against civil immigration enforcement at sensitive locations died for lack of a second.",
        tally: "No second; no vote",
        source: { label: "Dec 9, 2026 Action Report", href: ACTION_DEC9 },
      },
      {
        item: "3.g",
        action:
          "Motion by Supervisor Briskman to add to the “Civil fines for noise violations” policy statement support for enhanced civil penalties for data center noise violations (seconded by Supervisor TeKrony) was withdrawn. The Board, by consensus, requested staff research Virginia Code §15.2-908 and its applicability to the proposed motion.",
        tally: "Withdrawn; consensus request to staff",
        source: { label: "Dec 9, 2026 Action Report", href: ACTION_DEC9 },
      },
      {
        item: "3.h",
        action:
          "DOAM-2026-0001, Loudoun County Facilities Standards Manual Standards for Cultural Resources, adopted with an effective date of January 1, 2027 (motion by Vice Chair Turner, seconded by Supervisor TeKrony). Consolidated hearing item.",
        tally: "8-0-1 (Chair Randall absent)",
        source: { label: "Dec 9, 2026 Action Report", href: ACTION_DEC9 },
      },
      {
        item: "3.i",
        action:
          "DOAM-2026-0002, Loudoun County Facilities Standards Manual Standards for Fire Apparatus Access Road Shoulders, adopted with an effective date of January 1, 2027 (motion by Vice Chair Turner, seconded by Supervisor Glass). Consolidated hearing item.",
        tally: "8-0-1 (Chair Randall absent)",
        source: { label: "Dec 9, 2026 Action Report", href: ACTION_DEC9 },
      },
      {
        item: "3.j",
        action:
          "LEGI-2025-0062, One Loudoun Animal Hospital: SPEX-2025-0148 approved, subject to the Conditions of Approval dated October 29, 2026 (motion by Supervisor Glass, seconded by Supervisor Briskman). Consolidated hearing item.",
        tally: "8-0-1 (Chair Randall absent)",
        source: { label: "Dec 9, 2026 Action Report", href: ACTION_DEC9 },
      },
      {
        item: "3.k",
        action:
          "LEGI-2025-0032, Berwick Energy Center, LLC: CMPT-2025-0006 ratified (Commission Permit Plat dated August 17, 2026) and SPEX-2025-0059 approved, subject to the Conditions of Approval dated November 23, 2026 (motion by Supervisor Umstattd, seconded by Supervisor TeKrony). Consolidated hearing item.",
        tally: "8-0-1 (Chair Randall absent)",
        source: { label: "Dec 9, 2026 Action Report", href: ACTION_DEC9 },
      },
      {
        item: "3.l",
        action:
          "LEGI-2025-0035, Loudoun County Adult Detention Center Expansion Phase III: SPEX-2025-0098, SPEX-2025-0099 & SPEX-2025-0100 approved, subject to the Conditions of Approval dated November 20, 2026 (motion by Supervisor Umstattd, seconded by Supervisor Glass). Consolidated hearing item.",
        tally: "8-0-1 (Chair Randall absent)",
        source: { label: "Dec 9, 2026 Action Report", href: ACTION_DEC9 },
      },
      {
        item: "3.m",
        action:
          "LEGI-2025-0043, Kincora Village Center Landbay N2A: SPEX-2025-0119 & SPEX-2025-0120 approved, subject to the Conditions of Approval dated November 20, 2026 (motion by Supervisor Glass, seconded by Supervisor Saines). Consolidated hearing item.",
        tally: "8-0-1 (Chair Randall absent)",
        source: { label: "Dec 9, 2026 Action Report", href: ACTION_DEC9 },
      },
      {
        item: "3.n",
        action:
          "LEGI-2023-0081, Dulles Landing South: ZMAP-2023-0009 & ZMOD-2024-0002 forwarded to the January 20, 2027 Board of Supervisors Business Meeting for action (motion by Supervisor Letourneau, seconded by Supervisor TeKrony).",
        tally: "8-0-1 (Chair Randall absent)",
        source: { label: "Dec 9, 2026 Action Report", href: ACTION_DEC9 },
      },
    ],
    context: [
      {
        text: "Vice Chair Turner announced the Consolidated Hearing Agenda to include items 3a, 3b, 3c, 3d, 3e, 3f, 3h, 3i, 3j, 3k, 3l, and 3m, and opened the public hearing on the items.",
        source: { label: "Dec 9, 2026 Action Report", href: ACTION_DEC9 },
      },
    ],
    agenda: [
      {
        heading: "Hearing items (as published on the eScribe agenda)",
        dek: "Consolidated Hearing Agenda covered 3.a–3.f and 3.h–3.m (per the Action Report). 3.g and 3.n were heard separately.",
        items: [
          { num: "3.a", title: "Sky Harbour TEFRA (Dulles)", href: doc(2947) },
          { num: "3.b", title: "Reallocation of Unspent Community Development Block Grant Funds (Countywide)", href: doc(2943) },
          { num: "3.c", title: "Proposed Conveyance of County Property: Real Estate Exchange Agreement with Broadlands Commercial Development, L.L.C. for Broadlands Lot 3, Section 108 (Ashburn)", href: doc(2951) },
          { num: "3.d", title: "Future Vacation of Stormwater Pond Easement (Dulles)", href: doc(3007) },
          { num: "3.e", title: "Proposed Addition to the Codified Ordinances for Real Estate Tax Exemption of Real Property Owned by Surviving Spouses of Certain Persons Killed in the Line of Duty (Countywide)", href: doc(2984) },
          { num: "3.f", title: "Proposed Amendments to Chapter 466 of the Codified Ordinances, Operation of Vehicles (Countywide)", href: doc(2994) },
          { num: "3.g", title: "2027 Legislative Program (Countywide)", href: doc(2953) },
          { num: "3.h", title: "DOAM-2026-0001, Loudoun County Facilities Standards Manual Standards for Cultural Resources (Countywide)", href: doc(2986) },
          { num: "3.i", title: "DOAM-2026-0002, Loudoun County Facilities Standards Manual Standards for Fire Apparatus Access Road Shoulders (Countywide)", href: doc(2990) },
          { num: "3.j", title: "LEGI-2025-0062, One Loudoun Animal Hospital: SPEX-2025-0148 (Broad Run)", href: doc(2968) },
          { num: "3.k", title: "LEGI-2025-0032, Berwick Energy Center, LLC: CMPT-2025-0006 & SPEX-2025-0059 (Leesburg)", href: doc(3010) },
          { num: "3.l", title: "LEGI-2025-0035, Loudoun County Adult Detention Center Expansion Phase III: SPEX-2025-0098, SPEX-2025-0099 & SPEX-2025-0100 (Leesburg)", href: doc(2957) },
          { num: "3.m", title: "LEGI-2025-0043, Kincora Village Center Landbay N2A: SPEX-2025-0119 & SPEX-2025-0120 (Broad Run)", href: doc(2976) },
          { num: "3.n", title: "LEGI-2023-0081, Dulles Landing South: ZMAP-2023-0009 & ZMOD-2024-0002 (Dulles)", href: doc(2998) },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-12-09-board-of-supervisors-public-hearing.pdf",
      txtUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-12-09-board-of-supervisors-public-hearing.txt",
      pdfNote: "25 pages",
    },
    moments: [
      { seconds: 543, label: "Meeting called to order." },
      { seconds: 590, label: "Pledge of Allegiance." },
      { seconds: 688, item: "2", label: "Consolidated hearing items read (3.a–3.f and 3.h–3.m)." },
      { seconds: 870, item: "2", label: "Call for speakers on the consolidated items; consolidated public hearing closed." },
      { seconds: 909, item: "2", label: "Consolidated motions taken item by item." },
      { seconds: 1583, item: "3.g", label: "2027 Legislative Program public hearing taken up." },
      { seconds: 1707, item: "3.g", label: "Proposed amendments to the 2027 Legislative Program offered and discussed." },
      { seconds: 2464, item: "3.g", label: "Motion divided into three parts." },
      { seconds: 2966, item: "3.g", label: "Motion to table the third part of the divided motion." },
      { seconds: 3387, item: "3.g", label: "Public hearing on the Legislative Program closed." },
      { seconds: 3396, item: "3.n", label: "Dulles Landing South (ZMAP-2023-0009 and ZMOD-2024-0002) taken up; staff presentation." },
      { seconds: 4228, item: "3.n", label: "Applicant presentation." },
      { seconds: 5686, item: "3.n", label: "Public speakers on Dulles Landing South." },
      { seconds: 5918, item: "3.n", label: "Board discussion on the motion." },
    ],
  },

  // --- 2026-12-03 morning: Dec 1 BOS Business Meeting (Whisper transcript; votes pending the county Action Report) ---
  {
    slug: "bos-2026-12-01-business",
    shareEnabled: true,
    shareContext: "Loudoun BOS, Dec 1, 2026",
    meetingId: "escribe-8b5ccfc7",
    title: "Board of Supervisors Business Meeting",
    dateLabel: "Tuesday, Dec 1, 2026",
    whenWhere: "Board Room, Government Center, Leesburg · video 8h 0m",
    official: {
      votesPosted: true,
      checkedLabel: "Dec 3, 2026, 8:45 PM ET",
      note: "Votes and outcomes below are taken from the county Action Report (memo dated Dec 3, 2026).",
      links: [
        { label: "Agenda (eScribe)", href: "https://pub-loudoun.escribemeetings.com/Meeting.aspx?Id=8b5ccfc7-6dea-46e8-9efe-deea43a204b0&Agenda=Agenda&lang=English" },
        { label: "Action Report (PDF)", href: ACTION_DEC1 },
        { label: "Meeting video (eScribe)", href: "https://pub-loudoun.escribemeetings.com/VideoStream.aspx?MeetingId=8b5ccfc7-6dea-46e8-9efe-deea43a204b0" },
        { label: "County document folder for Board meetings", href: LASERFICHE_BOS },
      ],
    },
    decisions: [
      {
        item: "3",
        action:
          "Chair Randall announced the removal of Item 14.f LEGI-2024-0059, NOVEC-Deimos Substation: CMPT-2024-0010 from the agenda (County Attorney Leo Rogers stated the item was removed and will be on the December 15, 2026, Board of Supervisors Business Meeting agenda based on an appeal submitted by the applicant), and the addition of Closed Session Item 15d, to consult with legal counsel and staff members (or consultants) pertaining to actual litigation over land use matters.",
        tally: "No vote recorded on the announcements",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "4",
        action:
          "Consent agenda approved: 7a, 11a, 11b, 11c, 11d, 11e, 11f, 11g, 11h, 14a, and 14c. Supervisor Glass read an Alternate Motion for Item 11e into the record. Chair Randall recognized the Alternate Motion and noted that item 11e would remain on the consent agenda. The motion, as amended, included the Alternate Motion for Item 11e.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Saines absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "7.a",
        action:
          "Resolution approved recognizing Loudoun County Public Library as the 2026 Virginia Library of the Year, provided as Attachment 1 to the December 1, 2026, Board of Supervisors Business Meeting Action Item. Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau and Saines absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "11.a",
        action:
          "Purchasing Agent authorized to renew the contract for Fire Apparatus, Ambulance, Heavy Duty Equipment and Light Duty Vehicle Maintenance and Repair Services with Transdev Fleet Services, Inc. for the period of January 1, 2027, through December 31, 2027, in the estimated amount of $5,500,000. Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau and Saines absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "11.b",
        action:
          "Purchasing Agent authorized to renew task order contracts for On Call Land Surveying Services to J2 Engineers, Inc. and Rice Associates, Inc. in the total estimated amount of $4,000,000 for the contract period of February 1, 2027, through January 31, 2028. Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau and Saines absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "11.c",
        action:
          "Proposed major design elements of the Dulles Adult Day Center project endorsed, as presented in the December 1, 2026, Board of Supervisors Business Meeting Action Item, and staff directed to proceed with the completion of the final design documents. Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau and Saines absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "11.d",
        action:
          "Recommended proposed location and major design elements of the Goose Creek Stone Bridge Rehabilitation project endorsed, and staff directed to include funding to complete this project in the FY 2028 Proposed Budget. Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau and Saines absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "11.e",
        action:
          "Proposed location and major design elements of the Belmont Ridge Road Short/Mid-term Intersection Improvements project endorsed, and staff directed to proceed with the final design and preparation of construction documents. Chair Randall further moved that the crosswalk at the south entrance of Briar Woods High School be constructed on the northern leg of that intersection. Consent item (including the Alternate Motion for Item 11e).",
        tally: "6-0-3 (Supervisors Kershner, Letourneau and Saines absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "11.f",
        action:
          "Board of Equalization 2026 Annual Report endorsed, provided as Attachment 1 to the December 1, 2026, Board of Supervisors Business Meeting Action Item. Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau and Saines absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "11.g",
        action:
          "Proposed Calendar Year 2027 Payment Standards and Utility Allowances for the Housing Choice Voucher Program endorsed as shown in Attachments 3 and 5 to the December 1, 2026, Board of Supervisors Business Meeting Action Item, to become effective January 1, 2027. Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau and Saines absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "11.h",
        action:
          "Addition of 1.00 Full-Time Equivalent authority in the Department of Mental Health, Substance Abuse and Developmental Services authorized, and $150,000 of the Opioid Abatement Authority Individual Distribution Funds appropriated in the Opioid Abatement Settlement Fund. Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau and Saines absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "11.i",
        action:
          "Motion 1: Scope of work for the Expansion of the Safe Passages to Schools Program approved, and the Capital Improvement Program amended accordingly; the Prentice Drive-Loudoun County Parkway to Shellhorn and Lockridge West and Lockridge Road - Loudoun County Parkway to Prentice Drive (formerly Lockridge Road) projects cancelled, with necessary fiscal actions authorized and the Capital Improvement Program amended accordingly; and the County Administrator directed to include funding for the Town projects shown in Table 2 of the December 1, 2026, Action Item, as well as the Town of Hamilton's East Colonial Highway Pedestrian and Traffic Safety project, and the Town of Leesburg's Lee Avenue Sidewalk Missing Link (Dry Mill Road and White Oak) project in the Fiscal Year 2028 Proposed Capital Improvement Program.",
        tally: "8-0-1 (Supervisor Kershner absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "11.i",
        action:
          "Motion 2: Fiscal Year 2027 Capital Improvement Program amended by directing staff to execute a budget adjustment to move $100,000 from the Scoping and Engineering account to the Route 15 / Hogback Mountain Road Roundabout project in the Capital Projects Fund.",
        tally: "7-0-2 (Supervisors Briskman and Kershner absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "11.i",
        action:
          "Motion failed: Supervisor TeKrony moved that the Board of Supervisors direct the County Administrator to include funding for the Town of Middleburg CIP project - South Madison Street Safety and Connectivity Improvements for $1,500,000 in the Fiscal Year 2027 – Fiscal Year 2032 Amended Capital Improvement Program.",
        tally: "FAILED 2-6-1 (Supervisors Briskman, Letourneau, Randall, Saines, Turner, and Umstattd opposed; Supervisor Kershner absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "11.j",
        action:
          "Main motion, as amended: County Administrator directed to prepare the Fiscal Year 2028 Proposed Budget based on a real property tax rate of $0.805, a Tax Year 2028 general personal property tax rate of $4.15; an 8 percent Local Tax Funding growth rate for the County Government and School Division's operating budget; with $4 million to establish a limited rent supplement program, an additional half-penny real property tax equivalent directed to the Housing Fund, with any remainder directed to decreasing the personal property tax rate for vehicles; marijuana tax rate set at 3.5 percent; the same personal property tax rate applied to Motor Homes as to vehicles, with the Tax Year 2027 personal property tax rate for Motor Homes established at $2.94; a new property classification established for battery powered landscaping equipment at $0.01 for Tax Year 2027; the Tax Year 2027 personal property tax rate for One Motor Vehicle of Disabled Veterans under 58.1-3506A19 established at $0.01; the County Administrator given flexibility to prepare the Fiscal Year 2028 Proposed Budget to consider funding some department priorities ahead of Board priorities; the 100 to 120 percent cost recovery requirement waived for the Department of Parks, Recreation, and Community Services' childcare programs, County After-School Activities programs, preschool programs, and summer camps programs in order to continue to provide 100 percent tuition waiver for qualifying children under the Childcare Assistance and Resources for Enrichment Support, for Fiscal Year 2028; the County Administrator directed to fund the Child Care Fee Reduction Program at $1,000,000 in the Fiscal Year 2028 Proposed Budget; and the County Administrator directed to include the Public Defender's budget request in the Fiscal Year 2028 Proposed Budget. Vice Chair Turner's Friendly Amendment, accepted by Supervisor Saines, further moved that the Invasive Plant Species Management Program not be included in the Fiscal Year 2028 Proposed Budget as a recurring line item but instead be funded for one year with $2 million to be allocated from the Fiscal Year 2026 end-of-year fund balance.",
        tally: "6-2-1 (Supervisors Letourneau and TeKrony opposed; Supervisor Kershner absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "11.j",
        action:
          "Supervisor TeKrony moved a Substitute Motion to prepare the Fiscal Year 2028 Proposed Budget based on a real property tax rate of $0.805, a Tax Year 2028 general personal property tax rate of $4.50; an 8 percent Local Tax Funding growth rate for the County Government and School Division's operating budget; with $4 million to establish a limited rent supplement program, an additional half-penny real property tax equivalent directed to the Housing Fund, with any remainder directed as follows: 30 percent to a Strategic Land Acquisition Program focused on parkland, 30 percent to reduce the personal property tax rate for vehicles (estimated to result in a Tax Year 2028 rate of $2.46), and the remainder – at the County Administrator's discretion – to pay go funding for the Capital Improvement Program and increasing the Revenue Stabilization Fund; and further moved that the rate on the General Class of Personal Property be set at $4.50 for Tax Year 2028 and the rates on the other classes of personal property be set as shown in the chart in the Action Report. Supervisor Letourneau moved that the Board of Supervisors table the Substitute Motion to the budget process.",
        tally: "Tabled 7-1-1 (Supervisor TeKrony opposed; Supervisor Kershner absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "12.a",
        action:
          "Unmet Housing Needs Strategic Plan Housing Targets amended, with the increase of the Preservation Housing Target to 2,000 units through 2040, and staff directed to modify performance metrics and tracking and re-prioritize remaining Key Actions as described in the December 1, 2026, Board of Supervisors Business Meeting Action item. The Board further retained the existing Unmet Housing Needs Strategic Plan definition of “attainable housing” as housing affordable to households earning up to 100 percent of Area Median Income, and directed staff to prioritize rental housing for households earning up to 70 percent of Area Median Income and purchase/ownership housing for households earning up to 100 percent of Area Median Income.",
        tally: "7-0-2 (Supervisors Kershner and Saines absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "14.a",
        action:
          "Appointments confirmed, with terms expiring as noted: Agricultural District Advisory Committee — William Stewart, Tolga Baki, and Olga Harvey as at-large Representatives (nominated by Supervisor Kershner) (terms expire 12/31/2027); Board of Equalization — Robert Saltzman as an at-large Representative (nominated by Supervisor Saines) (term expires 11/30/2029); Disability Services Board — Cady Coe reappointed as an at-large Representative (nominated by Supervisor TeKrony) (term expires 1/15/2030); Economic Development Advisory Commission — Jahed Shamwell as an at-large Representative (nominated by Chair Randall) (term expires 12/31/2029), and David Beabout, Christian Laurenzano, Peter Lazarevich, and Andrew Magyar as at-large Representatives (nominated by Supervisor Saines) (terms expire 12/31/2029); Loudoun Water Board — Brent Campbell reappointed as an at-large Representative (nominated by Vice Chair Turner) (term expires 12/31/2030); Rural Economic Development Advisory Council — Ramon Vazquez as the Economic Development Advisory Commission Representative (nominated by the Economic Development Advisory Commission). Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau and Saines absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "14.b",
        action:
          "Nominations recorded: Advisory Plans Examiner Board — Louise Zwicker for reappointment as an at-large Citizen Representative (Supervisor Umstattd); Community Services Board — Jacqueline Melton and Anthony Totman as at-large Representatives (Supervisor Umstattd); Leesburg Executive Airport Commission — Thomas Saxon for reappointment as an at-large Representative (Supervisor Umstattd); Loudoun Water — Terrence Allen for reappointment as an at-large Representative (Chair Randall); Transit Advisory Board — Tim Cox as the Sterling District Representative (Supervisor Saines).",
        tally: "No vote recorded",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "14.c",
        action:
          "Administrative Items Report of December 1, 2026, approved. 14.c.1 Fiscal Year 2027 Budget Adjustments: the Board approved the budget adjustments as set out in the December 1, 2026, Administrative Items Report, and increased the General Fund by $98,048. 14.c.2 Secondary Road Additions: the Board adopted the Resolution, Lenah Mill 6A & 6B, provided as Attachment 1, Lenah Mill Section 8, provided as Attachment 2, Lenah Mill Section 9A, provided as Attachment 3, and Lenah Mill Section 9B, provided as Attachment 4 to the December 1, 2026, Board of Supervisors Business Meeting Administrative Items Report. Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau and Saines absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "14.d",
        action:
          "Motion failed: Supervisor Umstattd moved that the Board of Supervisors direct staff to procure the necessary consultant services to further evaluate the feasibility of a fountain installation on the Loudoun County Courts Complex grounds and work with the Rotary Club of Leesburg to identify a suitable civic use fountain and revised location and design, and return to a future Board of Supervisors meeting with additional information.",
        tally: "FAILED 1-7-1 (Supervisors Briskman, Glass, Letourneau, Randall, Saines, TeKrony, and Turner opposed; Supervisor Kershner absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "14.d",
        action:
          "Request from the Rotary Club of Leesburg to install the proposed D’Este fountain on the Loudoun County Courts Complex grounds declined, in accordance with the consultant recommendation in Attachment 5 of the December 1, 2026, Board of Supervisors Business Meeting Action Item.",
        tally: "7-1-1 (Supervisor Umstattd opposed; Supervisor Kershner absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "14.e",
        action:
          "The Board, by consensus, scheduled a Committee of the Whole Work Session for December 16, 2026, at 5:00 p.m. to provide staff with input and guidance on amendments to the Loudoun County 2019 General Plan and Loudoun County Zoning Ordinance, and, by consensus, cancelled the December 16, 2026, Transportation and Land Use Committee meeting. Vice Chair Turner moved that the Board amend the Resolution of Intent to Amend, provided as Attachment 1 to the December 1, 2026, Board of Supervisors Business Meeting Action Item, incorporating the edits set out in the Action Report; Vice Chair Turner accepted Supervisor TeKrony's Friendly Amendment to remove “and enlarge” after diversify, from the fifth Whereas paragraph. The motion, as amended, is recorded in the Action Report as having passed 7-2: Supervisors Briskman and Kershner absent. The Action Report does not name any opposed members.",
        tally: "7-2 (Supervisors Briskman and Kershner absent; Action Report does not name opposed members)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "14.f",
        action:
          "Item removed from the December 1, 2026, Board of Supervisors Business Meeting agenda. County Attorney Leo Rogers stated this item was removed and will be on the December 15, 2026, Board of Supervisors Business Meeting agenda based on an appeal submitted by the applicant.",
        tally: "No vote (removed from the agenda)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "15",
        action:
          "Part 1: Board recessed the public meeting and entered into closed session pursuant to Section(s) 2.2-3711 (A)(7) of the Code of Virginia to consult with legal counsel and staff members (or consultants) pertaining to actual litigation over land use matters.",
        tally: "8-0-1 (Supervisor Kershner absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "15",
        action:
          "Part 1 certification: Closed session adjourned, public meeting reconvened, minutes to reflect that no formal action was taken in the closed session, and the Resolution Certifying the Closed Session adopted and reflected in the minutes of this public meeting.",
        tally: "8-0-1 via roll call vote (Supervisor Kershner absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "15",
        action:
          "Part 2: Board recessed the public meeting and entered into closed session pursuant to Section(s) 2.2-3711 (A)(3) of the Code of Virginia to consider the acquisition of a parcel(s) of property for public use in the Catoctin Election District; further, in the Sterling Election District; and further, in the Broad Run and Sterling Election Districts.",
        tally: "7-0-2 (Supervisors Briskman and Kershner absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "15",
        action:
          "Part 2 certification: Closed session adjourned, public meeting reconvened, minutes to reflect that no formal action was taken in the closed session, and the Resolution Certifying the Closed Session adopted and reflected in the minutes of this public meeting.",
        tally: "7-0-2 via roll call vote (Action Report does not name the two absences on this vote)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "15a",
        action:
          "Staff directed to prepare a resolution to initiate condemnation and “quick take” proceedings, as required pursuant to Virginia Code Section 15.2-1903 (B), for the purpose of approving the proposed public use and acquisition of property located in the Catoctin Election District for construction of Route 15 Widening – Phases I, IA, and II, Battlefield Parkway to Montresor Road, and to advertise the resolution for the January 13, 2027, Board of Supervisors Public Hearing.",
        tally: "7-0-2 (Supervisors Briskman and Kershner absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
      {
        item: "15c",
        action:
          "Staff directed to prepare a resolution to initiate condemnation and “quick take” proceedings, as required pursuant to Virginia Code Section 15.2-1903 (B), for the purpose of approving the proposed public use and acquisition of property located in the Broad Run and Sterling Election Districts for construction of intersection improvements at Waxpool Road and Loudoun County Parkway, and to advertise the resolution for the January 13, 2027, Board of Supervisors Public Hearing.",
        tally: "7-0-2 (Supervisors Briskman and Kershner absent)",
        source: { label: "Dec 1, 2026 Action Report", href: ACTION_DEC1 },
      },
    ],
    context: [],
    agenda: [
      {
        heading: "Ceremonial resolutions",
        dek: "Item titles as published on the eScribe agenda. Outcomes will be added only from the county Action Report.",
        items: [
          { num: "7.a", title: "Resolution in Recognition of Loudoun County Public Library as the 2026 Virginia Library of the Year (Approval & Presentation)" },
        ],
      },
      {
        heading: "Information items",
        dek: "Item titles as published on the eScribe agenda. Outcomes will be added only from the county Action Report.",
        items: [
          { num: "10.a", title: "Board of Supervisors 2024-2027 Strategic Initiatives" },
        ],
      },
      {
        heading: "Finance/Government Operations and Economic Development Committee reports",
        dek: "Item titles as published on the eScribe agenda. Outcomes will be added only from the county Action Report.",
        items: [
          { num: "11.a", title: "Contract Renewal / Fire Apparatus, Ambulance, Heavy Duty Equipment and Light Duty Vehicle Maintenance and Repair Services" },
          { num: "11.b", title: "Contract Renewal / On Call Land Surveying Services" },
          { num: "11.c", title: "Design Endorsement: Dulles Adult Day Center" },
          { num: "11.d", title: "Location and Design Endorsement - Goose Creek Stone Bridge Rehabilitation" },
          { num: "11.e", title: "Location and Design Endorsement – Belmont Ridge Road Short/Mid-term Intersection Improvements" },
          { num: "11.f", title: "Board of Equalization 2026 Annual Report" },
          { num: "11.g", title: "Calendar Year 2027 Payment Standards and Utility Allowances for the Housing Choice Voucher Program" },
          { num: "11.h", title: "Fiscal Year 2027 Mid-Year FTE Authority for the Department of Mental Health, Substance Abuse and Developmental Services" },
          { num: "11.i", title: "Fiscal Year 2028 Budget Development: Capital Improvement Program Guidance" },
          { num: "11.j", title: "Fiscal Year 2028 Budget Development: Budget Guidance" },
        ],
      },
      {
        heading: "Transportation and Land Use Committee reports",
        dek: "Item titles as published on the eScribe agenda. Outcomes will be added only from the county Action Report.",
        items: [
          { num: "12.a", title: "Unmet Housing Needs Strategic Plan Evaluation" },
        ],
      },
      {
        heading: "Action items",
        dek: "Item titles as published on the eScribe agenda. Outcomes will be added only from the county Action Report.",
        items: [
          { num: "14.a", title: "Appointments: Confirmations" },
          { num: "14.b", title: "Appointments: Nominations" },
          { num: "14.c.1", title: "Fiscal Year 2027 Budget Adjustments" },
          { num: "14.c.2", title: "Secondary Road Additions" },
          { num: "14.d", title: "Rotary Club Fountain Request on Courts Complex Grounds" },
          { num: "14.e", title: "CPAM-2025-0001 and ZOAM-2025-0002, Data Center Standards and Locations Phase 2" },
          { num: "14.f", title: "LEGI-2024-0059, NOVEC-Deimos Substation: CMPT-2024-0010" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-12-01-board-of-supervisors-business-meeting.pdf",
      txtUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-12-01-board-of-supervisors-business-meeting.txt",
      pdfNote: "87 pages",
    },
    moments: [
      { seconds: 493, label: "Meeting called to order." },
      { seconds: 525, item: "2", label: "Words of inspiration and Pledge of Allegiance." },
      { seconds: 840, item: "3", label: "Additions and deletions to the agenda." },
      { seconds: 960, item: "4", label: "Consent agenda read." },
      { seconds: 1140, item: "4", label: "Consent agenda motion and discussion." },
      { seconds: 1320, item: "5", label: "Chair's organization updates and Voice for a Cause." },
      { seconds: 2970, item: "12.a", label: "Unmet Housing Needs Strategic Plan Evaluation taken up." },
      { seconds: 6210, item: "14.d", label: "Fountain request on the courts complex grounds taken up." },
      { seconds: 7800, item: "8", label: "Public input session begins." },
      { seconds: 10590, item: "15", label: "Board recesses into closed session." },
      { seconds: 15750, item: "15", label: "Board returns from closed session." },
      { seconds: 15830, item: "14.b", label: "Board appointment nominations." },
      { seconds: 15900, item: "11.i", label: "Fiscal Year 2028 budget development: Capital Improvement Program guidance taken up." },
      { seconds: 17320, item: "11.j", label: "Fiscal Year 2028 budget development: budget guidance taken up." },
      { seconds: 22680, label: "Short recess." },
      { seconds: 22950, item: "14.e", label: "Board returns; Data Center Standards and Locations Phase 2 (CPAM-2025-0001 and ZOAM-2025-0002) taken up." },
      { seconds: 24000, item: "14.e", label: "Staff presentation on the proposed data center standards." },
      { seconds: 26400, item: "9", label: "Board comments, regional updates and disclosures." },
      { seconds: 26640, item: "15", label: "Board recesses into further closed sessions." },
      { seconds: 28560, item: "15", label: "Board returns from closed session." },
      { seconds: 28770, label: "Adjournment." },
    ],
  },

  // --- 2026-11-21 morning: Nov 17 BOS Business Meeting (Whisper transcript + Action Report memo dated Nov 19, eScribe DocumentId 2683) ---
  {
    slug: "bos-2026-11-17-business",
    shareEnabled: true,
    shareContext: "Loudoun BOS, Nov 17, 2026",
    meetingId: "escribe-84e92081",
    title: "Board of Supervisors Business Meeting",
    dateLabel: "Tuesday, Nov 17, 2026",
    whenWhere: "Board Room, Government Center, Leesburg · video 6h 46m",
    official: {
      votesPosted: true,
      checkedLabel: "Nov 21, 2026, 8:00 AM ET",
      note: "Votes and outcomes below are taken from the county Action Report (memo dated Nov 19, 2026).",
      links: [
        { label: "Agenda (eScribe)", href: "https://pub-loudoun.escribemeetings.com/Meeting.aspx?Id=84e92081-0b3f-47be-bd67-8c11aa49730c&Agenda=Agenda&lang=English" },
        { label: "Action Report (PDF)", href: ACTION_NOV17 },
        { label: "Meeting video (eScribe)", href: "https://pub-loudoun.escribemeetings.com/VideoStream.aspx?MeetingId=84e92081-0b3f-47be-bd67-8c11aa49730c" },
        { label: "County document folder for Board meetings", href: LASERFICHE_BOS },
      ],
    },
    decisions: [
      {
        item: "4",
        action:
          "Consent agenda approved: 7a, 11a, 11b, 11c, 11d, 11e, 11f, 11g, 11h, 11i, 11j, 14a, 14d, 14f, 14g, and 14h.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Saines absent)",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "7.a",
        action:
          "Proclamation adopted recognizing November 20, 2026, as Transgender Day of Remembrance. Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Saines absent)",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "11.a",
        action:
          "Award authority of the Public Safety and Emergency Preparedness Equipment and Related Services contract with Safeware, Inc. increased by $3,500,000, for a new total contract value of $5,500,000 through September 30, 2028. Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Saines absent)",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "11.b",
        action:
          "Award authority of the Parks and Recreation Merchant Card Processing Services contract (credit card services) with CardConnect increased by $295,543, for a new contract value of $1,295,542. Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Saines absent)",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "11.c",
        action:
          "Occupational Health Services contract with INOVA Health Care Services renewed for January 1, 2027, through December 31, 2027, in the estimated amount of $2,900,000. Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Saines absent)",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "11.d",
        action:
          "Public Safety Two-Way Radios and Related Equipment contract with Motorola Solutions, Inc. renewed for January 24, 2027, through January 23, 2028, in the amount of $7,151,000. Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Saines absent)",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "11.e",
        action:
          "Information Technology Products and Software Services contract with GuidePoint Security, LLC renewed in the amount of $10,000,000 for December 20, 2026, through August 21, 2028. Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Saines absent)",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "11.f",
        action:
          "Advanced Technology Solutions Aggregator contract with GuidePoint Security, LLC renewed in the amount of $8,000,000 for January 1, 2027, through December 31, 2027. Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Saines absent)",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "11.g",
        action:
          "Geotechnical Engineering and Soil Scientist Services task order contracts with Terracon Consultants, Inc. and Froehling and Robertson, Inc. renewed, total estimated amount $10,000,000, for December 1, 2026, through November 30, 2027. Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Saines absent)",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "11.h",
        action:
          "Traffic Engineering and Operation Services task order contracts with Vanasse Hangen Brustlin, Inc., Jacobs Engineering Group Inc., and Kimley-Horn and Associates, Inc. renewed, total estimated amount $10,000,000, for December 1, 2026, through November 30, 2027. Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Saines absent)",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "11.i",
        action:
          "Contract awarded to Branch Civil, Inc. for construction of the Shellhorn Road (Route 643) Extension from Moran Road to Pacific Boulevard (Route 1036) in the total amount of $23,867,085, and the FY 2027 Capital Improvement Program amended by moving $22,104,831 from the CIP Contingency account to the Shellhorn Road Extension Project in the Capital Projects Fund. Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Saines absent)",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "11.j",
        action:
          "Office of the Commonwealth’s Attorney’s Financial and Cyber-Crimes Prevention Positions request sent to the Fiscal Year 2028 budget process. Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Saines absent)",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "14.a",
        action:
          "Appointments confirmed: Jonathan Wymer as an at-large representative to the Arts Advisory Committee (term expires 12/31/2027), and Alice Frazier reappointed as an at-large representative to the Economic Development Authority (term expires 11/16/2030). Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Saines absent)",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "14.b",
        action:
          "Rules suspended so the Board could act on the Economic Development Advisory Commission nomination (motion by Supervisor Letourneau, seconded by Chair Randall).",
        tally: "9-0",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "14.b",
        action:
          "Daphne Hart confirmed as an at-large representative (recently vacated seat) to the Economic Development Advisory Commission (motion by Supervisor Letourneau, seconded by Chair Randall).",
        tally: "9-0",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "14.d",
        action:
          "Administrative Items Report of November 17, 2026 approved: FY 2027 budget adjustments (General Fund increased by $189,100, Capital Projects Fund by $3,702,583, and Disposable Plastic Bag Tax Fund by $30,000); Leave Year definition change in Chapter 6 of the Human Resources Policy Handbook, effective December 17, 2026; 364-day timeline extensions to December 30, 2027, for Planning Commission action on LEGI-2025-0033, Ashburn North Substation (CMPT-2025-0007) and LEGI-2025-0034, Loudoun Business Park (CMPT-2025-0008 & CMPT-2026-0010); and a written statement and Board pin submitted for the Banneker Elementary School Commemorative Time Capsule. Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Saines absent)",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "14.e",
        action:
          "Board supports legislation authorizing localities to fine data centers that fail to notify them of diesel generator use during emergencies (motion by Supervisor TeKrony, seconded by Supervisor Briskman), with Supervisor Saines’ accepted friendly amendment adding “and look at ways to fine data centers if they fail to notify the locality.”",
        tally: "9-0, as amended",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "14.e",
        action:
          "Board supports legislation amending Virginia Code Section 15.2-980 so civil fines for noise violations from properties using 25 megawatts or more of electrical power (generated onsite or offsite) do not exceed $5,000 for the first offense and $10,000 for each subsequent offense, paid to the locality and used for noise control improvements for residential properties within one-quarter mile of the property (motion by Supervisor Saines, seconded by Chair Randall; Vice Chair Turner’s friendly amendment adding “noise” before violations was accepted).",
        tally: "8-1, as amended (Supervisor Umstattd opposed)",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "14.e",
        action:
          "Policy Statement for Transmission Infrastructure; Electric Utility in the 2027 Legislative Program amended (motion by Chair Randall, seconded by Supervisor Kershner): support legislation to shift new transmission costs to the rate classes of high-energy customers; protect conserved lands, historic landmarks, and landowners from new transmission infrastructure; increase utility transparency in transmission line applications; and support legislation on eight listed topics, from corridor priority and existing rights-of-way (§ 56-46.1) to large-load interconnection, service, and demand management (new § 56-596.8).",
        tally: "8-0-0-1 (Supervisor Briskman abstained)",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "14.e",
        action:
          "Motion divided at Supervisor Letourneau’s request. Motion 1 (Supervisor TeKrony, seconded by Chair Randall): strike the language “support legislation that extends the expiration date for the state’s sales and use tax exemption for data centers from 2035 to 2050.”",
        tally: "9-0",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "14.e",
        action:
          "Motion 2 (Supervisor TeKrony, seconded by Chair Randall): add “support legislation that allows the state’s sales and use tax exemption to be conditional based on environmental and energy efficiency … until it expires in 2035,” with Supervisor Umstattd’s accepted friendly amendment removing “as prescribed by the locality.”",
        tally: "9-0, as amended",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "14.e",
        action:
          "Draft 2027 Legislative Program (Attachment 1) endorsed (motion by Chair Randall, seconded by Supervisor Saines).",
        tally: "7-2 (Supervisors Kershner and Letourneau opposed)",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "14.f",
        action:
          "Staff authorized to advertise and schedule a January 13, 2027 public hearing on amendments to Chapter 466 of the Codified Ordinances (Operation of Vehicles), updating the list of snow emergency routes in § 466.06. Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Saines absent)",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "14.g",
        action:
          "Resolution of Intent to Amend the Loudoun County Zoning Ordinance (ZOAM-2026-0001), Zoning Map (ZMAP-2026-0007), and Facilities Standards Manual (DOAM-2026-0003) adopted. Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Saines absent)",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "14.h",
        action:
          "PCOR-2026-0094, University Center LIHTC: Planning Commission and Board public hearings waived for the forthcoming Zoning Concept Plan Amendment to the proffers of ZMAP-2021-0022, University Center Lakeview, and its land development application fee reduced by $7,869, to a total fee of $18,361. Consent item.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Saines absent)",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "14.i",
        action:
          "Tentative Collective Bargaining Agreement between the International Association of Fire Fighters Local 3756 and Loudoun County ratified, effective July 1, 2027, through June 30, 2030, with the Board’s good faith commitment to appropriate the needed funding, subject to annual appropriation and budget adoption. Listed as a consent item in the Action Report.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Saines absent)",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "14.j",
        action:
          "Staff directed to initiate a Zoning Concept Plan Amendment of Moorefield Station on behalf of the Claude Moore Charitable Foundation and coordinate proffer revisions (park and amenities at Moorefield Station Community Park, acceleration of Moorefield Boulevard and the second traffic study, the library space proffer trigger, and other minor changes); application fees of $26,230 and the Planning Commission public hearing waived. Listed as a consent item in the Action Report.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Saines absent)",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "14.k",
        action:
          "Staff directed to retain the Fleetwood Road Improvement project in the Projects Identified for Future Development section of the Capital Improvement Program for a future CIP development process. Listed as a consent item in the Action Report.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Saines absent)",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "14.l",
        action:
          "Expansion of the food waste composting service, as recommended by the Loudoun County Food Scraps Diversion Feasibility Study (Table 1 of the Action Item), sent to the Fiscal Year 2028 budget development process (motion by Supervisor Saines, seconded by Chair Randall).",
        tally: "9-0",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        item: "14.m",
        action:
          "Resolution adopted pausing Board consideration of legislative applications for data centers and substations, with the exception of ZRTD applications (Attachment 2) (motion by Supervisor Briskman, seconded by Supervisor TeKrony), with Supervisor TeKrony’s accepted friendly amendment removing “and be responsive to the operational requirements of data centers and substations to help further economic growth and enlargement of the tax base” from the 6th Whereas.",
        tally: "7-1-0-1, as amended (Supervisor Umstattd opposed; Supervisor Kershner abstained)",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
    ],
    context: [
      {
        text: "Items 10.a (Electrical Infrastructure Phase 2, CPAM-2026-0003) and 10.b (data center informational fact sheet and dashboard) were information items with staff presentations and Board requests; no votes.",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        text: "Item 14.b records nominations only for the Agricultural District Advisory Committee, Board of Equalization, Disability Services Board, and Loudoun Water Board; the only 14.b votes were the rules suspension and Economic Development Advisory Commission confirmation listed above. Item 14.c (Economic Development Advisory Commission nominations) records nominations only, no vote.",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        text: "Under 14.e, the Chair, with the agreement of the full Board, asked staff to draft a letter to the county’s federal representatives about the federal Office of Management and Budget’s proposed rewrite of the Uniform Guidance (2 CFR Part 200).",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
      {
        text: "The Action Report lists no closed session for this meeting.",
        source: { label: "Nov 17, 2026 Action Report", href: ACTION_NOV17 },
      },
    ],
    agenda: [
      {
        heading: "Ceremonial resolutions",
        items: [
          { num: "7.a", title: "Proclamation to Recognize November 20, 2026, as Transgender Day of Remembrance (Approval only)", href: doc(2527) },
        ],
      },
      {
        heading: "Information items",
        items: [
          { num: "10.a", title: "CPAM-2026-0003, Electrical Infrastructure Phase 2", href: doc(2516) },
          { num: "10.b", title: "Response to Board Member Initiative – Data Center Informational Fact Sheet", href: doc(2508) },
        ],
      },
      {
        heading: "Finance/GOED Committee reports",
        items: [
          { num: "11.a", title: "Award Authority Increase / Public Safety and Emergency Preparedness Equipment and Related Services", href: doc(2513) },
          { num: "11.b", title: "Award Authority Increase / Parks Recreation and Community Services Merchant Card Processing Services", href: doc(2497) },
          { num: "11.c", title: "Contract Renewal / Occupational Health Services", href: doc(2512) },
          { num: "11.d", title: "Contract Renewal / Public Safety Two-Way Radios and Related Equipment", href: doc(2500) },
          { num: "11.e", title: "Contract Renewal / Information Technology Products and Software Services", href: doc(2499) },
          { num: "11.f", title: "Contract Renewal / Advanced Technology Solutions Aggregator", href: doc(2498) },
          { num: "11.g", title: "Contract Renewal / Geotechnical Engineering and Soil Scientist Services", href: doc(2528) },
          { num: "11.h", title: "Contract Renewal / Traffic Engineering and Operation Services", href: doc(2529) },
          { num: "11.i", title: "Contract Award and FY 2027 Capital Improvement Program Amendment / Construction of Shellhorn Road (Formerly known as Sterling Boulevard) Extension", href: doc(2530) },
          { num: "11.j", title: "Financial and Cyber-Crimes Prevention Positions", href: doc(2526) },
        ],
      },
      {
        heading: "Action items",
        dek: "Approved on consent per the Action Report: 7a, 11a–11j, 14a, 14d, 14f, 14g and 14h.",
        items: [
          { num: "14.a", title: "Appointments: Confirmations", href: doc(2476) },
          { num: "14.b", title: "Appointments: Nominations", href: doc(2478) },
          { num: "14.c", title: "Economic Development Advisory Commission Nominations", href: doc(2521) },
          { num: "14.d.1", title: "Fiscal Year 2027 Budget Adjustments", href: doc(2520) },
          { num: "14.d.2", title: "HR Policy Handbook Leave Year Definition", href: doc(2523) },
          { num: "14.d.3", title: "Timeline Extension – LEGI-2025-0033, Ashburn North Substation: CMPT-2025-0007", href: doc(2506) },
          { num: "14.d.4", title: "Timeline Extension – LEGI-2025-0034, Loudoun Business Park: CMPT-2025-0008 & CMPT-2026-0010", href: doc(2507) },
          { num: "14.d.5", title: "Participation in the Banneker Elementary School Commemorative Time Capsule Submission", href: doc(2537) },
          { num: "14.e", title: "Legislative Report, 2027 Legislative Program", href: doc(2535) },
          { num: "14.f", title: "Authorization to Advertise: Proposed Amendments to Chapter 466 of the Codified Ordinances of Loudoun County - Operation of Vehicles, Snow Emergency Routes", href: doc(2493) },
          { num: "14.g", title: "Resolution of Intent to Amend the Loudoun County Zoning Ordinance (ZOAM-2026-0001), Zoning Map (ZMAP-2026-0007), and Facilities Standards Manual (DOAM-2026-0003)", href: doc(2485) },
          { num: "14.h", title: "PCOR-2026-0094, University Center LIHTC Public Hearing Waiver", href: doc(2504) },
          { num: "14.i", title: "Ratification of the Tentative Collective Bargaining Agreement between the International Association of Fire Fighters Local 3756 and Loudoun County, Virginia", href: doc(2489) },
          { num: "14.j", title: "Board-Initiated Proffer Amendment for Moorefield Station", href: doc(2514) },
          { num: "14.k", title: "Fleetwood Road Improvements Study", href: doc(2480) },
          { num: "14.l", title: "Response to Board Member Initiative: Food Scraps Composting Program Expansion", href: doc(2501) },
          { num: "14.m", title: "Resolution to Pause Board of Supervisors Consideration of Legislative Applications for Data Centers and Substations", href: doc(2532) },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-11-17-board-of-supervisors-business-meeting.pdf",
      txtUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-11-17-board-of-supervisors-business-meeting.txt",
      pdfNote: "94 pages",
    },
    moments: [
      { seconds: 478, label: "Board convenes; quorum noted." },
      { seconds: 757, item: "2", label: "Words of inspiration." },
      { seconds: 959, item: "2", label: "Pledge of Allegiance." },
      { seconds: 977, item: "4", label: "Consent agenda items read." },
      { seconds: 1140, item: "4", label: "Consent agenda motion and discussion." },
      { seconds: 2051, item: "5", label: "Chair's Voice for a Cause." },
      { seconds: 2578, item: "10.a", label: "Information item: Electrical Infrastructure Phase 2 (CPAM-2026-0003) presentation." },
      { seconds: 4625, item: "10.b", label: "Information item: data center informational fact sheet." },
      { seconds: 6772, item: "14.l", label: "Food scraps composting program expansion taken up." },
      { seconds: 7845, item: "8", label: "Public input session: first speaker called." },
      { seconds: 14504, label: "Board takes a dinner break." },
      { seconds: 16758, item: "14.m", label: "Board returns; resolution to pause data center and substation applications taken up." },
      { seconds: 18347, item: "14.m", label: "Vote on the pause resolution." },
      { seconds: 18480, item: "14.e", label: "2027 Legislative Program item taken up." },
      { seconds: 19221, item: "14.e", label: "Legislative Program motions begin." },
      { seconds: 22492, item: "14.e", label: "Motion to endorse the Draft 2027 Legislative Program." },
      { seconds: 22595, item: "14.b", label: "Board appointment nominations, including the Economic Development Advisory Commission." },
      { seconds: 22932, item: "9", label: "Disclosures and Board comments." },
      { seconds: 24360, label: "Adjournment." },
    ],
  },

  // --- 2026-11-18 morning: Nov 12 BOS Public Hearing (Whisper transcript + Action Report memo dated Nov 16, eScribe DocumentId 2599) ---
  {
    slug: "bos-2026-11-12-public-hearing",
    shareEnabled: true,
    shareContext: "Loudoun BOS, Nov 12, 2026",
    meetingId: "escribe-91057f16",
    title: "Board of Supervisors Public Hearing",
    dateLabel: "Thursday, Nov 12, 2026",
    whenWhere: "Board Room, Government Center, Leesburg · video 6h 7m",
    official: {
      votesPosted: true,
      checkedLabel: "Nov 18, 2026, 8:15 AM ET",
      note: "Votes and outcomes below are taken from the county Action Report (memo dated Nov 16, 2026).",
      links: [
        { label: "Agenda (eScribe)", href: "https://pub-loudoun.escribemeetings.com/Meeting.aspx?Id=91057f16-68ae-4bb1-9ecb-3dcc04467555&Agenda=Agenda&lang=English" },
        { label: "Action Report (PDF)", href: ACTION_NOV12 },
        { label: "Meeting video (eScribe)", href: "https://pub-loudoun.escribemeetings.com/VideoStream.aspx?MeetingId=91057f16-68ae-4bb1-9ecb-3dcc04467555" },
        { label: "County document folder for Board meetings", href: LASERFICHE_BOS },
      ],
    },
    decisions: [
      {
        item: "3.a",
        action:
          "Rules suspended (motion by Supervisor Saines, seconded by Chair Randall) so the Board could act on APPL-2026-0006, the appeal regarding LEGI-2025-0053, Dulles North Technology Park: CMPT-2025-0009.",
        tally: "5-2-2 (Supervisors Kershner and Umstattd opposed; Supervisors Briskman and Turner absent)",
        source: { label: "Nov 12, 2026 Action Report", href: ACTION_NOV12 },
      },
      {
        item: "3.a",
        action:
          "Planning Commission’s denial of LEGI-2025-0053, Dulles North Technology Park: CMPT-2025-0009 affirmed (motion by Supervisor Saines, seconded by Chair Randall).",
        tally: "6-1-2 (Supervisor Umstattd opposed; Supervisors Briskman and Turner absent)",
        source: { label: "Nov 12, 2026 Action Report", href: ACTION_NOV12 },
      },
      {
        item: "3.b",
        action:
          "Amendments to Chapter 654 of the Codified Ordinances (Noise from Commercial and Industrial Uses) forwarded to the January 20, 2027 Business Meeting for action (motion by Supervisor Saines, seconded by Chair Randall; originally to January 5, 2027, changed by Chair Randall’s friendly amendment). Supervisor Letourneau’s friendly amendment, accepted, directs staff to revise the item language to specify continuous, rather than temporary, noise. Supervisor TeKrony’s friendly amendment to send the item to the December 16, 2026 Transportation and Land Use Committee was not accepted.",
        tally: "7-1-1, as amended (Supervisor Umstattd opposed; Vice Chair Turner absent)",
        source: { label: "Nov 12, 2026 Action Report", href: ACTION_NOV12 },
      },
      {
        item: "3.c",
        action:
          "Amendments to Chapter 1450 of the Codified Ordinances (Affordable Dwelling Unit covenant recordation updates) adopted, as provided in Attachment 1 to the staff report. Consolidated hearing item.",
        tally: "8-0-1 (Vice Chair Turner absent)",
        source: { label: "Nov 12, 2026 Action Report", href: ACTION_NOV12 },
      },
      {
        item: "3.d",
        action:
          "Ordinance adopted exempting Cornerstones, Inc., Loudoun Career Fire Fighters Association, and Lower Loudoun Girls Softball League, Inc. from property taxation (Attachment 5 to the staff report). Consolidated hearing item.",
        tally: "7-0-1-1 (Vice Chair Turner absent; Supervisor Letourneau abstained)",
        source: { label: "Nov 12, 2026 Action Report", href: ACTION_NOV12 },
      },
      {
        item: "3.e",
        action:
          "Rules suspended (motion by Supervisor Saines, seconded by Chair Randall) to act on the Chapter 873 amendment.",
        tally: "8-0-1 (Vice Chair Turner absent)",
        source: { label: "Nov 12, 2026 Action Report", href: ACTION_NOV12 },
      },
      {
        item: "3.e",
        action:
          "Amendment to Chapter 873 of the Codified Ordinances (Personal Property Tax Relief for the Elderly or Totally and Permanently Disabled) adopted, as provided in Attachment 1 to the staff report.",
        tally: "8-0-1 (Vice Chair Turner absent)",
        source: { label: "Nov 12, 2026 Action Report", href: ACTION_NOV12 },
      },
      {
        item: "3.f",
        action:
          "ALEGI-2026-0003: only the 2026 interim additions listed as numbers 1 and 2 (New Hillsboro and New Ebenezer Agricultural and Forestal Districts) approved, and the amendments to those district ordinances adopted, based on the finding that the added parcels contain agriculturally and forestally significant land. Consolidated hearing item.",
        tally: "8-0-1 (Vice Chair Turner absent)",
        source: { label: "Nov 12, 2026 Action Report", href: ACTION_NOV12 },
      },
      {
        item: "3.g",
        action:
          "ZOAM-2026-0004, Affordable Housing by Property Tax-Exempt Religious and Nonprofit Organizations, approved as provided in Attachment 1 to the staff report. Consolidated hearing item.",
        tally: "8-0-1 (Vice Chair Turner absent)",
        source: { label: "Nov 12, 2026 Action Report", href: ACTION_NOV12 },
      },
      {
        item: "3.h",
        action:
          "LEGI-2025-0001, Western Loudoun Recreation Complex (CMPT-2025-0001, CMPT-2025-0003, SPEX-2025-0012, SPEX-2025-0013 and SPEX-2026-0033) forwarded to the December 15, 2026 Business Meeting for action.",
        tally: "7-0-2 (Supervisors Briskman and Turner absent)",
        source: { label: "Nov 12, 2026 Action Report", href: ACTION_NOV12 },
      },
      {
        item: "3.i",
        action:
          "LEGI-2025-0008, Fox Gate Mixed Use: ZMAP-2025-0009 forwarded to the January 20, 2027 Business Meeting for action.",
        tally: "8-0-1 (Vice Chair Turner absent)",
        source: { label: "Nov 12, 2026 Action Report", href: ACTION_NOV12 },
      },
      {
        item: "3.j",
        action:
          "LEGI-2026-0008, Old Arcola Residential: ZCPA-2026-0005 forwarded to the December 15, 2026 Business Meeting for action.",
        tally: "7-0-2 (Supervisors Briskman and Turner absent)",
        source: { label: "Nov 12, 2026 Action Report", href: ACTION_NOV12 },
      },
      {
        item: "3.k",
        action:
          "LEGI-2024-0056, Dulles Technology Park: ZMAP-2024-0018 forwarded to the second Business Meeting in March 2027 for action.",
        tally: "6-1-2 (Supervisor Umstattd opposed; Supervisors Briskman and Turner absent)",
        source: { label: "Nov 12, 2026 Action Report", href: ACTION_NOV12 },
      },
      {
        item: "3.l",
        action:
          "LEGI-2025-0053, Dulles North Technology Park (ZMAP-2024-0017, CMPT-2025-0009, SPEX-2025-0101 and SPEX-2025-0102) forwarded to the second Business Meeting in March 2027 for action.",
        tally: "6-1-2 (Supervisor Umstattd opposed; Supervisors Briskman and Turner absent)",
        source: { label: "Nov 12, 2026 Action Report", href: ACTION_NOV12 },
      },
      {
        item: "3.m",
        action:
          "RDAB-2024-0001, Holiday Drive road abandonment, forwarded to the second Business Meeting in March 2027 for action.",
        tally: "7-0-2 (Supervisors Briskman and Turner absent)",
        source: { label: "Nov 12, 2026 Action Report", href: ACTION_NOV12 },
      },
    ],
    context: [
      {
        text: "Chair Randall announced the Consolidated Hearing Agenda to include items 3c, 3d, 3f, and 3g, and opened the public hearing on those items.",
        source: { label: "Nov 12, 2026 Action Report", href: ACTION_NOV12 },
      },
    ],
    agenda: [
      {
        heading: "Hearing items (as published on the eScribe agenda)",
        dek: "Consolidated Hearing Agenda covered 3.c, 3.d, 3.f and 3.g (per the Action Report). Items were heard out of published order.",
        items: [
          { num: "3.a", title: "APPL-2026-0006: appeal regarding LEGI-2025-0053, Dulles North Technology Park: CMPT-2025-0009 (Sterling)", href: doc(2207) },
          { num: "3.b", title: "Amendments to Chapter 654 of the Codified Ordinances: Noise from Commercial and Industrial Uses (Countywide)", href: doc(2188) },
          { num: "3.c", title: "Proposed amendments to Chapter 1450 of the Codified Ordinances: Affordable Dwelling Units recordation updates (Countywide)", href: doc(2157) },
          { num: "3.d", title: "Nonprofit organizations’ requests for property tax exemption by designation (Countywide)", href: doc(2165) },
          { num: "3.e", title: "Amendment to Chapter 873: Personal Property Tax Relief for Elderly or Disabled (Countywide)", href: doc(2171) },
          { num: "3.f", title: "ALEGI-2026-0003, Interim Additions to Agricultural and Forestal Districts (Catoctin and Little River)", href: doc(2160) },
          { num: "3.g", title: "ZOAM-2026-0004, Affordable Housing by Property Tax-Exempt Religious and Nonprofit Organizations (Countywide)", href: doc(2182) },
          { num: "3.h", title: "LEGI-2025-0001, Western Loudoun Recreation Complex: CMPT-2025-0001, CMPT-2025-0003, SPEX-2025-0012, SPEX-2025-0013 & SPEX-2026-0033 (Catoctin)", href: doc(2232) },
          { num: "3.i", title: "LEGI-2025-0008, Fox Gate Mixed Use: ZMAP-2025-0009 (Dulles)", href: doc(2221) },
          { num: "3.j", title: "LEGI-2026-0008, Old Arcola Residential: ZCPA-2026-0005 (Dulles)", href: doc(2199) },
          { num: "3.k", title: "LEGI-2024-0056, Dulles Technology Park: ZMAP-2024-0018 (Sterling)", href: doc(2212) },
          { num: "3.l", title: "LEGI-2025-0053, Dulles North Technology Park: ZMAP-2024-0017, CMPT-2025-0009, SPEX-2025-0101 & SPEX-2025-0102 (Sterling)", href: doc(2191) },
          { num: "3.m", title: "RDAB-2024-0001, Proposed Abandonment of Holiday Drive and Conveyance of the Abandoned Right-of-way (Sterling)", href: doc(2173) },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-11-12-board-of-supervisors-public-hearing.pdf",
      txtUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-11-12-board-of-supervisors-public-hearing.txt",
      pdfNote: "82 pages",
    },
    moments: [
      { seconds: 1132, label: "Meeting called to order." },
      { seconds: 1487, item: "2", label: "Consolidated hearing agenda read (3.c, 3.d, 3.f and 3.g); items to be heard out of published order." },
      { seconds: 1602, item: "2", label: "Call for speakers on the consolidated items; consolidated motions." },
      { seconds: 2258, item: "3.e", label: "Personal property tax relief for the elderly or disabled (Chapter 873) taken up." },
      { seconds: 2769, item: "3.b", label: "Noise from commercial and industrial uses (Chapter 654) staff presentation." },
      { seconds: 6782, item: "3.i", label: "Fox Gate Mixed Use taken up." },
      { seconds: 8918, item: "3.h", label: "Western Loudoun Recreation Complex staff presentation." },
      { seconds: 12275, item: "3.j", label: "Old Arcola Residential staff presentation." },
      { seconds: 14122, label: "Board takes a dinner break." },
      { seconds: 15963, item: "3.a", label: "Board returns; appeal of the Planning Commission decision on Dulles North Technology Park (commission permit) taken up." },
      { seconds: 17703, item: "3.l", label: "Dulles North Technology Park rezoning and special exceptions taken up." },
      { seconds: 19170, item: "3.k", label: "Dulles Technology Park rezoning taken up." },
      { seconds: 21173, item: "3.m", label: "Holiday Drive road abandonment taken up." },
      { seconds: 21961, label: "Adjournment." },
    ],
  },

  // --- 2026-11-07 morning / 2026-11-09 evening: Nov 5 BOS Business Meeting (Whisper transcript + Action Report memo dated Nov 9, eScribe DocumentId 2446) ---
  {
    slug: "bos-2026-11-05-business",
    shareEnabled: true,
    shareContext: "Loudoun BOS, Nov 5, 2026",
    meetingId: "escribe-e3f455d0",
    title: "Board of Supervisors Business Meeting",
    dateLabel: "Thursday, Nov 5, 2026",
    whenWhere: "Board Room, Government Center, Leesburg · video 6h 16m",
    official: {
      votesPosted: true,
      checkedLabel: "Nov 9, 2026, 4:40 PM ET",
      note: "Votes and outcomes below are taken from the county Action Report (memo dated Nov 9, 2026).",
      links: [
        { label: "Agenda (eScribe)", href: "https://pub-loudoun.escribemeetings.com/Meeting.aspx?Id=e3f455d0-966e-4b24-8d8d-cd5a02f4721c&Agenda=Agenda&lang=English" },
        { label: "Action Report (PDF)", href: ACTION_NOV5 },
        { label: "Meeting video (eScribe)", href: "https://pub-loudoun.escribemeetings.com/VideoStream.aspx?MeetingId=e3f455d0-966e-4b24-8d8d-cd5a02f4721c" },
        { label: "County document folder for Board meetings", href: LASERFICHE_BOS },
      ],
    },
    decisions: [
      {
        item: "4",
        action:
          "Consent agenda approved (7a, 7b, 7c, 7d, 11a, 11b, 11c, 11d, 11e, 11f, 14a, 14c, 14d, and 14e). Consent items include ceremonial resolutions and proclamations (Loudoun Freedom Center Museum at Union Street; America Recycles Day, November 15, 2026; 60th anniversary of the Committee for Dulles; and Diwali 2026), Finance/GOED Committee contract and endorsement items, appointments confirmations, the Administrative Items Report, a Resolution of Intent to Amend the Facilities Standards Manual (DOAM-2026-0004), and authorization to advertise amendments to Chapter 466 (Operation of Vehicles) for a December 9, 2026 public hearing.",
        tally: "7-0-2 (Supervisors Letourneau and Saines absent)",
        source: { label: "Nov 5, 2026 Action Report", href: ACTION_NOV5 },
      },
      {
        item: "11.a",
        action:
          "Job Order Contract for General Construction Work renewed with Nichols Contracting, Inc., Howard Shockey & Sons, Inc., S-Works Construction Corporation, and Weston Solutions, Inc. for February 1, 2027, through January 31, 2028, in an amount not to exceed $10,000,000. Consent item.",
        tally: "7-0-2 (Supervisors Letourneau and Saines absent)",
        source: { label: "Nov 5, 2026 Action Report", href: ACTION_NOV5 },
      },
      {
        item: "11.b",
        action:
          "Contract awarded to San Jose Construction Group, Inc. for Brambleton West Park Improvements in the total amount of $8,872,300, and the FY 2027 Capital Improvement Program amended by moving $4,207,727 from the CIP Contingency account to the Brambleton West Park Improvement project in the Capital Projects Fund. Consent item.",
        tally: "7-0-2 (Supervisors Letourneau and Saines absent)",
        source: { label: "Nov 5, 2026 Action Report", href: ACTION_NOV5 },
      },
      {
        item: "11.c",
        action:
          "Contract awarded to Nichols Contracting, Inc. for construction of Arcola Quarters for the Enslaved in the total amount of $11,800,000. Consent item.",
        tally: "7-0-2 (Supervisors Letourneau and Saines absent)",
        source: { label: "Nov 5, 2026 Action Report", href: ACTION_NOV5 },
      },
      {
        item: "11.d",
        action:
          "Location and major design elements of the Franklin Park to Purcellville Trail project endorsed; staff directed to proceed with final design and construction documents. Consent item.",
        tally: "7-0-2 (Supervisors Letourneau and Saines absent)",
        source: { label: "Nov 5, 2026 Action Report", href: ACTION_NOV5 },
      },
      {
        item: "11.e",
        action:
          "Location and major design elements of the Montresor Road Sidewalk project endorsed; staff directed to proceed with final design and construction documents. Consent item.",
        tally: "7-0-2 (Supervisors Letourneau and Saines absent)",
        source: { label: "Nov 5, 2026 Action Report", href: ACTION_NOV5 },
      },
      {
        item: "11.f",
        action:
          "Lakeside II space plan and departmental allocation endorsed for consolidating Health and Human Services operations in the Eastern Region; staff authorized to proceed with final design documents. Consent item.",
        tally: "7-0-2 (Supervisors Letourneau and Saines absent)",
        source: { label: "Nov 5, 2026 Action Report", href: ACTION_NOV5 },
      },
      {
        item: "11.g",
        action:
          "FY 2027 supplemental appropriation for Loudoun County Public Schools: $6,700,000 of additional state revenue appropriated, with matching expenditure authority in the Schools Operating Fund; FY 2026 year-end fund balance of $13,500,000 appropriated in the General Fund, the payment to the School Division increased by the same amount, and $13,500,000 of Local Tax Funding appropriated in the Schools Operating Fund with matching expenditure authority.",
        tally: "7-0-2 (Supervisors Letourneau and Saines absent)",
        source: { label: "Nov 5, 2026 Action Report", href: ACTION_NOV5 },
      },
      {
        item: "14.a",
        action:
          "Appointments confirmed: Adnan Mamoon as the Loudoun County Public Schools Representative on the Fiscal Impact Committee (term expires December 31, 2027), nominated by the School Board; and Eileen Shaffer as the Disability Services Board Representative on the Housing Advisory Board (term expires December 31, 2030), nominated by the Disability Services Board. Consent item.",
        tally: "7-0-2 (Supervisors Letourneau and Saines absent)",
        source: { label: "Nov 5, 2026 Action Report", href: ACTION_NOV5 },
      },
      {
        item: "14.c",
        action:
          "Administrative Items Report of November 5, 2026, approved. The report includes FY 2027 budget adjustments increasing the General Fund by $1,083,845, the State and Federal Grant Fund by $200,000, the Public Facilities Fund by $18,342, the Transportation District Fund by $18,342, and the Capital Projects Fund by $311,490; the revised 2026 Board meeting calendar; approval of minutes (Attachments 1 through 3); authorization to move $3,930,904.67 from multiple completed LCPS capital projects (Waxpool Elementary School, C.S. Monroe Conversion, Lucketts Wastewater Facility, Division Security Improvements, School Security Vestibules, Elementary School Classroom Additions at Catoctin Elementary and Hutchinson Farm Elementary, Douglass School, and Henrietta Lacks Elementary School) to the Vocation, Independence, Employment, and Work Readiness Transition Academy and to close those projects, plus $20,039,095.33 from the LCPS CIP Contingency Account to that Academy project; appropriation of $525,444.09 in cash proffer contributions to the Loudoun County Parkway project; and rescinding Northern Virginia Transportation Authority regional 70 percent revenue of $12,823,585 from the Loudoun County Parkway project and $5,953,115.46 from the Loudoun County Parkway – Dulles West Boulevard to Route 50 project, closing both projects. Consent item.",
        tally: "7-0-2 (Supervisors Letourneau and Saines absent)",
        source: { label: "Nov 5, 2026 Action Report", href: ACTION_NOV5 },
      },
      {
        item: "14.d",
        action:
          "Resolution of Intent to Amend the Loudoun County Facilities Standards Manual adopted (DOAM-2026-0004, standards for gated residential communities), as provided in Attachment 1 to the Action Item. Consent item.",
        tally: "7-0-2 (Supervisors Letourneau and Saines absent)",
        source: { label: "Nov 5, 2026 Action Report", href: ACTION_NOV5 },
      },
      {
        item: "14.e",
        action:
          "Staff authorized to advertise and schedule a December 9, 2026, public hearing on proposed amendments to Chapter 466 of the Codified Ordinances (Operation of Vehicles), which would permit reducing the speed limit on any highway, including those in the state highway system, with an existing posted speed limit of 25 miles per hour to 20 or 15 miles per hour, as outlined in Attachment 1 to the Action Item. Consent item.",
        tally: "7-0-2 (Supervisors Letourneau and Saines absent)",
        source: { label: "Nov 5, 2026 Action Report", href: ACTION_NOV5 },
      },
      {
        item: "14.f (Motion 1)",
        action:
          "Policy statement added to the 2027 Legislative Program: support legislation removing electric utilities’ legal obligation to deliver power to High Energy Use Facility customers (over 100 megawatts) that have been approved administratively or legislatively in Planning District 8 if the jurisdiction’s local power grid is constrained, no viable high voltage transmission line route exists to energize the customer, or if there is a backlog of electric service agreements for more than 3 years. Vice Chair Turner’s friendly amendment changing “and/or” to “or” was accepted.",
        tally: "8-1 (Supervisor Umstattd opposed)",
        source: { label: "Nov 5, 2026 Action Report", href: ACTION_NOV5 },
      },
      {
        item: "14.f (Motion 2)",
        action:
          "The following statement temporarily removed from the program: “Collective Bargaining: The Board is supportive of employees’ right to unionize. The County supports collective bargaining legislation that protects local government authority, including management rights and financial control, and the flexibility to tailor agreements to the needs of the locality and its employees.”",
        tally: "9-0",
        source: { label: "Nov 5, 2026 Action Report", href: ACTION_NOV5 },
      },
      {
        item: "14.f (Motion 3)",
        action:
          "Draft 2027 Legislative Program (Attachment 1) and the Legislative Initiative on Reproductive Rights (Attachment 2) endorsed as amended at this meeting, and staff directed to advertise both for the December 9, 2026, Board of Supervisors Public Hearing.",
        tally: "7-2 (Supervisors Kershner and Letourneau opposed)",
        source: { label: "Nov 5, 2026 Action Report", href: ACTION_NOV5 },
      },
      {
        item: "14.g",
        action:
          "LEGI-2025-0012, Golden Substation (SPEX-2025-0032, SPEX-2025-0033, and SPEX-2025-0137) approved, subject to the Conditions of Approval dated July 10, 2026, and based on the Findings for Approval provided as Attachments 1 and 2 to the Action Item.",
        tally: "6-3 (Supervisors Briskman, Randall, and TeKrony opposed)",
        source: { label: "Nov 5, 2026 Action Report", href: ACTION_NOV5 },
      },
      {
        item: "14.h (Motion 1)",
        action:
          "2028–2031 Board of Supervisors Term Compensation Structure adopted as depicted in Table 1 of the Action Item, except the Chair At-Large, after the Chair’s compensation was split from the original motion without objection.",
        tally: "5-4 (Supervisors Kershner, Letourneau, Randall, and Umstattd opposed)",
        source: { label: "Nov 5, 2026 Action Report", href: ACTION_NOV5 },
      },
      {
        item: "14.h (Motion 2)",
        action:
          "Substitute motion adopted for the 2028–2031 Chair At-Large Term Compensation Structure: $114,434.27 in 2028, $117,867.30 in 2029, $121,403.32 in 2030, and $125,045.42 in 2031. The substitute replaced a motion to adopt the Chair At-Large compensation as depicted in Table 1.",
        tally: "5-2-2 (Supervisors Letourneau and Umstattd opposed; Supervisors Briskman and Randall abstained)",
        source: { label: "Nov 5, 2026 Action Report", href: ACTION_NOV5 },
      },
      {
        item: "14.i",
        action:
          "Staff directed to attach a Project Labor Agreement to any new construction contract or bid that costs $40,000,000 or more, as outlined in the Action Item. Chair Randall accepted Supervisor Briskman’s friendly amendment to specify “new” construction contracts or bids, and did not accept Supervisor Kershner’s friendly amendment to remove horizontal projects.",
        tally: "7-2 (Supervisors Kershner and Letourneau opposed)",
        source: { label: "Nov 5, 2026 Action Report", href: ACTION_NOV5 },
      },
    ],
    context: [
      {
        text: "The Action Report notes Supervisor Saines arrived at 5:19 p.m. and Supervisor Letourneau arrived at 5:27 p.m., after the first closed-session motion, which passed 7-0-2 with those two members absent.",
        source: { label: "Nov 5, 2026 Action Report", href: ACTION_NOV5 },
      },
      {
        text: "Item 14.b records nominations only (no vote): Supervisor Kershner nominated Jonathan Wymer as an at-large representative to the Arts Advisory Committee, and Chair Randall nominated Alice Frazier for reappointment as an at-large representative to the Economic Development Authority.",
        source: { label: "Nov 5, 2026 Action Report", href: ACTION_NOV5 },
      },
      {
        text: "Under item 14.f, the Action Report records Supervisor Briskman requested that Virginia Department of Transportation Traffic Calming guidelines include communication between paving crews and signalization crews regarding bike lanes; that the Legislative Committee review the Governor’s data center framework; and that the Legislative Committee review the Northern Virginia Aging Network 2027 Legislative Priorities. Supervisor Umstattd requested that staff provide additional information regarding all possible energy sources.",
        source: { label: "Nov 5, 2026 Action Report", href: ACTION_NOV5 },
      },
      {
        text: "Two closed sessions considered acquisition of property for public use, first in the Catoctin Election District (entry vote 7-0-2, Supervisors Letourneau and Saines absent) and then in the Broad Run and Sterling Election Districts (entry vote 9-0). The Action Report states that no formal action was taken in either closed session; both certifications passed 9-0 by roll call.",
        source: { label: "Nov 5, 2026 Action Report", href: ACTION_NOV5 },
      },
    ],
    agenda: [
      {
        heading: "Ceremonial resolutions and proclamations",
        items: [
          { num: "7.a", title: "Resolution: historic opening of the Loudoun Freedom Center Museum at Union Street", href: doc(2331) },
          { num: "7.b", title: "Proclamation: America Recycles Day, November 15, 2026", href: doc(2380) },
          { num: "7.c", title: "Resolution: 60th anniversary of the Committee for Dulles", href: doc(2383) },
          { num: "7.d", title: "Proclamation: Diwali 2026", href: doc(2393) },
        ],
      },
      {
        heading: "Information items",
        items: [
          { num: "10.a", title: "Presentation of the Patriot Award to the County Administrator", href: doc(2341) },
          { num: "10.b", title: "Permissiveness of Gas Turbines Countywide", href: doc(2372) },
        ],
      },
      {
        heading: "Finance/GOED Committee reports",
        items: [
          { num: "11.a", title: "Contract renewal: Job Order Contract for General Construction", href: doc(2357) },
          { num: "11.b", title: "Contract award and FY 2027 CIP amendment: Brambleton West Park Improvements", href: doc(2353) },
          { num: "11.c", title: "Contract award: construction of Arcola Quarters for the Enslaved", href: doc(2351) },
          { num: "11.d", title: "Location and design endorsement: Franklin Park to Purcellville Trail", href: doc(2366) },
          { num: "11.e", title: "Location and design endorsement: Montresor Road Sidewalk", href: doc(2358) },
          { num: "11.f", title: "Space Strategy Update: Eastern Service Center", href: doc(2347) },
          { num: "11.g", title: "FY 2027 Supplemental Appropriation for Loudoun County Public Schools", href: doc(2375) },
        ],
      },
      {
        heading: "Action items",
        dek: "Proposed on consent: 7a–7d, 11a–11f, 14a, 14c, 14d and 14e (per the posted agenda).",
        items: [
          { num: "14.a", title: "Appointments: Confirmations", href: doc(2323) },
          { num: "14.b", title: "Appointments: Nominations", href: doc(2325) },
          { num: "14.c", title: "Administrative Items Report", href: doc(2382) },
          { num: "14.d", title: "Resolution of Intent to Amend DOAM-2026-0004: Facilities Standards Manual standards for gated residential communities", href: doc(2363) },
          { num: "14.e", title: "Authorization to advertise: amendments to Chapter 466 (Operation of Vehicles)", href: doc(2327) },
          { num: "14.f", title: "Legislative Report, Draft 2027 Legislative Program", href: doc(2343) },
          { num: "14.g", title: "LEGI-2025-0012, Golden Substation: SPEX-2025-0032, SPEX-2025-0033 and SPEX-2025-0137", href: doc(2384) },
          { num: "14.h", title: "2028\u20132031 Board of Supervisors Term Compensation Structure", href: doc(2381) },
          { num: "14.i", title: "Board Member Initiative: Project Labor Agreement Threshold", href: doc(2374) },
          { num: "15", title: "Closed sessions" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-11-05-board-of-supervisors-business-meeting.pdf",
      txtUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-11-05-board-of-supervisors-business-meeting.txt",
      pdfNote: "71 pages",
    },
    moments: [
      { seconds: 825, label: "Meeting called to order." },
      { seconds: 914, item: "3", label: "Additions or deletions to the agenda; consent agenda items read." },
      { seconds: 1205, item: "4", label: "Consent agenda motion and vote." },
      { seconds: 1689, item: "10.a", label: "Patriot Award presentation." },
      { seconds: 2323, item: "10.b", label: "Information item: permissiveness of gas turbines countywide." },
      { seconds: 3219, item: "11.g", label: "FY 2027 supplemental appropriation for Loudoun County Public Schools taken up." },
      { seconds: 4406, item: "15", label: "Board recesses into closed session." },
      { seconds: 6586, item: "15", label: "Board returns from closed session; certification." },
      { seconds: 6664, item: "7.d", label: "Diwali proclamation." },
      { seconds: 7397, item: "8", label: "Public input session opens." },
      { seconds: 10892, item: "14.g", label: "Golden Substation application taken up." },
      { seconds: 12779, item: "14.i", label: "Project labor agreement threshold initiative taken up." },
      { seconds: 14213, item: "14.h", label: "2028\u20132031 Board term compensation structure taken up." },
      { seconds: 17173, item: "14.f", label: "Draft 2027 Legislative Program presentation." },
      { seconds: 19339, item: "9", label: "Disclosures and Board comments." },
      { seconds: 20639, item: "15", label: "Final closed session." },
      { seconds: 22574, label: "Adjournment." },
    ],
  },

  // --- 2026-10-23 morning: Oct 20 BOS Business Meeting (Whisper transcript + Action Report memo dated Oct 22, Laserfiche edoc 1976200) ---
  {
    slug: "bos-2026-10-20-business",
    shareEnabled: true,
    shareContext: "Loudoun BOS, Oct 20, 2026",
    meetingId: "escribe-22e65f92",
    title: "Board of Supervisors Business Meeting",
    dateLabel: "Tuesday, Oct 20, 2026",
    whenWhere: "Board Room, Government Center, Leesburg · video 8h 1m",
    official: {
      votesPosted: true,
      checkedLabel: "Oct 23, 2026, 8:00 AM ET",
      note: "Votes and deferrals below are taken from the county Action Report (memo dated Oct 22, 2026).",
      links: [
        { label: "Agenda (eScribe)", href: OCT20_AGENDA_HTML },
        { label: "Action Report (PDF)", href: ACTION_OCT20 },
        {
          label: "County document folder for Board meetings",
          href: LASERFICHE_BOS,
        },
      ],
    },
    decisions: [
      {
        item: "4",
        action:
          "Consent agenda approved (7a–7f, 11a–11i, 14a, 14c, 14e, 14f, 14g, 14i, 14k, and 14m). Consent items include the Finance/GOED Committee contract items, the Administrative Items Report (among them a $5 million County grant to The Conservation Fund toward establishing Oak Hill as a future Virginia State Park), the Rivana at Innovation Station CDA revenue bond resolution, and the Mooreview Parkway renaming to Ashburn Village Boulevard ($275,000 budget adjustment).",
        tally: "7-0-2 (Supervisors Kershner and Saines absent)",
        source: { label: "Oct 20, 2026 Action Report", href: ACTION_OCT20 },
      },
      {
        item: "11.i",
        action:
          "St. Louis Deferred Forgivable Loan Program established and Program Manual approved; exception to the Water and Wastewater Projects Funding Policy approved, moving $1,000,000 from the Water and Wastewater Fund to the program. Consent item.",
        tally: "7-0-2 (Supervisors Kershner and Saines absent)",
        source: { label: "Oct 20, 2026 Action Report", href: ACTION_OCT20 },
      },
      {
        item: "14.d",
        action:
          "Discussion of a County-funded limited rent supplement program for cost-burdened renters sent to the FY 2028 budget process; as amended, staff will also analyze funding scenarios from $5 million to $10 million, in addition to the $1 million–$3 million scenarios already proposed.",
        tally: "6-3 (Supervisors Kershner, Letourneau, and Umstattd opposed)",
        source: { label: "Oct 20, 2026 Action Report", href: ACTION_OCT20 },
      },
      {
        item: "14.h (Motion 1)",
        action: "Department of Planning and Zoning Work Plan (Tables 1, 2, and 3) approved.",
        tally: "9-0",
        source: { label: "Oct 20, 2026 Action Report", href: ACTION_OCT20 },
      },
      {
        item: "14.h (Motion 2)",
        action:
          "Motion to direct staff to require gas-insulated substations to be at least 500 feet from a residential use in the Data Center Standards and Locations Phase 2 zoning amendment (ZOAM-2025-0002), and to state a County preference for substations co-located on data center sites in the Phase 2 Comprehensive Plan Amendment (CPAM-2025-0001), failed.",
        tally: "3-6 (Supervisors Glass, Kershner, Letourneau, Saines, Turner, and Umstattd opposed)",
        source: { label: "Oct 20, 2026 Action Report", href: ACTION_OCT20 },
      },
      {
        item: "14.j",
        action:
          "LEGI-2023-0097, Quantum Park (ZCPA-2023-0008) denied, based on four findings for denial (substation compatibility and visual impacts, inconsistency with the original office-park vision and the Suburban Employment Place Type, need for added proffers, and strain on the electrical grid).",
        tally: "7-2 (Supervisors Kershner and Umstattd opposed)",
        source: { label: "Oct 20, 2026 Action Report", href: ACTION_OCT20 },
      },
      {
        item: "14.l",
        action:
          "LEGI-2025-0020, Tuscarora Crossing Landbay 4 (SPEX-2025-0036) approved, subject to the Conditions of Approval dated Oct 13, 2026 and the Findings for Approval.",
        tally: "5-4 (Supervisors Glass, Letourneau, Randall, and TeKrony opposed)",
        source: { label: "Oct 20, 2026 Action Report", href: ACTION_OCT20 },
      },
      {
        item: "14.n",
        action:
          "Board Member Initiative on Flock and ALPR camera data (research camera counts, data use/sharing, and retention, and invite local law enforcement agencies to a future meeting) tabled to the Nov 17, 2026 Business Meeting, while the Board works toward receiving surveillance-camera information from law enforcement agencies.",
        tally: "7-1-1 (Vice Chair Turner opposed; Supervisor Briskman absent)",
        source: { label: "Oct 20, 2026 Action Report", href: ACTION_OCT20 },
      },
      {
        item: "14.o",
        action:
          "LEGI-2025-0012, Golden Substation (SPEX-2025-0032, -0033, and -0137) moved up for action at the Nov 5, 2026 Business Meeting instead of Dec 1, 2026.",
        tally: "8-0-1 (Supervisor Briskman absent)",
        source: { label: "Oct 20, 2026 Action Report", href: ACTION_OCT20 },
      },
      {
        item: "14.p",
        action:
          "Resolution to pause Board consideration of legislative applications for data centers and substations deferred to the Nov 17, 2026 Business Meeting (announced at the start of the meeting).",
        source: { label: "Oct 20, 2026 Action Report", href: ACTION_OCT20 },
      },
      {
        item: "15 (closed session, Part 1)",
        action:
          "After the closed session on real property in the Algonkian District: County Administrator directed to continue discussions with Amazon Data Services, Inc. on the County acquiring about 25 acres on the Loudoun campus of George Washington University (valued at $65 million), and to accept a $5 million Amazon Data Services donation to the County housing trust.",
        tally: "9-0",
        source: { label: "Oct 20, 2026 Action Report", href: ACTION_OCT20 },
      },
      {
        item: "15 (closed session, Part 1)",
        action:
          "County Administrator directed to expeditiously process a rezoning application to include residential development and no data centers, with the 25 acres dedicated as a proffered contribution.",
        tally: "8-1 (Supervisor Umstattd opposed)",
        source: { label: "Oct 20, 2026 Action Report", href: ACTION_OCT20 },
      },
    ],
    context: [
      {
        text: "Item 14.l (Tuscarora Crossing Landbay 4) had been deferred from the Sept 15 and Oct 6, 2026 Business Meetings before this approval.",
        source: { label: "Oct 6, 2026 Action Report", href: ACTION_OCT6 },
      },
      {
        text: "A deferred closed-session item (legal advice on the data center grandfathering resolution) was moved to the Nov 5, 2026 Business Meeting.",
        source: { label: "Oct 20, 2026 Action Report", href: ACTION_OCT20 },
      },
    ],
    agenda: [
      {
        heading: "Information items",
        items: [
          { num: "10.a", title: "Youth in Government Day 2026", href: doc(1960) },
          { num: "10.b", title: "Advisory Commission on Youth Report – State of Youth of Loudoun County, 2026", href: doc(1956) },
          { num: "10.c", title: "Broadband Implementation Plan – Update", href: doc(1958) },
        ],
      },
      {
        heading: "Finance/GOED Committee reports (all on consent)",
        items: [
          { num: "11.a", title: "Award authority increase: Overhead Door and Security Gate Repair and Maintenance", href: doc(2012) },
          { num: "11.b", title: "Award authority increase: Advanced Technology Solutions Aggregator", href: doc(2000) },
          { num: "11.c", title: "Award authority increase: Software Solutions and Services", href: doc(2001) },
          { num: "11.d", title: "Contract award: Program Management and Governance Support Services", href: doc(2013) },
          { num: "11.e", title: "Contract renewal: Sidewalk and Trail Design Services", href: doc(2014) },
          { num: "11.f", title: "Loudoun Health Commission FY 2026 Annual Report", href: doc(2020) },
          { num: "11.g", title: "Proposed ordinance: real property owned by surviving spouses of certain persons killed in the line of duty", href: doc(2015) },
          { num: "11.h", title: "Reallocation of unspent Community Development Block Grant funds", href: doc(2026) },
          { num: "11.i", title: "St. Louis Deferred Forgivable Loan Program (Little River)", href: doc(2017) },
        ],
      },
      {
        heading: "Action items not proposed on consent",
        items: [
          { num: "14.b", title: "Appointments: nominations", href: doc(1934) },
          { num: "14.d", title: "BMI response: Limited Rent Supplement Program to Promote Housing Stability", href: doc(1993) },
          { num: "14.h", title: "Department of Planning and Zoning Work Plan", href: doc(1963) },
          { num: "14.j", title: "LEGI-2023-0097, Quantum Park: ZCPA-2023-0008 (Broad Run)", href: doc(1948) },
          { num: "14.l", title: "LEGI-2025-0020, Tuscarora Crossing Landbay 4: SPEX-2025-0036 (Leesburg)", href: doc(2004) },
          { num: "14.n", title: "BMI: Flock camera data collection from Loudoun County law enforcement departments", href: doc(2030) },
          { num: "14.o", title: "BMI: Golden Substation application scheduling (Sterling)", href: doc(2022) },
          { num: "14.p", title: "DEFERRED: Resolution to pause Board consideration of legislative applications for data centers and substations", href: doc(2023) },
          { num: "15", title: "Closed sessions (real property, Algonkian District; collective bargaining legal advice)" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-10-20-board-of-supervisors-business-meeting.pdf",
      txtUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-10-20-board-of-supervisors-business-meeting.txt",
      pdfNote: "84 pages",
    },
    moments: [
      { seconds: 783, label: "Meeting called to order." },
      { seconds: 923, item: "3", label: "Item 14.p deferral announced; consent agenda items read." },
      { seconds: 1501, item: "4", label: "Consent agenda vote." },
      { seconds: 10663, item: "15", label: "Board returns from closed session; certification vote." },
      { seconds: 11728, item: "8", label: "Public input session opens." },
      { seconds: 17619, item: "14.d", label: "Limited rent supplement initiative taken up." },
      { seconds: 19227, item: "14.h", label: "Planning and Zoning work plan presentation." },
      { seconds: 20832, item: "14.h", label: "Motion on gas-insulated substation setbacks and co-location read." },
      { seconds: 22095, item: "14.j", label: "Quantum Park application taken up." },
      { seconds: 23137, item: "14.l", label: "Tuscarora Crossing Landbay 4 application taken up." },
      { seconds: 24869, item: "14.n", label: "Flock camera data initiative taken up." },
      { seconds: 25788, item: "14.o", label: "Golden Substation scheduling motion read." },
    ],
  },

  // --- 2026-10-17 morning: Oct 14 BOS public hearing (Whisper transcript + Action Report posted Oct 16) ---
  {
    slug: "bos-2026-10-14-public-hearing",
    shareEnabled: true,
    shareContext: "Loudoun BOS, Oct 14, 2026",
    meetingId: "escribe-7960f118",
    title: "Board of Supervisors Public Hearing",
    dateLabel: "Wednesday, Oct 14, 2026",
    whenWhere: "Board Room, Government Center, Leesburg · video 1h 8m",
    official: {
      votesPosted: true,
      checkedLabel: "Oct 17, 2026, 8:00 AM ET",
      note: "Votes below are taken from the county Action Report (memo dated Oct 16, 2026).",
      links: [
        { label: "Agenda (eScribe)", href: OCT14_AGENDA_HTML },
        { label: "Action Report (PDF)", href: ACTION_OCT14 },
        {
          label: "County document folder for Board meetings",
          href: LASERFICHE_BOS,
        },
      ],
    },
    decisions: [
      {
        item: "3.a",
        action:
          "2028–2031 Board of Supervisors Term Compensation Structure forwarded to the Nov 5, 2026 Business Meeting for action, referring to Table 1 (Chair Randall’s substitute motion, seconded by Vice Chair Turner). Supervisor Glass’s original motion to forward the item (seconded by Supervisor Briskman) was replaced after the seconder did not accept a friendly amendment adding the Table 1 reference.",
        tally: "5-3-1 (Supervisors Kershner, Letourneau, and Umstattd opposed; Supervisor TeKrony absent)",
        source: { label: "Oct 14, 2026 Action Report", href: ACTION_OCT14 },
      },
      {
        item: "3.b",
        action:
          "Resolution approving the public use and necessity of acquiring real property interests by eminent domain for the Route 15 / Spinks Ferry Road / Newvalley Church Road Roundabout Project approved; County Attorney authorized to institute proceedings for the interests in Table 1 (Exhibits A–F). Consolidated hearing item.",
        tally: "7-0-2 (Supervisors Letourneau and TeKrony absent)",
        source: { label: "Oct 14, 2026 Action Report", href: ACTION_OCT14 },
      },
      {
        item: "3.c",
        action:
          "Resolution approving the public use and necessity of acquiring real property interests by eminent domain for Dulles West Boulevard (Northstar Boulevard to Arcola Boulevard) approved; County Attorney authorized to institute proceedings for the interests in Table 1 (Exhibits A–E). Consolidated hearing item.",
        tally: "7-0-2 (Supervisors Letourneau and TeKrony absent)",
        source: { label: "Oct 14, 2026 Action Report", href: ACTION_OCT14 },
      },
      {
        item: "3.d",
        action:
          "Resolution approving the public use and necessity of acquiring real property interests by eminent domain for the Sterling Boulevard and Glenn Drive intersection improvements approved; County Attorney authorized to institute proceedings for the interests in Table 1 (Exhibit A). Consolidated hearing item.",
        tally: "7-0-2 (Supervisors Letourneau and TeKrony absent)",
        source: { label: "Oct 14, 2026 Action Report", href: ACTION_OCT14 },
      },
      {
        item: "3.e",
        action:
          "Resolution approving the public use and necessity of acquiring real property interests by eminent domain for the Waxpool Road and Ashburn Road/Ryan Corner Place intersection improvements approved; County Attorney authorized to institute proceedings for the interests in Table 1 (Exhibits A and B). Consolidated hearing item.",
        tally: "7-0-2 (Supervisors Letourneau and TeKrony absent)",
        source: { label: "Oct 14, 2026 Action Report", href: ACTION_OCT14 },
      },
      {
        item: "3.f",
        action:
          "LEGI-2026-0001, Dulles Logistics: ZCPA-2026-0002 approved, subject to the Proffer Statement dated Sept 22, 2026 and the Findings for Approval (Attachments 1 and 2). Consolidated hearing item.",
        tally: "8-0-1 (Supervisor TeKrony absent)",
        source: { label: "Oct 14, 2026 Action Report", href: ACTION_OCT14 },
      },
    ],
    context: [],
    agenda: [
      {
        heading: "Hearing items (as published on the eScribe agenda)",
        dek: "Consolidated Hearing Agenda covered 3.b–3.f (per the Action Report); 3.a was heard separately; 3.g was advertised as deferred.",
        items: [
          { num: "3.a", title: "2028-2031 Board of Supervisors Term Compensation Structure (Countywide)", href: doc(1705) },
          { num: "3.b", title: "Eminent domain resolution: Route 15 / Spinks Ferry Road / Newvalley Church Road Roundabout Project (Catoctin)", href: doc(1695) },
          { num: "3.c", title: "Eminent domain resolution: Dulles West Boulevard, Northstar Boulevard to Arcola Boulevard (Dulles)", href: doc(1703) },
          { num: "3.d", title: "Eminent domain resolution: Sterling Boulevard and Glenn Drive Intersection Improvements (Sterling)", href: doc(1701) },
          { num: "3.e", title: "Eminent domain resolution: Waxpool Road and Ashburn Road/Ryan Corner Place Intersection Improvements (Ashburn and Broad Run)", href: doc(1698) },
          { num: "3.f", title: "LEGI-2026-0001, Dulles Logistics: ZCPA-2026-0002 (Dulles)", href: doc(1706) },
          { num: "3.g", title: "DEFERRED: LEGI-2024-0074, Spring Valley Technology Park: ZMAP-2025-0008, SPEX-2025-0009, SPEX-2025-0011, SPEX-2025-0136 & SPEX-2026-0004 (Ashburn)" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-10-14-board-of-supervisors-public-hearing.pdf",
      txtUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-10-14-board-of-supervisors-public-hearing.txt",
      pdfNote: "15 pages",
    },
    moments: [
      { seconds: 848, label: "Meeting called to order." },
      { seconds: 988, label: "Consolidated hearing agenda (3.b–3.f) read; Spring Valley Technology Park noted as deferred." },
      { seconds: 1678, item: "3.a", label: "2028–2031 Board compensation structure taken up." },
      { seconds: 2188, item: "3.a", label: "Public input on the compensation item." },
      { seconds: 3993, item: "3.a", label: "Substitute motion referencing Table 1 put to a vote." },
    ],
  },
  // --- 2026-10-11 morning: newest pending BOS + LCPS (interleaved) ---
  {
    slug: "lcps-2026-07-13-special",
    meetingId: "2026-07-13-1209536330",
    venue: "loudoun-lcps",
    title: "School Board Special Meeting",
    dateLabel: "Monday, Jul 13, 2026",
    whenWhere: "School Board meeting · video 2h 49m",
        official: {
      votesPosted: true,
      checkedLabel: "Oct 11, 2026, 8:40 AM ET",
      note: "Votes below are taken from the BoardDocs minutes for this special meeting (adopted record). Tallies list members as the minutes record them.",
      links: [
        { label: "BoardDocs meeting / minutes", href: boarddocsMeeting("DVQRL36E74A2") },
        { label: "BoardDocs (School Board)", href: BOARDDOCS_LCPS },
        { label: "Meeting video (Vimeo / LCPS-TV)", href: "https://player.vimeo.com/video/1209536330?rel=0" },
      ],
    },
    decisions: [
      {
        item: "1.02",
        action: "Granted Chair April Chandler's request to participate remotely using a personal exemption.",
        tally: "8-0 (Approved: LaBell, Donohue, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson)",
        source: { label: "Jul 13, 2026 BoardDocs minutes", href: boarddocsMeeting("DVQRL36E74A2") },
      },
      {
        item: "3.01",
        action: "Suspended the rules (2/3 required) to permit the School Board to consider and act upon Policy 6355.",
        tally: "8-1 (Approved: LaBell, Chandler, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson; Opposed: Donohue)",
        source: { label: "Jul 13, 2026 BoardDocs minutes", href: boarddocsMeeting("DVQRL36E74A2") },
      },
      {
        item: "3.01",
        action: "Adopted Policy 6355, Electric Transmission and Power Line Facilities on LCPS Property, as presented. A substitute motion to send the item to the Finance & Operations Committee for review failed.",
        tally: "Base motion 8-0-1 (Approved: LaBell, Chandler, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson; Abstained: Donohue). Substitute failed 3-6 (Approved: Donohue, Pepper, Shernoff; Opposed: Chandler, Griffiths, LaBell, Rashid, Riccardi, Svenson).",
        source: { label: "Jul 13, 2026 BoardDocs minutes", href: boarddocsMeeting("DVQRL36E74A2") },
      },
      {
        item: "3.01",
        action: "Authorized counsel to file a reconsideration/clarification petition in PUR-2025-00056 before the Virginia State Corporation Commission, along with other pleadings including a notice of appeal as may be required to safeguard the School Board's interests; and authorized a without-prejudice negotiation regarding the proposed transmission line routes with Dominion focused on safeguarding student safety and school operations (as amended by friendly amendment).",
        tally: "9-0 (Approved: LaBell, Chandler, Donohue, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson)",
        source: { label: "Jul 13, 2026 BoardDocs minutes", href: boarddocsMeeting("DVQRL36E74A2") },
      },
    ],
    context: [
      {
        text: "Special meeting held at Rock Ridge High School (boardroom renovations). Agenda limited to Dominion Energy Golden to Mars transmission line / Policy 6355. Adjournment recorded at 8:19 p.m.",
        source: { label: "Jul 13, 2026 BoardDocs minutes", href: boarddocsMeeting("DVQRL36E74A2") },
      },
    ],
        agenda: [
      {
        heading: "Action items",
        items: [
          { num: "1.02", title: "Remote participation (Chandler)" },
          { num: "3.01", title: "Dominion Energy – Golden to Mars / Policy 6355" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl: "/files/find-the-moment/loudoun-lcps/transcripts/coraggio-transcript-loudoun-lcps-2026-07-13-special-school-board-meeting.pdf",
      txtUrl: "/files/find-the-moment/loudoun-lcps/transcripts/coraggio-transcript-loudoun-lcps-2026-07-13-special-school-board-meeting.txt",
      pdfNote: "36 pages",
    },
    moments: [
      { seconds: 64, label: "Public comment." },
      { seconds: 1284, label: "Early agenda business." },
      { seconds: 3885, label: "Mid-meeting discussion." },
      { seconds: 7535, label: "Later agenda business." },
      { seconds: 10103, label: "Adjournment." },
    ],
  },
  {
    slug: "lcps-2026-06-23-4th-tuesday",
    meetingId: "2026-06-23-1203915618",
    venue: "loudoun-lcps",
    title: "School Board 4th Tuesday Meeting",
    dateLabel: "Tuesday, Jun 23, 2026",
    whenWhere: "School Board meeting · video 7h",
        official: {
      votesPosted: true,
      checkedLabel: "Oct 11, 2026, 8:40 AM ET",
      note: "Votes below are taken from the BoardDocs minutes for this meeting (adopted record). Tallies list members as the minutes record them.",
      links: [
        { label: "BoardDocs meeting / minutes", href: boarddocsMeeting("DUGNPZ60F897") },
        { label: "BoardDocs (School Board)", href: BOARDDOCS_LCPS },
        { label: "Meeting video (Vimeo / LCPS-TV)", href: "https://player.vimeo.com/video/1203915618?rel=0" },
      ],
    },
    decisions: [
      {
        item: "3",
        action: "Consent agenda adopted (3.01–3.16 as recorded): minutes of June 8 special and June 9 meetings; personnel actions; Consolidated Grant Application; Policy 8655 revisions; Elaine E. Thompson ES easement authorization; RFP renewals/awards (property/casualty insurance, lease/purchase financing, pest management, elevators, agency nursing, groceries); Policy 4370 revision; charter school technology/support contracts; Disability Pride Month and America 250 proclamations.",
        tally: "7-0-0 (Approved: LaBell, Chandler, Donohue, Rashid, Riccardi, Pepper, Svenson; Not present at vote: Griffiths, Shernoff)",
        source: { label: "Jun 23, 2026 BoardDocs minutes", href: boarddocsMeeting("DUGNPZ60F897") },
      },
      {
        item: "11.01",
        action: "FY26 Year-End Budget Alignment: approved a $2,300,000 transfer within the School Operating Fund; supplemental increases of $900,000 (VLDP), $200,000 (WC), and $50,000 (STD) funded by transfers from the School Operating Fund; and a $33,000,000 supplemental increase for the Health Self Insurance Fund recognizing FY25 County Year-End support and above-budget revenues.",
        tally: "8-0-0 (Approved: LaBell, Chandler, Donohue, Griffiths, Rashid, Riccardi, Pepper, Svenson; Not present at vote: Shernoff)",
        source: { label: "Jun 23, 2026 BoardDocs minutes", href: boarddocsMeeting("DUGNPZ60F897") },
      },
      {
        item: "11.02",
        action: "Adopted revised Policy 4310 (Purchasing Authority) as amended. Amendment struck section C.4 and D.3.b (with renumbering) as recorded.",
        tally: "Policy as amended 6-2-0 (Approved: LaBell, Chandler, Donohue, Rashid, Pepper, Svenson; Opposed: Griffiths, Riccardi; Not present at vote: Shernoff). Amendment 5-3-0 (Approved: Chandler, Donohue, Rashid, Pepper, Svenson; Opposed: LaBell, Griffiths, Riccardi; Not present at vote: Shernoff).",
        source: { label: "Jun 23, 2026 BoardDocs minutes", href: boarddocsMeeting("DUGNPZ60F897") },
      },
      {
        item: "11.03",
        action: "Approved LCPS Head Start Preschool Grant Continuation Application–Year 3 of 5 and Annual Governing Body Overview and Approvals; directed staff to consider expansion of STEP classrooms in staff plans for the upcoming Eastern Loudoun Elementary Boundary process.",
        tally: "7-0-1 (Approved: LaBell, Chandler, Donohue, Rashid, Riccardi, Pepper, Svenson; Abstained: Griffiths; Not present at vote: Shernoff)",
        source: { label: "Jun 23, 2026 BoardDocs minutes", href: boarddocsMeeting("DUGNPZ60F897") },
      },
      {
        item: "11.04",
        action: "Named the new high school at 41634 Steeplechase Loop Drive, Leesburg, Thornton Summit High School. A substitute motion to name it Red Hill High School failed; a motion to call the question also failed.",
        tally: "6-2-0 (Approved: LaBell, Chandler, Donohue, Rashid, Pepper, Svenson; Opposed: Griffiths, Riccardi; Not present at vote: Shernoff). Red Hill substitute failed 2-6; call the question failed 5-3.",
        source: { label: "Jun 23, 2026 BoardDocs minutes", href: boarddocsMeeting("DUGNPZ60F897") },
      },
      {
        item: "11.05",
        action: "Approved Policy 8210, Introduction to Student Discipline.",
        tally: "7-0-1 (Approved: LaBell, Chandler, Griffiths, Rashid, Riccardi, Pepper, Svenson; Abstained: Donohue; Not present at vote: Shernoff)",
        source: { label: "Jun 23, 2026 BoardDocs minutes", href: boarddocsMeeting("DUGNPZ60F897") },
      },
      {
        item: "11.06",
        action: "Approved Policy 8270, Student Dress Code, as amended (multiple amendments recorded in the minutes, including neckline language changes; a motion to return the policy to committee failed).",
        tally: "5-2-1 (Approved: LaBell, Chandler, Donohue, Riccardi, Svenson; Opposed: Griffiths, Rashid; Abstained: Pepper; Not present at vote: Shernoff)",
        source: { label: "Jun 23, 2026 BoardDocs minutes", href: boarddocsMeeting("DUGNPZ60F897") },
      },
      {
        item: "11.07",
        action: "Approved and adopted Revised Policy 8250, Bullying Prevention and Education, as amended.",
        tally: "7-1-0 (Approved: Chandler, Donohue, Griffiths, Rashid, Riccardi, Pepper, Svenson; Opposed: LaBell; Not present at vote: Shernoff)",
        source: { label: "Jun 23, 2026 BoardDocs minutes", href: boarddocsMeeting("DUGNPZ60F897") },
      },
      {
        item: "16.04",
        action: "Closed-meeting follow-on authorizations (as recorded): counsel actions on a former-employee legal matter (including filing an appeal); Chair/counsel resolution of a former-employee matter; staff/counsel actions on Loudoun County Circuit Court matter CL22-2964; and Chair/counsel/staff actions on real-property acquisition and PUR-2025-00056.",
        tally: "Each 7-0-0 (Approved: LaBell, Chandler, Donohue, Rashid, Riccardi, Pepper, Svenson; Not present at vote: Griffiths, Shernoff)",
        source: { label: "Jun 23, 2026 BoardDocs minutes", href: boarddocsMeeting("DUGNPZ60F897") },
      },
    ],
    context: [
      {
        text: "Griffiths and Shernoff not present for the consent vote; Shernoff not present for most evening Action Items. Adjournment recorded at 11:32 p.m.",
        source: { label: "Jun 23, 2026 BoardDocs minutes", href: boarddocsMeeting("DUGNPZ60F897") },
      },
    ],
        agenda: [
      {
        heading: "On consent (passed as recorded)",
        items: [
          { num: "3.01–3.03", title: "Prior minutes and personnel actions" },
          { num: "3.04–3.05", title: "Consolidated Grant Application; Policy 8655 revisions" },
          { num: "3.06–3.13", title: "Easement authorization, RFP renewals/awards, Policy 4370" },
          { num: "3.14–3.16", title: "Charter school contracts; Disability Pride Month and America 250 proclamations" },
        ],
      },
      {
        heading: "Action items (selected)",
        items: [
          { num: "11.01", title: "FY26 Year-End Budget Alignment" },
          { num: "11.02", title: "Policy 4310 – Purchasing Authority" },
          { num: "11.03", title: "Head Start grant continuation / STEP classrooms" },
          { num: "11.04", title: "HS-14 name (Thornton Summit High School)" },
          { num: "11.05–11.07", title: "Policies 8210, 8270, 8250" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl: "/files/find-the-moment/loudoun-lcps/transcripts/coraggio-transcript-loudoun-lcps-2026-06-23-4th-tuesday-school-board-meeting.pdf",
      txtUrl: "/files/find-the-moment/loudoun-lcps/transcripts/coraggio-transcript-loudoun-lcps-2026-06-23-4th-tuesday-school-board-meeting.txt",
      pdfNote: "68 pages",
    },
    moments: [
      { seconds: 36, label: "Meeting called to order." },
      { seconds: 321, label: "Consent agenda taken up." },
      { seconds: 8599, label: "Public comment." },
      { seconds: 19836, label: "Closed session." },
      { seconds: 24812, label: "Adjournment." },
    ],
  },
  {
    slug: "bos-2026-06-16-business",
    meetingId: "8199",
    venue: "loudoun-bos",
    title: "Board of Supervisors Business Meeting",
    dateLabel: "Tuesday, Jun 16, 2026",
    whenWhere: "Board Room, Government Center, Leesburg · video 8h 51m",
    official: {
      votesPosted: true,
      checkedLabel: "Oct 11, 2026, 8:15 AM ET",
      note: "Votes below are taken from the county Action Report (Granicus MetaViewer meta_id 284488).",
      links: [
        { label: "Agenda (Granicus)", href: granicusAgenda(8199) },
        { label: "Action Report (PDF)", href: granicusAction(8199, 284488) },
      ],
    },
    decisions: [
      {
        item: "Consent",
        action: "Consent agenda approved (R-1, R-2, 1b–1n, 1p, 1q, 1s, 2a, 3, 4, 5, 9, 10, 11, and 14).",
        tally: "7-0-2 (Supervisors Kershner and Saines absent)",
        source: { label: "Jun 16, 2026 Action Report", href: granicusAction(8199, 284488) },
      },
      {
        item: "1a",
        action: "2025 Capital Intensity Factors advertised for a future public hearing; implementation of the 100 percent phase of the 2023 CIFs paused until a future effective date (as recorded).",
        tally: "8-0-1 (Vice Chair Turner absent)",
        source: { label: "Jun 16, 2026 Action Report", href: granicusAction(8199, 284488) },
      },
    ],
    context: [],
    agenda: [
      {
        heading: "Agenda (see Granicus for official item list)",
        dek: "Item labels below are neutral topic markers from the meeting video for navigation only — not an official agenda reprint.",
        items: [
          { num: "—", title: "Call to order / procedural opening" },
          { num: "—", title: "Consent and/or hearing items (see Action Report when posted)" },
          { num: "—", title: "Public input / comment (when taken)" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-06-16-business.pdf",
      txtUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-06-16-business.txt",
      pdfNote: "101 pages",
    },
    moments: [
      { seconds: 421, label: "Meeting called to order." },
      { seconds: 576, label: "Consent agenda taken up." },
      { seconds: 647, label: "Closed session." },
      { seconds: 2040, label: "Public hearing item." },
      { seconds: 8591, label: "Adjournment." },
    ],
  },
  {
    slug: "bos-2026-06-10-public-hearing",
    meetingId: "8198",
    venue: "loudoun-bos",
    title: "Board of Supervisors Public Hearing",
    dateLabel: "Wednesday, Jun 10, 2026",
    whenWhere: "Board Room, Government Center, Leesburg · video 3h 10m",
    official: {
      votesPosted: true,
      checkedLabel: "Oct 11, 2026, 8:15 AM ET",
      note: "Votes below are taken from the county Action Report (Granicus MetaViewer meta_id 285182).",
      links: [
        { label: "Agenda (Granicus)", href: granicusAgenda(8198) },
        { label: "Action Report (PDF)", href: granicusAction(8198, 285182) },
      ],
    },
    decisions: [
      {
        item: "1",
        action: "FY 2027–FY 2032 Secondary Road Six-Year Plan forwarded to the July 7, 2026 Business Meeting for action; staff directed to bring the VDOT Secondary Road Program matter back after decision-making criteria are developed.",
        tally: "8-0-1 (Supervisor Letourneau absent)",
        source: { label: "Jun 10, 2026 Action Report", href: granicusAction(8198, 285182) },
      },
      {
        item: "2",
        action: "LEGI-2025-0012, Golden Substation — removed from the agenda.",
        source: { label: "Jun 10, 2026 Action Report", href: granicusAction(8198, 285182) },
      },
      {
        item: "3",
        action: "LEGI-2024-0012, Happy Paws K-9 forwarded to the July 21, 2026 Business Meeting for action (as amended in the Action Report).",
        tally: "7-0-2 (Supervisors Letourneau and Umstattd absent)",
        source: { label: "Jun 10, 2026 Action Report", href: granicusAction(8198, 285182) },
      },
      {
        item: "4",
        action: "LEGI-2025-0052, R&D Hamilton Academy deferred to the July 15, 2026 Public Hearing.",
        source: { label: "Jun 10, 2026 Action Report", href: granicusAction(8198, 285182) },
      },
    ],
    context: [],
    agenda: [
      {
        heading: "Agenda (see Granicus for official item list)",
        dek: "Item labels below are neutral topic markers from the meeting video for navigation only — not an official agenda reprint.",
        items: [
          { num: "—", title: "Call to order / procedural opening" },
          { num: "—", title: "Consent and/or hearing items (see Action Report when posted)" },
          { num: "—", title: "Public input / comment (when taken)" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-06-10-public-hearing.pdf",
      txtUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-06-10-public-hearing.txt",
      pdfNote: "48 pages",
    },
    moments: [
      { seconds: 668, label: "Meeting called to order." },
      { seconds: 3640, label: "Public comment." },
      { seconds: 3176, label: "Adjournment." },
    ],
  },
  {
    slug: "lcps-2026-06-09-2nd-tuesday",
    meetingId: "2026-06-09-1199853132",
    venue: "loudoun-lcps",
    title: "School Board 2nd Tuesday Meeting",
    dateLabel: "Tuesday, Jun 9, 2026",
    whenWhere: "School Board meeting · video 6h 28m",
        official: {
      votesPosted: true,
      checkedLabel: "Oct 11, 2026, 8:40 AM ET",
      note: "Votes below are taken from the BoardDocs minutes for this meeting (adopted record). Tallies list members as the minutes record them.",
      links: [
        { label: "BoardDocs meeting / minutes", href: boarddocsMeeting("DU2GDH431BE9") },
        { label: "BoardDocs (School Board)", href: BOARDDOCS_LCPS },
        { label: "Meeting video (Vimeo / LCPS-TV)", href: "https://player.vimeo.com/video/1199853132?rel=0" },
      ],
    },
    decisions: [
      {
        item: "3",
        action: "Consent agenda adopted (3.01–3.07 as recorded): minutes of May 26 meeting; personnel actions; RFP #R23260 turf maintenance renewal; RFP #R26022 EAP award; IFB #I26214 cafeteria paper supplies; religious attendance exemption; School Board Advisory Committee membership.",
        tally: "8-0-0 (Approved: LaBell, Chandler, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson; Not present at vote: Donohue)",
        source: { label: "Jun 9, 2026 BoardDocs minutes", href: boarddocsMeeting("DU2GDH431BE9") },
      },
      {
        item: "13.01",
        action: "Approved the resolution requesting financing for approved CIP projects not to exceed $91,160,000 for school purposes.",
        tally: "8-0-0 (Approved: LaBell, Chandler, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson; Not present at vote: Donohue)",
        source: { label: "Jun 9, 2026 BoardDocs minutes", href: boarddocsMeeting("DU2GDH431BE9") },
      },
      {
        item: "13.02",
        action: "Approved proposed changes to Policy 2350 (Appeal of Administrative Decisions) as amended (cross-reference to Policy 8160 added).",
        tally: "8-0-0 (Approved: LaBell, Chandler, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson; Not present at vote: Donohue)",
        source: { label: "Jun 9, 2026 BoardDocs minutes", href: boarddocsMeeting("DU2GDH431BE9") },
      },
      {
        item: "13.03",
        action: "Approved proposed changes to Policy 3040 (School Building Administration) as amended (Virginia Code §22.1-293 preface and principal/assistant-principal supervision language added).",
        tally: "8-0-0 (Approved: LaBell, Chandler, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson; Not present at vote: Donohue)",
        source: { label: "Jun 9, 2026 BoardDocs minutes", href: boarddocsMeeting("DU2GDH431BE9") },
      },
      {
        item: "13.04",
        action: "Approved Policy 8265, Student Searches Involving Students and Seizure of Contraband.",
        tally: "8-0-0 (Approved: LaBell, Chandler, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson; Not present at vote: Donohue)",
        source: { label: "Jun 9, 2026 BoardDocs minutes", href: boarddocsMeeting("DU2GDH431BE9") },
      },
    ],
    context: [
      {
        text: "Vice Chair Anne Donohue not present at vote for consent and Action Items recorded above. Adjournment recorded at 10:53 p.m.",
        source: { label: "Jun 9, 2026 BoardDocs minutes", href: boarddocsMeeting("DU2GDH431BE9") },
      },
    ],
        agenda: [
      {
        heading: "On consent (passed as recorded)",
        items: [
          { num: "3.01–3.02", title: "May 26 minutes; personnel actions" },
          { num: "3.03–3.05", title: "Turf maintenance renewal; EAP award; cafeteria paper IFB" },
          { num: "3.06–3.07", title: "Religious attendance exemption; advisory committee membership" },
        ],
      },
      {
        heading: "Action items",
        items: [
          { num: "13.01", title: "CIP financing request (not to exceed $91,160,000)" },
          { num: "13.02", title: "Policy 2350 – Appeal of Administrative Decisions" },
          { num: "13.03", title: "Policy 3040 – School Building Administration" },
          { num: "13.04", title: "Policy 8265 – Student Searches" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl: "/files/find-the-moment/loudoun-lcps/transcripts/coraggio-transcript-loudoun-lcps-2026-06-09-2nd-tuesday-school-board-meeting.pdf",
      txtUrl: "/files/find-the-moment/loudoun-lcps/transcripts/coraggio-transcript-loudoun-lcps-2026-06-09-2nd-tuesday-school-board-meeting.txt",
      pdfNote: "81 pages",
    },
    moments: [
      { seconds: 313, label: "Meeting called to order." },
      { seconds: 613, label: "Consent agenda taken up." },
      { seconds: 872, label: "Public hearing item." },
      { seconds: 4618, label: "Closed session." },
      { seconds: 7658, label: "Adjournment." },
    ],
  },
  {
    slug: "bos-2026-06-02-business",
    meetingId: "8191",
    venue: "loudoun-bos",
    title: "Board of Supervisors Business Meeting",
    dateLabel: "Tuesday, Jun 2, 2026",
    whenWhere: "Board Room, Government Center, Leesburg · video 7h 13m",
    official: {
      votesPosted: true,
      checkedLabel: "Oct 11, 2026, 8:15 AM ET",
      note: "Votes below are taken from the county Action Report (Granicus MetaViewer meta_id 283227).",
      links: [
        { label: "Agenda (Granicus)", href: granicusAgenda(8191) },
        { label: "Action Report (PDF)", href: granicusAction(8191, 283227) },
      ],
    },
    decisions: [
      {
        item: "Consent",
        action: "Consent agenda approved (R-1–R-6, 2a, 3, 4, 5, 7, 9, and 11).",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Saines absent)",
        source: { label: "Jun 2, 2026 Action Report", href: granicusAction(8191, 283227) },
      },
      {
        item: "1a",
        action: "Algonkian Parkway Multimodal Feasibility Study — Board directed staff not to pursue further evaluation of long-term improvements associated with Concept C (as recorded).",
        source: { label: "Jun 2, 2026 Action Report", href: granicusAction(8191, 283227) },
      },
      {
        item: "5",
        action: "High Voltage Direct Current Transmission Infrastructure Study Proposal initiated; Scope of Work approved (as recorded).",
        source: { label: "Jun 2, 2026 Action Report", href: granicusAction(8191, 283227) },
      },
      {
        item: "8",
        action: "LEGI-2023-0080, Valley Commerce Center approved subject to the Proffer Statement dated May 28, 2026 (as recorded).",
        source: { label: "Jun 2, 2026 Action Report", href: granicusAction(8191, 283227) },
      },
    ],
    context: [],
    agenda: [
      {
        heading: "Agenda (see Granicus for official item list)",
        dek: "Item labels below are neutral topic markers from the meeting video for navigation only — not an official agenda reprint.",
        items: [
          { num: "—", title: "Call to order / procedural opening" },
          { num: "—", title: "Consent and/or hearing items (see Action Report when posted)" },
          { num: "—", title: "Public input / comment (when taken)" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-06-02-business.pdf",
      txtUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-06-02-business.txt",
      pdfNote: "77 pages",
    },
    moments: [
      { seconds: 455, label: "Meeting called to order." },
      { seconds: 642, label: "Consent agenda taken up." },
      { seconds: 1239, label: "Closed session." },
      { seconds: 3540, label: "Adjournment." },
      { seconds: 8622, label: "Public comment." },
    ],
  },
  {
    slug: "lcps-2026-05-26-4th-tuesday",
    meetingId: "2026-05-26-1195679789",
    venue: "loudoun-lcps",
    title: "School Board 4th Tuesday Meeting",
    dateLabel: "Tuesday, May 26, 2026",
    whenWhere: "School Board meeting · video 6h 59m",
        official: {
      votesPosted: true,
      checkedLabel: "Oct 11, 2026, 8:40 AM ET",
      note: "Votes below are taken from the BoardDocs minutes for this meeting (adopted June 9, 2026). Tallies list members as the minutes record them.",
      links: [
        { label: "BoardDocs meeting / minutes", href: boarddocsMeeting("DTMGXL45D585") },
        { label: "BoardDocs (School Board)", href: BOARDDOCS_LCPS },
        { label: "Meeting video (Vimeo / LCPS-TV)", href: "https://player.vimeo.com/video/1195679789?rel=0" },
      ],
    },
    decisions: [
      {
        item: "2",
        action: "Consent agenda adopted (2.01–2.10 as recorded): minutes of April 28, May 11 special, and May 12 meetings; personnel actions; IFB athletic equipment and toner/ink; Caribbean American Heritage Month, Gun Violence Awareness Day, LGBTQ+ Pride Month, and Juneteenth proclamations.",
        tally: "3-0-4 (Approved: Chandler, Pepper, Rashid; Abstained: Griffiths, LaBell, Riccardi, Shernoff; Not present at vote: Donohue, Svenson)",
        source: { label: "May 26, 2026 BoardDocs minutes", href: boarddocsMeeting("DTMGXL45D585") },
      },
      {
        item: "11.01",
        action: "Adopted the proposed meeting calendar for the FY 2028–FY 2033 Capital Budget and an Eastern Loudoun Planning District elementary school attendance zone change process; directed notification of the listed elementary school communities (notification does not indicate a zone will change).",
        tally: "9-0 (Approved: LaBell, Chandler, Donohue, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson)",
        source: { label: "May 26, 2026 BoardDocs minutes", href: boarddocsMeeting("DTMGXL45D585") },
      },
      {
        item: "15.04",
        action: "Following the School Board's October 28, 2025 vote under Policy 7014, upheld the superintendent's September 30, 2025 decision pertaining to this employee matter.",
        tally: "7-0-1 (Approved: LaBell, Chandler, Griffiths, Rashid, Riccardi, Pepper, Svenson; Abstained: Shernoff; Not present at vote: Donohue)",
        source: { label: "May 26, 2026 BoardDocs minutes", href: boarddocsMeeting("DTMGXL45D585") },
      },
      {
        item: "15.04",
        action: "Directed staff to take the actions as discussed in closed regarding the specific public officer and matter pertaining to litigation, and reaffirmed the confidentiality and claim of privilege of the matters discussed in closed.",
        tally: "8-0-0 (Approved: LaBell, Chandler, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson; Not present at vote: Donohue)",
        source: { label: "May 26, 2026 BoardDocs minutes", href: boarddocsMeeting("DTMGXL45D585") },
      },
    ],
    context: [
      {
        text: "Gap / note: consent passed 3-0-4 with Donohue and Svenson not present at that vote (both had been approved for remote participation earlier). Work-session items 3.01–3.03 (Title I / after-school / summer programs) were not recorded as Action Item votes. Adjournment recorded at 11:25 p.m.",
        source: { label: "May 26, 2026 BoardDocs minutes", href: boarddocsMeeting("DTMGXL45D585") },
      },
    ],
        agenda: [
      {
        heading: "On consent (passed as recorded)",
        items: [
          { num: "2.01–2.04", title: "Prior minutes and personnel actions" },
          { num: "2.05–2.06", title: "Athletic equipment IFB; toner/ink IFB" },
          { num: "2.07–2.10", title: "Heritage Month / Awareness Day / Pride Month / Juneteenth proclamations" },
        ],
      },
      {
        heading: "Action items",
        items: [
          { num: "11.01", title: "Capital budget / Eastern Loudoun elementary attendance zone process calendar" },
          { num: "15.04", title: "Closed-meeting follow-on (employee matter; litigation privilege)" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl: "/files/find-the-moment/loudoun-lcps/transcripts/coraggio-transcript-loudoun-lcps-2026-05-26-4th-tuesday-school-board-meeting.pdf",
      txtUrl: "/files/find-the-moment/loudoun-lcps/transcripts/coraggio-transcript-loudoun-lcps-2026-05-26-4th-tuesday-school-board-meeting.txt",
      pdfNote: "65 pages",
    },
    moments: [
      { seconds: 323, label: "Meeting called to order." },
      { seconds: 414, label: "Consent agenda taken up." },
      { seconds: 9987, label: "Public comment." },
      { seconds: 10899, label: "Public hearing item." },
      { seconds: 17891, label: "Closed session." },
    ],
  },
  {
    slug: "bos-2026-05-19-business",
    meetingId: "8185",
    venue: "loudoun-bos",
    title: "Board of Supervisors Business Meeting",
    dateLabel: "Tuesday, May 19, 2026",
    whenWhere: "Board Room, Government Center, Leesburg · video 8h 53m",
    official: {
      votesPosted: true,
      checkedLabel: "Oct 11, 2026, 8:15 AM ET",
      note: "Votes below are taken from the county Action Report (Granicus MetaViewer meta_id 282415).",
      links: [
        { label: "Agenda (Granicus)", href: granicusAgenda(8185) },
        { label: "Action Report (PDF)", href: granicusAction(8185, 282415) },
      ],
    },
    decisions: [
      {
        item: "Consent",
        action: "Consent agenda approved (R-1–R-6, 1b, 1c, 1e, 1f, 1h, 2a, 3a, 4, 5, 6, 7, 8, 9, 13, and 15).",
        tally: "8-0-1 (Supervisor Saines absent)",
        source: { label: "May 19, 2026 Action Report", href: granicusAction(8185, 282415) },
      },
      {
        item: "—",
        action: "Items 11 (Valley Commerce Center) and 16 (Juneteenth Celebration – Loudoun Freedom Center) deferred to the June 2, 2026 Business Meeting (announced at the meeting; recorded in the Action Report).",
        source: { label: "May 19, 2026 Action Report", href: granicusAction(8185, 282415) },
      },
    ],
    context: [],
    agenda: [
      {
        heading: "Agenda (see Granicus for official item list)",
        dek: "Item labels below are neutral topic markers from the meeting video for navigation only — not an official agenda reprint.",
        items: [
          { num: "—", title: "Call to order / procedural opening" },
          { num: "—", title: "Consent and/or hearing items (see Action Report when posted)" },
          { num: "—", title: "Public input / comment (when taken)" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-05-19-business.pdf",
      txtUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-05-19-business.txt",
      pdfNote: "84 pages",
    },
    moments: [
      { seconds: 380, label: "Meeting called to order." },
      { seconds: 570, label: "Closed session." },
      { seconds: 631, label: "Consent agenda taken up." },
      { seconds: 2026, label: "Public comment." },
      { seconds: 4948, label: "Adjournment." },
    ],
  },
  {
    slug: "bos-2026-05-13-business-reconvened",
    meetingId: "8179",
    venue: "loudoun-bos",
    title: "Board of Supervisors Business Meeting (reconvened May 5)",
    dateLabel: "Wednesday, May 13, 2026",
    whenWhere: "Board Room, Government Center, Leesburg · video 34m",
    official: {
      votesPosted: false,
      checkedLabel: "Oct 29, 2026, 8:40 AM ET",
      note: "Official vote record not yet posted on Granicus for this clip (Action Report section present but no Action Report document linked). Decisions will be filled from the county Action Report when available. Do not infer votes from the video or machine transcript.",
      links: [
        { label: "Agenda (Granicus)", href: granicusAgenda(8179) },
        { label: "Meeting video (Granicus)", href: "https://loudoun.granicus.com/player/clip/8179" },
      ],
    },
    decisions: [],
    context: [],
    agenda: [
      {
        heading: "Agenda (see Granicus for official item list)",
        dek: "Item labels below are neutral topic markers from the meeting video for navigation only — not an official agenda reprint.",
        items: [
          { num: "—", title: "Call to order / procedural opening" },
          { num: "—", title: "Consent and/or hearing items (see Action Report when posted)" },
          { num: "—", title: "Public input / comment (when taken)" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-05-13-business-reconvened.pdf",
      txtUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-05-13-business-reconvened.txt",
      pdfNote: "2 pages",
    },
    moments: [
      { seconds: 0, label: "Early agenda business." },
      { seconds: 25, label: "Closed session." },
      { seconds: 55, label: "Mid-meeting discussion." },
      { seconds: 2048, label: "Later agenda business." },
    ],
  },
  {
    slug: "bos-2026-05-13-public-hearing",
    meetingId: "8178",
    venue: "loudoun-bos",
    title: "Board of Supervisors Public Hearing",
    dateLabel: "Wednesday, May 13, 2026",
    whenWhere: "Board Room, Government Center, Leesburg · video 1h 48m",
    official: {
      votesPosted: false,
      checkedLabel: "Oct 29, 2026, 8:40 AM ET",
      note: "Official vote record not yet posted on Granicus for this clip (Action Report section present but no Action Report document linked). Decisions will be filled from the county Action Report when available. Do not infer votes from the video or machine transcript.",
      links: [
        { label: "Agenda (Granicus)", href: granicusAgenda(8178) },
        { label: "Meeting video (Granicus)", href: "https://loudoun.granicus.com/player/clip/8178" },
      ],
    },
    decisions: [],
    context: [],
    agenda: [
      {
        heading: "Agenda (see Granicus for official item list)",
        dek: "Item labels below are neutral topic markers from the meeting video for navigation only — not an official agenda reprint.",
        items: [
          { num: "—", title: "Call to order / procedural opening" },
          { num: "—", title: "Consent and/or hearing items (see Action Report when posted)" },
          { num: "—", title: "Public input / comment (when taken)" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-05-13-public-hearing.pdf",
      txtUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-05-13-public-hearing.txt",
      pdfNote: "27 pages",
    },
    moments: [
      { seconds: 265, label: "Meeting called to order." },
      { seconds: 1105, label: "Early agenda business." },
      { seconds: 1252, label: "Public input." },
      { seconds: 3066, label: "Mid-meeting discussion." },
      { seconds: 4837, label: "Later agenda business." },
    ],
  },
  {
    slug: "lcps-2026-05-12-2nd-tuesday",
    meetingId: "2026-05-12-1191636709",
    venue: "loudoun-lcps",
    title: "School Board 2nd Tuesday Meeting",
    dateLabel: "Tuesday, May 12, 2026",
    whenWhere: "School Board meeting · video 6h 33m",
        official: {
      votesPosted: true,
      checkedLabel: "Oct 11, 2026, 8:40 AM ET",
      note: "Votes below are taken from the BoardDocs minutes for this meeting (adopted record). Tallies list members as the minutes record them.",
      links: [
        { label: "BoardDocs meeting / minutes", href: boarddocsMeeting("DT6HMP4919FD") },
        { label: "BoardDocs (School Board)", href: BOARDDOCS_LCPS },
        { label: "Meeting video (Vimeo / LCPS-TV)", href: "https://player.vimeo.com/video/1191636709?rel=0" },
      ],
    },
    decisions: [
      {
        item: "3",
        action: "Consent agenda adopted (3.01–3.11 as recorded): personnel actions; renewals (fresh produce, ice cream, milk, vehicle repair, petroleum); revised Policies 5310/5330 deletion, 6640, and 8080; VSBA Excellence in Workforce Readiness Award application; ratification of April 28 closed-meeting certification motion.",
        tally: "8-0-0 (Approved: LaBell, Chandler, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson; Not present at vote: Donohue)",
        source: { label: "May 12, 2026 BoardDocs minutes", href: boarddocsMeeting("DT6HMP4919FD") },
      },
      {
        item: "13.01",
        action: "Approved a $6,200,000 budget increase for the FY27 School Operating Fund and requested the Loudoun County Board of Supervisors appropriate the corresponding increase (as recorded).",
        tally: "7-1-0 (Approved: LaBell, Chandler, Rashid, Shernoff, Riccardi, Pepper, Svenson; Opposed: Griffiths; Not present at vote: Donohue)",
        source: { label: "May 12, 2026 BoardDocs minutes", href: boarddocsMeeting("DT6HMP4919FD") },
      },
      {
        item: "13.02",
        action: "Adopted new Policy 4190, Other Post Employment Benefits (OPEB) Funding. Two Riccardi amendments failed (C.7 annual OPEB reporting language failed 4-4; a further amendment failed 3-5).",
        tally: "Policy adopted 7-1-0 (Approved: LaBell, Chandler, Rashid, Shernoff, Riccardi, Pepper, Svenson; Opposed: Griffiths; Not present at vote: Donohue). C.7 amendment failed 4-4; second amendment failed 3-5.",
        source: { label: "May 12, 2026 BoardDocs minutes", href: boarddocsMeeting("DT6HMP4919FD") },
      },
      {
        item: "13.03",
        action: "Approved renewal of the LCPS contract with Fairfax County Public Schools to continue sending students to Thomas Jefferson High School for Science and Technology for SY2027-2028 (as recorded).",
        tally: "8-0-0 (Approved: LaBell, Chandler, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson; Not present at vote: Donohue)",
        source: { label: "May 12, 2026 BoardDocs minutes", href: boarddocsMeeting("DT6HMP4919FD") },
      },
      {
        item: "13.04",
        action: "Approved and adopted Revised Policy 8115, Individuals Who May Be Admitted Free.",
        tally: "8-0-0 (Approved: LaBell, Chandler, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson; Not present at vote: Donohue)",
        source: { label: "May 12, 2026 BoardDocs minutes", href: boarddocsMeeting("DT6HMP4919FD") },
      },
      {
        item: "13.05",
        action: "Accepted and adopted New Policy 8425, Student-Athlete Extreme Heat Safety and Protection.",
        tally: "8-0-0 (Approved: LaBell, Chandler, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson; Not present at vote: Donohue)",
        source: { label: "May 12, 2026 BoardDocs minutes", href: boarddocsMeeting("DT6HMP4919FD") },
      },
      {
        item: "13.06",
        action: "Approved the 2026-2027 Local Plan for Career and Technical Education (CTE) Perkins Funds and endorsed the Chair and Superintendent to sign the local plan.",
        tally: "8-0-0 (Approved: LaBell, Chandler, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson; Not present at vote: Donohue)",
        source: { label: "May 12, 2026 BoardDocs minutes", href: boarddocsMeeting("DT6HMP4919FD") },
      },
      {
        item: "17.04",
        action: "Authorized the School Board Chair to take action as discussed in the closed session.",
        tally: "8-0-0 (Approved: LaBell, Chandler, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson; Not present at vote: Donohue)",
        source: { label: "May 12, 2026 BoardDocs minutes", href: boarddocsMeeting("DT6HMP4919FD") },
      },
    ],
    context: [
      {
        text: "Vice Chair Anne Donohue absent (minutes attendance). Gap note: minutes narrative describes the Policy 4190 C.7 amendment failing on a 4-4 tie before listing the base adoption vote; both outcomes are recorded as above. Adjournment follows closed-meeting items.",
        source: { label: "May 12, 2026 BoardDocs minutes", href: boarddocsMeeting("DT6HMP4919FD") },
      },
    ],
        agenda: [
      {
        heading: "On consent (passed as recorded)",
        items: [
          { num: "3.01–3.06", title: "Personnel actions; produce/ice cream/milk/vehicle/petroleum renewals" },
          { num: "3.07–3.09", title: "Policies 5310/5330, 6640, 8080" },
          { num: "3.10–3.11", title: "VSBA workforce readiness award; April 28 certification ratification" },
        ],
      },
      {
        heading: "Action items",
        items: [
          { num: "13.01", title: "FY27 budget supplemental ($6.2M state funding)" },
          { num: "13.02", title: "Policy 4190 – OPEB Funding" },
          { num: "13.03", title: "TJHSST / FCPS agreement renewal" },
          { num: "13.04–13.06", title: "Policies 8115, 8425; CTE Perkins local plan" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl: "/files/find-the-moment/loudoun-lcps/transcripts/coraggio-transcript-loudoun-lcps-2026-05-12-2nd-tuesday-school-board-meeting.pdf",
      txtUrl: "/files/find-the-moment/loudoun-lcps/transcripts/coraggio-transcript-loudoun-lcps-2026-05-12-2nd-tuesday-school-board-meeting.txt",
      pdfNote: "68 pages",
    },
    moments: [
      { seconds: 125, label: "Meeting called to order." },
      { seconds: 366, label: "Consent agenda taken up." },
      { seconds: 10731, label: "Public comment." },
      { seconds: 15022, label: "Public hearing item." },
    ],
  },
  {
    slug: "bos-2026-05-05-business",
    meetingId: "8174",
    venue: "loudoun-bos",
    title: "Board of Supervisors Business Meeting",
    dateLabel: "Tuesday, May 5, 2026",
    whenWhere: "Board Room, Government Center, Leesburg · video 6h 26m",
    official: {
      votesPosted: true,
      checkedLabel: "Oct 11, 2026, 8:15 AM ET",
      note: "Votes below are taken from the county Action Report (Granicus MetaViewer meta_id 281233).",
      links: [
        { label: "Agenda (Granicus)", href: granicusAgenda(8174) },
        { label: "Action Report (PDF)", href: granicusAction(8174, 281233) },
      ],
    },
    decisions: [
      {
        item: "Consent",
        action: "Consent agenda approved (R-1–R-8, 1a, 2, 5, 10, and 13).",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Turner absent)",
        source: { label: "May 5, 2026 Action Report", href: granicusAction(8174, 281233) },
      },
      {
        item: "3",
        action: "Banshee Reeks Nature Preserve equestrian-use amendments adopted (as recorded).",
        source: { label: "May 5, 2026 Action Report", href: granicusAction(8174, 281233) },
      },
      {
        item: "4",
        action: "High Voltage Direct Current Transmission Infrastructure Study Proposal deferred to the June 2, 2026 Business Meeting.",
        source: { label: "May 5, 2026 Action Report", href: granicusAction(8174, 281233) },
      },
      {
        item: "6",
        action: "Staff directed to draft a Human Rights Ordinance and return to a future Business Meeting (as recorded).",
        source: { label: "May 5, 2026 Action Report", href: granicusAction(8174, 281233) },
      },
      {
        item: "8",
        action: "Route 50 Safety and Operational Study forwarded to the Transportation and Land Use Committee.",
        tally: "8-0-1 (Vice Chair Turner absent)",
        source: { label: "May 5, 2026 Action Report", href: granicusAction(8174, 281233) },
      },
    ],
    context: [],
    agenda: [
      {
        heading: "Agenda (see Granicus for official item list)",
        dek: "Item labels below are neutral topic markers from the meeting video for navigation only — not an official agenda reprint.",
        items: [
          { num: "—", title: "Call to order / procedural opening" },
          { num: "—", title: "Consent and/or hearing items (see Action Report when posted)" },
          { num: "—", title: "Public input / comment (when taken)" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-05-05-business.pdf",
      txtUrl: "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-05-05-business.txt",
      pdfNote: "73 pages",
    },
    moments: [
      { seconds: 632, label: "Closed session." },
      { seconds: 684, label: "Consent agenda taken up." },
      { seconds: 3684, label: "Public comment." },
      { seconds: 4261, label: "Public hearing item." },
      { seconds: 18725, label: "Adjournment." },
    ],
  },

  // --- 2026-10-10 morning: newest pending BOS + LCPS (interleaved) ---
  {
    slug: "lcps-2026-09-22-4th-tuesday",
    meetingId: "2026-09-22-1229286967",
    venue: "loudoun-lcps",
    title: "School Board 4th Tuesday Meeting",
    dateLabel: "Tuesday, Sep 22, 2026",
    whenWhere: "School Board meeting · video 7h 5m",
    official: {
      votesPosted: true,
      checkedLabel: "Oct 29, 2026, 8:40 AM ET",
      note: "Votes below are taken from the BoardDocs minutes for this meeting (posted to BoardDocs after the Board's Oct 27, 2026 consent agenda listed them for adoption). Motion text is quoted from the minutes, shortened where marked with …; tallies list members as the minutes record them. Item 12.03 (Policy 8155): the minutes list the main-motion vote first, then the amendments; the last recorded 12.03 vote is Mrs. Griffiths' motion, as amended by Ms. Riccardi, to move the item to the next School Board meeting (Policy 8155 was then adopted on Oct 13, 2026). Items 13.01–13.07 were information items; 14.01 (cameras during public comment) and 15.01 were not addressed due to time constraints. Adjourned 11:30 p.m.",
      links: [
        { label: "Sep 22, 2026 BoardDocs minutes", href: boarddocsMeeting("DXGKG851ACED") },
        { label: "BoardDocs (School Board)", href: BOARDDOCS_LCPS },
        { label: "Meeting video (Vimeo / LCPS-TV)", href: "https://player.vimeo.com/video/1229286967?rel=0" },
      ],
    },
    decisions: [
      { item: "3.01–3.10", action: "Items 3.01–3.10 (adopted together): That the Loudoun County School Board adopt the September 22, 2026, Business Consent Agenda.", tally: "9-0 (Approved: Kari LaBell, April Chandler, Anne Donohue, Deana Griffiths, Sumera Rashid, Lauren Shernoff, Amy Riccardi, Jon Pepper, Ross Svenson)", source: { label: "Sep 22, 2026 BoardDocs minutes", href: boarddocsMeeting("DXGKG851ACED") } },
      { item: "4.01–4.04", action: "Items 4.01–4.04 (adopted together): That the Loudoun County School Board adopt the September 22, 2026, Proclamation Consent Agenda.", tally: "6-0-3 (Approved: Kari LaBell, April Chandler, Anne Donohue, Sumera Rashid, Jon Pepper, Ross Svenson; Abstained: Deana Griffiths, Lauren Shernoff, Amy Riccardi)", source: { label: "Sep 22, 2026 BoardDocs minutes", href: boarddocsMeeting("DXGKG851ACED") } },
      { item: "12.01", action: "Department of Business and Financial Services: FY26 Budget Supplemental for Workers' Compensation Fund: That the School Board approve an FY26 supplemental increase to the Workers’ Compensation Fund by $1.8 million, to be funded by transfers from the School Operating Fund to maintain two-months of claims reserve.", tally: "8-0-1 (Approved: April Chandler, Anne Donohue, Deana Griffiths, Sumera Rashid, Lauren Shernoff, Amy Riccardi, Jon Pepper, Ross Svenson; Abstained: Kari LaBell)", source: { label: "Sep 22, 2026 BoardDocs minutes", href: boarddocsMeeting("DXGKG851ACED") } },
      { item: "12.02", action: "Department of Business and Financial Services: School Board Calendar for the Development of the Fiscal Year 2028 Budget: That the Loudoun County School Board approve the proposed budget development calendar for the FY28 Annual Budget.", tally: "6-2-1 (Approved: April Chandler, Anne Donohue, Sumera Rashid, Lauren Shernoff, Jon Pepper, Ross Svenson; Opposed: Deana Griffiths, Amy Riccardi; Abstained: Kari LaBell)", source: { label: "Sep 22, 2026 BoardDocs minutes", href: boarddocsMeeting("DXGKG851ACED") } },
      { item: "12.02", action: "Department of Business and Financial Services: School Board Calendar for the Development of the Fiscal Year 2028 Budget: Motion Fails: Motion to amend by Ms. Riccardi to postpone the vote until the next School Board meeting.", tally: "4-5 (Approved: Kari LaBell, Deana Griffiths, Lauren Shernoff, Amy Riccardi; Opposed: April Chandler, Anne Donohue, Sumera Rashid, Jon Pepper, Ross Svenson)", source: { label: "Sep 22, 2026 BoardDocs minutes", href: boarddocsMeeting("DXGKG851ACED") } },
      { item: "12.03", action: "Student Services Committee: Revised Policy 8155, Out-of-Zone School Transfers: That the Loudoun County School Board adopt revised Policy 8155, Out-of-Zone School transfers as amended.", tally: "6-2-1 (Approved: April Chandler, Anne Donohue, Sumera Rashid, Lauren Shernoff, Jon Pepper, Ross Svenson; Opposed: Deana Griffiths, Amy Riccardi; Abstained: Kari LaBell)", source: { label: "Sep 22, 2026 BoardDocs minutes", href: boarddocsMeeting("DXGKG851ACED") } },
      { item: "12.03", action: "Student Services Committee: Revised Policy 8155, Out-of-Zone School Transfers: Motion to amend to restore the language “captured in Policy 2350”. The amended sentence would read: “If an out-of-zone school transfer is denied any time during the school year, it shall be allowed review by the appeals process captured in Policy 2350.”", tally: "8-1 (Approved: Kari LaBell, April Chandler, Anne Donohue, Deana Griffiths, Sumera Rashid, Amy Riccardi, Jon Pepper, Ross Svenson; Opposed: Lauren Shernoff)", source: { label: "Sep 22, 2026 BoardDocs minutes", href: boarddocsMeeting("DXGKG851ACED") } },
      { item: "12.03", action: "Student Services Committee: Revised Policy 8155, Out-of-Zone School Transfers: Motion to amend that the Loudoun County School Board revise Policy 8155 (redline version), by striking the language at lines 60-63 that reads, \"This process is only available to students currently enrolled and attending their assigned school. Parents may not apply for an out-of-zone school transfer for students who have not yet attended (“set foot inside”) their future assigned school,\" and…", tally: "8-0-1 (Approved: April Chandler, Anne Donohue, Deana Griffiths, Sumera Rashid, Lauren Shernoff, Amy Riccardi, Jon Pepper, Ross Svenson; Abstained: Kari LaBell)", source: { label: "Sep 22, 2026 BoardDocs minutes", href: boarddocsMeeting("DXGKG851ACED") } },
      { item: "12.03", action: "Student Services Committee: Revised Policy 8155, Out-of-Zone School Transfers: Motion to amend to re-categorize what is currently reflected as Section (C)(3), entitled “Reasons for Out-of-Zone School Transfers”, as a new discrete Section (D) (which will result in the re-numbering and re-lettering of subsequent sections).", tally: "9-0 (Approved: Kari LaBell, April Chandler, Anne Donohue, Deana Griffiths, Sumera Rashid, Lauren Shernoff, Amy Riccardi, Jon Pepper, Ross Svenson)", source: { label: "Sep 22, 2026 BoardDocs minutes", href: boarddocsMeeting("DXGKG851ACED") } },
      { item: "12.03", action: "Student Services Committee: Revised Policy 8155, Out-of-Zone School Transfers: Motion to amend by Mr. Pepper to insert a new section with the following language after what is currently reflected as Section (D) but will be re-lettered to Section (E). Section (F) is entitled \"Continuity of Out-of-Zone School Transfers.\" A new (F)(1) would read \"Students who were attending a school to which they were assigned outside of their attendance zone as a result of the former LCPS…", tally: "5-4 (Approved: April Chandler, Deana Griffiths, Sumera Rashid, Jon Pepper, Ross Svenson; Opposed: Kari LaBell, Anne Donohue, Lauren Shernoff, Amy Riccardi)", source: { label: "Sep 22, 2026 BoardDocs minutes", href: boarddocsMeeting("DXGKG851ACED") } },
      { item: "12.03", action: "Student Services Committee: Revised Policy 8155, Out-of-Zone School Transfers: Motion to amend to insert sections (F)(2) and (F)(3). (F)(2) would read that an out-of-zone school transfer is contingent upon the student being in compliance with school rules and regulations and may be rescinded. Failure to meet expectations following an out-of-zone transfer may result in a principal initiating a warning letter that the out-of-zone transfer may be rescinded. Prior to requesting…", tally: "5-2-2 (Approved: Kari LaBell, April Chandler, Sumera Rashid, Jon Pepper, Ross Svenson; Opposed: Lauren Shernoff, Amy Riccardi; Abstained: Anne Donohue, Deana Griffiths)", source: { label: "Sep 22, 2026 BoardDocs minutes", href: boarddocsMeeting("DXGKG851ACED") } },
      { item: "12.03", action: "Student Services Committee: Revised Policy 8155, Out-of-Zone School Transfers: Motion to amend by Mr. Pepper that, as a result of the passage of the prior amendment, to strike lines 194-207 of the proposed redlined version of Policy 8155. Motion to amend the amendment by Mrs. Griffiths to send Policy 8155 back to committee as amended. Seconded by Ms. Riccardi Ms. Riccardi makes a friendly amendment (accepted by Mrs. Griffiths) to move this item to the next School Board Meeting.", tally: "9-0 (Approved: Kari LaBell, April Chandler, Anne Donohue, Deana Griffiths, Sumera Rashid, Lauren Shernoff, Amy Riccardi, Jon Pepper, Ross Svenson)", source: { label: "Sep 22, 2026 BoardDocs minutes", href: boarddocsMeeting("DXGKG851ACED") } },
      { item: "12.04", action: "Human Resources and Talent Development (HRTD): School Calendar Options for the 2028-29 School Year: That the Loudoun County School Board adopt the Rashid calendar option for the 2028-2029 school year as amended.", tally: "5-4 (Approved: April Chandler, Anne Donohue, Sumera Rashid, Jon Pepper, Ross Svenson; Opposed: Kari LaBell, Deana Griffiths, Lauren Shernoff, Amy Riccardi)", source: { label: "Sep 22, 2026 BoardDocs minutes", href: boarddocsMeeting("DXGKG851ACED") } },
      { item: "12.04", action: "Human Resources and Talent Development (HRTD): School Calendar Options for the 2028-29 School Year: Motion to amend that EID al-Fitr observed holiday change from February 15, 2029, to February 14, 2029, on the proposed Rashid calendar.", tally: "8-0-1 (Approved: April Chandler, Anne Donohue, Deana Griffiths, Sumera Rashid, Lauren Shernoff, Amy Riccardi, Jon Pepper, Ross Svenson; Abstained: Kari LaBell)", source: { label: "Sep 22, 2026 BoardDocs minutes", href: boarddocsMeeting("DXGKG851ACED") } },
      { item: "12.04", action: "Human Resources and Talent Development (HRTD): School Calendar Options for the 2028-29 School Year: Motion to amend to include in Dr. Rashid's calendar January 4th and 5th as student holidays and ensure that staff are held harmless salary-wise for the removal of these two days.", tally: "6-2-1 (Approved: Kari LaBell, April Chandler, Anne Donohue, Sumera Rashid, Jon Pepper, Ross Svenson; Opposed: Lauren Shernoff, Amy Riccardi; Abstained: Deana Griffiths)", source: { label: "Sep 22, 2026 BoardDocs minutes", href: boarddocsMeeting("DXGKG851ACED") } },
    ],
    context: [],
    agenda: [
      {
        heading: "Official agenda (from BoardDocs minutes)",
        dek: "Items as listed in the Sep 22, 2026 BoardDocs minutes.",
        items: [
          { num: "1", title: "Call to Order (4:30 p.m.): attendance" },
          { num: "2.01", title: "Disclosures" },
          { num: "3.01", title: "Minutes of the September 8, 2026, 2nd Tuesday School Board Meeting" },
          { num: "3.02", title: "Minutes of the September 14, 2026, Special School Board Meeting - Closed Session Only" },
          { num: "3.03", title: "Personnel Actions" },
          { num: "3.04", title: "Finance & Operations Committee: Renewal of IFB # I26100 Wind and String Instrument Repair Services" },
          { num: "3.05", title: "Finance & Operations Committee: Award of IFB # I27100, Custodial Supplies and Equipment for Ongoing Needs" },
          { num: "3.06", title: "Finance & Operations Committee: Renewal of RFP #R23268 Tree Services" },
          { num: "3.07", title: "Finance & Operations Committee: Renewal of RFP #R25274 Playground Equipment and Related Products and Services" },
          { num: "3.08", title: "Finance & Operations Committee: Renewal of RFP #R25310 Construction Support Services" },
          { num: "3.09", title: "Finance & Operations Committee: Renewal of RFP #R26014 Job Order Contracting for General Construction (JOC)" },
          { num: "3.10", title: "Department of Student Services: Exemption from School Attendance for Religious Reasons" },
          { num: "4.01", title: "Department of Business and Financial Services: National Farm-to-School Month Proclamation" },
          { num: "4.02", title: "Department of Student Services: Disability History and Awareness Month Proclamation" },
          { num: "4.03", title: "Department of Student Services: Domestic and Dating Violence Awareness Month Proclamation" },
          { num: "4.04", title: "Department of Support Services: School Bus Safety Awareness Month and Transportation Employees’ Appreciation Day Proclamation" },
          { num: "5.01", title: "Departments of Teaching and Learning and Digital Innovation: Intentional Instructional Technology in LCPS" },
          { num: "6.01", title: "The School Board will recess for dinner and reconvene at 6:30 p.m." },
          { num: "8.01", title: "Heritage High School Guitar Ensemble" },
          { num: "9.01", title: "Linda Lam, Park View High School" },
          { num: "9.02", title: "Toni Wyllie, Riverside High School" },
          { num: "10.01", title: "Superintendent's Report" },
          { num: "11.01", title: "Procedures for Public Comment" },
          { num: "12.01", title: "Department of Business and Financial Services: FY26 Budget Supplemental for Workers' Compensation Fund" },
          { num: "12.02", title: "Department of Business and Financial Services: School Board Calendar for the Development of the Fiscal Year 2028 Budget" },
          { num: "12.03", title: "Student Services Committee: Revised Policy 8155, Out-of-Zone School Transfers" },
          { num: "12.04", title: "Human Resources and Talent Development (HRTD): School Calendar Options for the 2028-29 School Year" },
          { num: "13.01", title: "Legislative and Policy Committee: Revised Policy 1010, School Division Legal Status" },
          { num: "13.02", title: "Legislative and Policy Committee: Revised Policy 1035, School Board Norms, Protocols and Violations" },
          { num: "13.03", title: "Legislative and Policy Committee: Revised Policy 7712, Sick Leave" },
          { num: "13.04", title: "Legislative and Policy Committee: New Policy 7713, Bereavement Leave" },
          { num: "13.05", title: "Legislative and Policy Committee: Legislative Update" },
          { num: "13.06", title: "Specialized Programs & Centers Committee: Family and Community Engagement (FACE) Resource Hub Proposal" },
          { num: "13.07", title: "Office of the Superintendent: 4th Quarter Forecast" },
          { num: "14.01", title: "Cameras During Public Comment (Not addressed due to time constraints.)" },
          { num: "15.01", title: "Board Members' Comments and Committee Reports (3 minutes each)" },
          { num: "16.01", title: "New Business" },
          { num: "17", title: "Adjournment (11:30 p.m.)" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl:
        "/files/find-the-moment/loudoun-lcps/transcripts/coraggio-transcript-loudoun-lcps-2026-09-22-4th-tuesday-school-board-meeting.pdf",
      txtUrl:
        "/files/find-the-moment/loudoun-lcps/transcripts/coraggio-transcript-loudoun-lcps-2026-09-22-4th-tuesday-school-board-meeting.txt",
      pdfNote: "95 pages",
    },
    moments: [
      { seconds: 239, label: "Meeting called to order." },
      { seconds: 540, label: "Business consent agenda taken up." },
      { seconds: 2310, label: "Instructional technology / AI policy discussion." },
      { seconds: 8420, item: "11", label: "Public comment opens." },
      { seconds: 11857, item: "12", label: "Action items begin after recess." },
    ],
  },
  {
    slug: "bos-2026-07-22-business-reconvened",
    meetingId: "8216",
    venue: "loudoun-bos",
    title: "Board of Supervisors Business Meeting (reconvened Jul 21)",
    dateLabel: "Wednesday, Jul 22, 2026",
    whenWhere: "6:00 PM · Board Room, Government Center, Leesburg · video 5h 39m",
    official: {
      votesPosted: true,
      checkedLabel: "Oct 10, 2026, 8:00 AM ET",
      note: "Votes below are taken from the county Action Report (memo dated July 24, 2026).",
      links: [
        { label: "Agenda (Granicus)", href: granicusAgenda(8216) },
        {
          label: "Action Report (PDF)",
          href: granicusAction(8216, 286131),
        },
      ],
    },
    decisions: [
      {
        item: "Consent",
        action:
          "Consent agenda approved (R-1–R-7, 1a–1g, 2a–2c, 3a, 4, 5, 6, 9, 10, 12 Motion 2, and 13).",
        tally: "7-0-2 (Supervisors Kershner and Letourneau absent)",
        source: { label: "Jul 22, 2026 Action Report", href: granicusAction(8216, 286131) },
      },
      {
        item: "Point of Privilege",
        action:
          "Supervisor Briskman changed her vote to No on Item 5 (Barrister Substation, LEGI-2025-0010) from the July 7 meeting, resulting in approval 7-2 (Supervisors Briskman and Randall opposed).",
        source: { label: "Jul 22, 2026 Action Report", href: granicusAction(8216, 286131) },
      },
      {
        item: "I-1",
        action: "Legislative Report, 2026 General Assembly Session deferred to September 1, 2026 Business Meeting.",
        source: { label: "Jul 22, 2026 Action Report", href: granicusAction(8216, 286131) },
      },
      {
        item: "8",
        action:
          "Department of Planning and Zoning Work Plan motions (as amended in the Action Report), including related sewer-system deferral language.",
        tally: "See Action Report (multiple tallies, including 6-1-2 and 7-0-2)",
        source: { label: "Jul 22, 2026 Action Report", href: granicusAction(8216, 286131) },
      },
      {
        item: "11",
        action: "Happy Paws K-9 (LEGI-2024-0012) approved.",
        tally: "7-0-2 (Supervisors Kershner and Letourneau absent)",
        source: { label: "Jul 22, 2026 Action Report", href: granicusAction(8216, 286131) },
      },
      {
        item: "13",
        action: "BMI: Loudoun County Veterans Memorial redesign and reconstruction (as recorded).",
        tally: "7-0-2 (Supervisors Kershner and Letourneau absent)",
        source: { label: "Jul 22, 2026 Action Report", href: granicusAction(8216, 286131) },
      },
      {
        item: "14",
        action: "BMI: Operational regulations on existing data center backup generators (as amended).",
        tally: "7-0-2 (Supervisors Kershner and Letourneau absent)",
        source: { label: "Jul 22, 2026 Action Report", href: granicusAction(8216, 286131) },
      },
    ],
    context: [
      {
        text: "July 21 Business Meeting was postponed for lack of quorum (hazardous weather) and reconvened July 22 at 6:00 PM.",
        source: { label: "Jul 21, 2026 Action Report", href: granicusAction(8214, 286129) },
      },
    ],
    agenda: [
      {
        heading: "Information items",
        items: [
          { num: "I-1", title: "Legislative Report, 2026 General Assembly Session (deferred)" },
          { num: "I-2", title: "Reliability Standards and Electrical Transmission Planning — White Paper" },
        ],
      },
      {
        heading: "Action items (selected)",
        items: [
          { num: "8", title: "Department of Planning and Zoning Work Plan" },
          { num: "11", title: "Happy Paws K-9 special exceptions" },
          { num: "13", title: "BMI: Veterans Memorial redesign and reconstruction" },
          { num: "14", title: "BMI: Data center backup generator operational regulations" },
        ],
      },
      {
        heading: "On consent (passed as recorded)",
        items: [
          { num: "R-1–R-7", title: "Ceremonial resolutions and proclamations" },
          { num: "1a–1g", title: "Finance/Government Operations and Economic Development Committee items" },
          { num: "2a–2c", title: "Transportation and Land Use Committee items" },
          { num: "3a / 4–6 / 9–10 / 12", title: "Appointments, administrative items, and related actions on consent" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl:
        "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-07-22-business-reconvened.pdf",
      txtUrl:
        "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-07-22-business-reconvened.txt",
      pdfNote: "73 pages",
    },
    moments: [
      { seconds: 725, label: "Consent agenda is read." },
      { seconds: 1180, item: "13", label: "Veterans Memorial BMI discussed on consent." },
      { seconds: 4120, item: "I-2", label: "Transmission planning white paper taken up." },
      { seconds: 8936, item: "14", label: "Data center backup generator BMI discussed." },
      { seconds: 14513, item: "8", label: "DPZ Work Plan reached." },
    ],
  },
  {
    slug: "lcps-2026-09-15-retreat",
    meetingId: "2026-09-15-1227257661",
    venue: "loudoun-lcps",
    title: "School Board Retreat",
    dateLabel: "Monday, Sep 15, 2026",
    whenWhere: "School Board retreat · video 5h 53m",
    official: {
      votesPosted: true,
      checkedLabel: "Oct 15, 2026, 12:33 PM ET",
      note: "The BoardDocs minutes for this retreat (adopted Oct 13, 2026) are linked below; they record no motions or votes. The minutes list an FY28 budget discussion (morning and afternoon) and a work session on scheduling select committees for appeals, the weekly Board inquiries report, meals at Board meetings, proclamations, public comment, and invitations to school-level events. Called to order 9:00 a.m.; Vice Chair Donohue arrived at 12:15 p.m.; adjourned 3:30 p.m.",
      links: [
        { label: "Sep 15, 2026 BoardDocs minutes", href: boarddocsMeeting("DTRGE7436104") },
        { label: "BoardDocs (School Board)", href: BOARDDOCS_LCPS },
        { label: "Meeting video (Vimeo / LCPS-TV)", href: "https://player.vimeo.com/video/1227257661?rel=0" },
      ],
    },
    decisions: [],
    context: [],
    agenda: [
      {
        heading: "Official agenda (from BoardDocs minutes)",
        dek: "Items as listed in the adopted Sep 15, 2026 minutes. No motions or votes are recorded.",
        items: [
          { num: "1", title: "Call to Order (9:00 a.m.): attendance and disclosures" },
          { num: "2.01", title: "Budget Discussion (FY28 budget retreat)" },
          { num: "3", title: "Lunch Break 12:00–12:30" },
          { num: "4.01", title: "Budget Discussion (continued)" },
          { num: "5.01", title: "Work Session: Scheduling of Select Committees for Appeals" },
          { num: "5.02", title: "Work Session: Weekly Board Inquiries Report" },
          { num: "5.03", title: "Work Session: Meals at Board Meetings" },
          { num: "5.04", title: "Work Session: Proclamations" },
          { num: "5.05", title: "Work Session: Public Comment" },
          { num: "5.06", title: "Work Session: Invitations for Board Members to Significant School Level Events" },
          { num: "6", title: "Adjournment (3:30 p.m.)" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl:
        "/files/find-the-moment/loudoun-lcps/transcripts/coraggio-transcript-loudoun-lcps-2026-09-15-school-board-retreat.pdf",
      txtUrl:
        "/files/find-the-moment/loudoun-lcps/transcripts/coraggio-transcript-loudoun-lcps-2026-09-15-school-board-retreat.txt",
      pdfNote: "79 pages",
    },
    moments: [
      { seconds: 21, label: "Retreat called to order." },
      { seconds: 480, label: "Strategic discussion underway." },
      { seconds: 21075, label: "Retreat adjourned." },
    ],
  },
  {
    slug: "bos-2026-07-21-business",
    meetingId: "8214",
    venue: "loudoun-bos",
    title: "Board of Supervisors Business Meeting",
    dateLabel: "Tuesday, Jul 21, 2026",
    whenWhere: "Board Room, Government Center, Leesburg · video ~5m (postponed; no quorum)",
    official: {
      votesPosted: true,
      checkedLabel: "Oct 10, 2026, 8:00 AM ET",
      note: "This sitting was postponed for lack of quorum (hazardous weather). Action recorded in the July 21 Action Report; business was taken up at the July 22 reconvened meeting.",
      links: [
        { label: "Agenda (Granicus)", href: granicusAgenda(8214) },
        { label: "Action Report (PDF)", href: granicusAction(8214, 286129) },
        { label: "Reconvened meeting recap (Jul 22)", href: "/counties/loudoun/recaps/bos-2026-07-22-business-reconvened" },
      ],
    },
    decisions: [
      {
        item: "Call to order",
        action:
          "Meeting postponed to Wednesday, July 22, 2026, at 6:00 PM under Rule 1.H (hazardous weather; no quorum in the Board Room).",
        source: { label: "Jul 21, 2026 Action Report", href: granicusAction(8214, 286129) },
      },
    ],
    context: [],
    agenda: [
      {
        heading: "As recorded",
        items: [
          { num: "—", title: "Call to order; meeting postponed (see Action Report)" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl:
        "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-07-21-business.pdf",
      txtUrl:
        "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-07-21-business.txt",
      pdfNote: "2 pages",
    },
    moments: [
      { seconds: 239, label: "Meeting called to order; postponement announced." },
      { seconds: 316, label: "Sitting ends after postponement announcement." },
    ],
  },
  {
    slug: "lcps-2026-09-08-2nd-tuesday",
    meetingId: "2026-09-08-1225039248",
    venue: "loudoun-lcps",
    title: "School Board 2nd Tuesday Meeting",
    dateLabel: "Tuesday, Sep 8, 2026",
    whenWhere: "School Board meeting · video ~6h+",
    official: {
      votesPosted: true,
      checkedLabel: "Oct 10, 2026, 8:40 AM ET",
      note: "Votes below are taken from the BoardDocs minutes for this meeting (adopted record). Tallies list members as the minutes record them.",
      links: [
        { label: "BoardDocs meeting / minutes", href: boarddocsMeeting("DWNJY54F612D") },
        { label: "BoardDocs (School Board)", href: BOARDDOCS_LCPS },
        { label: "Meeting video (Vimeo / LCPS-TV)", href: "https://player.vimeo.com/video/1225039248?rel=0" },
      ],
    },
    decisions: [
      {
        item: "3",
        action:
          "Consent agenda adopted as amended. Minutes record that Items 3.09 through 3.15 were removed from consent (Riccardi), with Item 3.13 (LGBTQ+ History Month Proclamation) and the Constitution Week Proclamation set for separate consideration (Griffiths; LaBell). Remaining consent items as recorded under 3.01–3.08 include prior meeting minutes, personnel actions, Fiscal Impact Committee appointee (Adnan Mamoon), RFP awards, easement authorizations, and religious attendance exemption.",
        tally:
          "7-0-1 (Approved: Chandler, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson; Abstained: LaBell; Not present at vote: Donohue)",
        source: { label: "Sep 8, 2026 BoardDocs minutes", href: boarddocsMeeting("DWNJY54F612D") },
      },
      {
        item: "12.01",
        action:
          "Adopted National Arts in Education Week, High School Voter Registration Week, National Hispanic Heritage Month, Dyslexia Awareness Month, and Bullying Prevention Month proclamations.",
        tally:
          "6-0-3 (Approved: LaBell, Chandler, Donohue, Rashid, Pepper, Svenson; Abstained: Griffiths, Shernoff, Riccardi)",
        source: { label: "Sep 8, 2026 BoardDocs minutes", href: boarddocsMeeting("DWNJY54F612D") },
      },
      {
        item: "12.02",
        action:
          "Adopted the proclamation recognizing September 17–23, 2026 as Constitution Week.",
        tally:
          "7-0-2 (Approved: LaBell, Chandler, Donohue, Rashid, Riccardi, Pepper, Svenson; Abstained: Griffiths, Shernoff)",
        source: { label: "Sep 8, 2026 BoardDocs minutes", href: boarddocsMeeting("DWNJY54F612D") },
      },
      {
        item: "12.03",
        action:
          "Adopted the LGBTQ+ History Month Proclamation recognizing October 2026 as LGBTQ+ History Month in Loudoun County Public Schools.",
        tally:
          "5-1-3 (Approved: Chandler, Donohue, Rashid, Pepper, Svenson; Opposed: Griffiths; Abstained: LaBell, Shernoff, Riccardi)",
        source: { label: "Sep 8, 2026 BoardDocs minutes", href: boarddocsMeeting("DWNJY54F612D") },
      },
      {
        item: "12.04",
        action:
          "FY27 Budget Final Alignment: aligned the FY27 Adopted Budget with the state’s final FY26–28 biennium budget, recognizing an additional $14,000,000 of state revenue in the School Operating Fund and corresponding expenses as outlined in the staff plan as amended; further requested the Board of Supervisors appropriate and increase the FY27 School Operating Fund accordingly.",
        tally:
          "9-0 (Approved: LaBell, Chandler, Donohue, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson)",
        source: { label: "Sep 8, 2026 BoardDocs minutes", href: boarddocsMeeting("DWNJY54F612D") },
      },
      {
        item: "12.04 (amendment)",
        action:
          "Amended the recommended action to strike $1,880,000 for Delayed Procurement of Panic Buttons and $120,000 for Unanticipated budget needs or overages from the staff plan, and to reallocate that $2,000,000 to Title I and English Learner purposes set forth in the schedule in the minutes. Total appropriation of $14,000,000 unchanged.",
        tally:
          "8-0-1 (Approved: LaBell, Chandler, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson; Abstained: Donohue)",
        source: { label: "Sep 8, 2026 BoardDocs minutes", href: boarddocsMeeting("DWNJY54F612D") },
      },
      {
        item: "12.05",
        action: "Approved the proposed changes to Policy 2420 (Meeting Procedures) as amended.",
        tally:
          "9-0 (Approved: LaBell, Chandler, Donohue, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson)",
        source: { label: "Sep 8, 2026 BoardDocs minutes", href: boarddocsMeeting("DWNJY54F612D") },
      },
      {
        item: "12.05 (amendment)",
        action:
          "Amended the proposed redline of Policy 2420 to replace \"shall\" on Line 72 with \"may\", and to strike the sentence on Lines 73–75 that reads: \"If a member's remote participation is challenged, the School Board shall vote on whether to allow such participation.\"",
        tally:
          "9-0 (Approved: LaBell, Chandler, Donohue, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson)",
        source: { label: "Sep 8, 2026 BoardDocs minutes", href: boarddocsMeeting("DWNJY54F612D") },
      },
      {
        item: "12.06",
        action:
          "Adopted new Policy 5340, Safe and Supportive Removal of Students in the Educational Setting, as amended.",
        tally:
          "9-0 (Approved: LaBell, Chandler, Donohue, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson)",
        source: { label: "Sep 8, 2026 BoardDocs minutes", href: boarddocsMeeting("DWNJY54F612D") },
      },
      {
        item: "12.06 (amendment)",
        action:
          "Amended proposed Policy 5340, Section B(1), by inserting after \"designated supportive area\" on line 17 (clean version): \", or the removal of other students from the instructional setting to allow a student to remain in the instructional setting, for the purpose of de-escalation or regulation of a student or students.\"",
        tally:
          "9-0 (Approved: LaBell, Chandler, Donohue, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson)",
        source: { label: "Sep 8, 2026 BoardDocs minutes", href: boarddocsMeeting("DWNJY54F612D") },
      },
    ],
    context: [
      {
        text: "Gap: minutes state Items 3.09–3.15 were removed from consent for separate action; Item 3.09 (School Board Advisory Committee Membership) has no separate Action Item vote recorded after the amendment. Proclamation items appear as 12.01–12.03.",
        source: { label: "Sep 8, 2026 BoardDocs minutes", href: boarddocsMeeting("DWNJY54F612D") },
      },
      {
        text: "Vice Chair Anne Donohue arrived at 6:30 p.m. (minutes attendance).",
        source: { label: "Sep 8, 2026 BoardDocs minutes", href: boarddocsMeeting("DWNJY54F612D") },
      },
    ],
    agenda: [
      {
        heading: "On consent (as amended)",
        items: [
          { num: "3.01", title: "Minutes of the August 11, 2026, 2nd Tuesday School Board Meeting" },
          { num: "3.02", title: "Personnel Actions" },
          { num: "3.03", title: "Fiscal Impact Committee appointee (Adnan Mamoon)" },
          { num: "3.04", title: "Award of RFP #R23250 Printing Graphic Design, Mailing, and Related Services" },
          { num: "3.05", title: "Award of RFP #R26024 Dental Insurance Services" },
          { num: "3.06", title: "Chair authorization to sign Waterford ES easement documents" },
          { num: "3.07", title: "Easements for Evergreen Mills Rd widening at Heritage HS, Simpson MS, Evergreen ES" },
          { num: "3.08", title: "Exemption from school attendance for religious reasons" },
        ],
      },
      {
        heading: "Action items",
        items: [
          { num: "12.01", title: "Proclamations (Arts in Education Week; High School Voter Registration Week; Hispanic Heritage Month; Dyslexia Awareness Month; Bullying Prevention Month)" },
          { num: "12.02", title: "Constitution Week Proclamation" },
          { num: "12.03", title: "LGBTQ+ History Month Proclamation" },
          { num: "12.04", title: "FY27 Budget Final Alignment" },
          { num: "12.05", title: "Revised Policy 2420, Meeting Procedures" },
          { num: "12.06", title: "New Policy 5340, Safe and Supportive Removal of Students in the Educational Setting" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl:
        "/files/find-the-moment/loudoun-lcps/transcripts/coraggio-transcript-loudoun-lcps-2026-09-08-2nd-tuesday-school-board-meeting.pdf",
      txtUrl:
        "/files/find-the-moment/loudoun-lcps/transcripts/coraggio-transcript-loudoun-lcps-2026-09-08-2nd-tuesday-school-board-meeting.txt",
      pdfNote: "82 pages",
    },
    moments: [
      { seconds: 194, label: "Meeting called to order." },
      { seconds: 436, label: "Consent / disclosure portion." },
      { seconds: 8902, label: "Public comment / recognition portion." },
      { seconds: 22853, item: "16", label: "New business; meeting winding down." },
    ],
  },
  {
    slug: "bos-2026-07-15-public-hearing",
    meetingId: "8213",
    venue: "loudoun-bos",
    title: "Board of Supervisors Public Hearing",
    dateLabel: "Wednesday, Jul 15, 2026",
    whenWhere: "Board Room, Government Center, Leesburg · video 5h 30m",
    official: {
      votesPosted: true,
      checkedLabel: "Oct 10, 2026, 8:00 AM ET",
      note: "Votes and forwards below are taken from the county Action Report (memo dated July 17, 2026).",
      links: [
        { label: "Agenda (Granicus)", href: granicusAgenda(8213) },
        { label: "Action Report (PDF)", href: granicusAction(8213, 285586) },
      ],
    },
    decisions: [
      {
        item: "4",
        action: "Tuscarora Landbay 4 (LEGI-2025-0020 / SPEX-2025-0036) forwarded to a Business Meeting for action.",
        tally: "9-0",
        source: { label: "Jul 15, 2026 Action Report", href: granicusAction(8213, 285586) },
      },
      {
        item: "5",
        action: "Loudoun School for Advanced Studies (LEGI-2025-0063) approved.",
        tally: "9-0",
        source: { label: "Jul 15, 2026 Action Report", href: granicusAction(8213, 285586) },
      },
      {
        item: "6",
        action:
          "Tech Park at Dulles Substation (LEGI-2025-0007): ratification and forward motions as recorded (see Action Report for Motion 1 and Motion 2 tallies).",
        source: { label: "Jul 15, 2026 Action Report", href: granicusAction(8213, 285586) },
      },
      {
        item: "7",
        action: "Golden Substation (LEGI-2025-0012) forwarded (as amended) to a future meeting.",
        tally: "7-1-1 (Supervisor Turner opposed; Supervisor Briskman absent)",
        source: { label: "Jul 15, 2026 Action Report", href: granicusAction(8213, 285586) },
      },
      {
        item: "8",
        action: "R&D Hamilton Academy (LEGI-2025-0052) forwarded.",
        tally: "9-0",
        source: { label: "Jul 15, 2026 Action Report", href: granicusAction(8213, 285586) },
      },
    ],
    context: [],
    agenda: [
      {
        heading: "Public hearing items (selected)",
        items: [
          { num: "4", title: "Tuscarora Landbay 4 special exception" },
          { num: "5", title: "Loudoun School for Advanced Studies" },
          { num: "6", title: "Tech Park at Dulles Substation" },
          { num: "7", title: "Golden Substation" },
          { num: "8", title: "R&D Hamilton Academy" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl:
        "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-07-15-public-hearing.pdf",
      txtUrl:
        "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-07-15-public-hearing.txt",
      pdfNote: "73 pages",
    },
    moments: [
      { seconds: 607, label: "Public hearing called to order." },
      { seconds: 1731, item: "4", label: "Tuscarora Landbay 4 taken up." },
      { seconds: 1502, item: "5", label: "Loudoun School for Advanced Studies discussed." },
      { seconds: 16281, item: "7", label: "Golden Substation staff presentation." },
      { seconds: 19842, label: "Public hearing adjourned." },
    ],
  },
  {
    slug: "lcps-2026-08-11-2nd-tuesday",
    meetingId: "2026-08-11-1217434020",
    venue: "loudoun-lcps",
    title: "School Board 2nd Tuesday Meeting",
    dateLabel: "Tuesday, Aug 11, 2026",
    whenWhere: "School Board meeting · video ~8h+",
    official: {
      votesPosted: true,
      checkedLabel: "Oct 10, 2026, 8:40 AM ET",
      note: "Votes below are taken from the BoardDocs minutes for this meeting (adopted September 8, 2026). Tallies list members as the minutes record them.",
      links: [
        { label: "BoardDocs meeting / minutes", href: boarddocsMeeting("DV3GCL432C63") },
        { label: "BoardDocs (School Board)", href: BOARDDOCS_LCPS },
        { label: "Meeting video (Vimeo / LCPS-TV)", href: "https://player.vimeo.com/video/1217434020?rel=0" },
      ],
    },
    decisions: [
      {
        item: "3",
        action:
          "Consent agenda adopted (3.01–3.08 as recorded): minutes of June 23 and July 13 meetings; personnel actions; Lucketts sanitary sewer/treatment facility easement adjustment; revised Policy 8160; Attendance Awareness Month and Suicide Prevention Awareness Month proclamations; School Board Advisory Committee membership.",
        tally:
          "7-0-1 (Approved: LaBell, Chandler, Rashid, Shernoff, Riccardi, Pepper, Svenson; Abstained: Griffiths; Not present at vote: Donohue)",
        source: { label: "Aug 11, 2026 BoardDocs minutes", href: boarddocsMeeting("DV3GCL432C63") },
      },
      {
        item: "15.01",
        action: "Motion to convene closed meeting approved.",
        tally:
          "9-0 (Approved: LaBell, Chandler, Donohue, Griffiths, Rashid, Shernoff, Riccardi, Pepper, Svenson)",
        source: { label: "Aug 11, 2026 BoardDocs minutes", href: boarddocsMeeting("DV3GCL432C63") },
      },
      {
        item: "15.02",
        action: "Motion to adjourn closed meeting approved.",
        tally:
          "8-0-1 (Approved: LaBell, Chandler, Donohue, Griffiths, Rashid, Shernoff, Pepper, Svenson; Abstained: Riccardi)",
        source: { label: "Aug 11, 2026 BoardDocs minutes", href: boarddocsMeeting("DV3GCL432C63") },
      },
      {
        item: "15.03",
        action:
          "Closed-meeting certification (Resolution #02-26/27) approved. Minutes record Riccardi’s statement alleging a departure from the closed-meeting exemption (including reference to informal votes in closed session) and a repeated certification vote after clarification.",
        tally:
          "First certification 7-2 (Opposed: Griffiths, Riccardi); repeated certification 8-1 (Opposed: Riccardi)",
        source: { label: "Aug 11, 2026 BoardDocs minutes", href: boarddocsMeeting("DV3GCL432C63") },
      },
      {
        item: "15.04",
        action:
          "Authorized execution of documents necessary and appropriate pertaining to the respective student matter considered in closed meeting.",
        tally:
          "8-0-1 (Approved: LaBell, Chandler, Donohue, Griffiths, Rashid, Shernoff, Pepper, Svenson; Abstained: Riccardi)",
        source: { label: "Aug 11, 2026 BoardDocs minutes", href: boarddocsMeeting("DV3GCL432C63") },
      },
      {
        item: "15.04",
        action:
          "Approved a limited waiver of closed-session confidentiality and associated attorney-client privilege regarding board-member behavior discussions, strictly limited to closed sessions on June 17, 2024; November 26, 2024; December 2, 2024; May 26, 2026; and August 11, 2026.",
        tally:
          "7-1-1 (Approved: LaBell, Chandler, Donohue, Rashid, Shernoff, Pepper, Svenson; Opposed: Riccardi; Abstained: Griffiths)",
        source: { label: "Aug 11, 2026 BoardDocs minutes", href: boarddocsMeeting("DV3GCL432C63") },
      },
      {
        item: "15.04",
        action:
          "Found that School Board member Deana Griffiths violated Policy 1030(B)(9) and (B)(10) (and further Policy 1030(B)(4) and Policy 1035(A)(6) as stated), referencing a prior Private Warning (June 17, 2024) and Private Letter of Reprimand (on or around December 6, 2024), and publicly censured her.",
        tally:
          "6-1-2 (Approved: Chandler, Donohue, Rashid, Shernoff, Pepper, Svenson; Opposed: Riccardi; Abstained: LaBell, Griffiths)",
        source: { label: "Aug 11, 2026 BoardDocs minutes", href: boarddocsMeeting("DV3GCL432C63") },
      },
    ],
    context: [
      {
        text: "Items 12.01–12.04 were Information Items only (including FY27 Budget Final Alignment, FY27 Audit Plan, Policy 2420, and Policy 5340); no action votes on those items at this meeting. Adjournment recorded at 12:42 a.m.",
        source: { label: "Aug 11, 2026 BoardDocs minutes", href: boarddocsMeeting("DV3GCL432C63") },
      },
      {
        text: "Vice Chair Anne Donohue arrived at 5:00 p.m. (minutes attendance).",
        source: { label: "Aug 11, 2026 BoardDocs minutes", href: boarddocsMeeting("DV3GCL432C63") },
      },
    ],
    agenda: [
      {
        heading: "On consent",
        items: [
          { num: "3.01", title: "Minutes of the June 23, 2026, 4th Tuesday School Board Meeting" },
          { num: "3.02", title: "Minutes of the July 13, 2026, Special School Board Meeting" },
          { num: "3.03", title: "Personnel Actions" },
          { num: "3.04", title: "Lucketts ES sanitary sewer / treatment facility easement adjustment" },
          { num: "3.05", title: "Revised Policy 8160, Exception to School Assignment Due to Attendance Zone Change" },
          { num: "3.06", title: "Attendance Awareness Month Proclamation" },
          { num: "3.07", title: "Suicide Prevention Awareness Month Proclamation" },
          { num: "3.08", title: "School Board Advisory Committee Membership" },
        ],
      },
      {
        heading: "Information items (no vote)",
        items: [
          { num: "12.01", title: "FY27 Budget Final Alignment" },
          { num: "12.02", title: "FY27 Audit Plan" },
          { num: "12.03", title: "Revised Policy 2420, Meeting Procedures" },
          { num: "12.04", title: "New Policy 5340 (information; action on Sep 8)" },
        ],
      },
      {
        heading: "Closed meeting",
        items: [
          { num: "15.01–15.04", title: "Convene, adjourn, certify, and motions required by closed meeting" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl:
        "/files/find-the-moment/loudoun-lcps/transcripts/coraggio-transcript-loudoun-lcps-2026-08-11-2nd-tuesday-school-board-meeting.pdf",
      txtUrl:
        "/files/find-the-moment/loudoun-lcps/transcripts/coraggio-transcript-loudoun-lcps-2026-08-11-2nd-tuesday-school-board-meeting.txt",
      pdfNote: "62 pages",
    },
    moments: [
      { seconds: 147, label: "Meeting called to order." },
      { seconds: 360, label: "Consent / disclosure portion." },
      { seconds: 8928, label: "Public comment portion." },
      { seconds: 28606, label: "Closed meeting adjournment motion." },
    ],
  },
  {
    slug: "bos-2026-07-07-business",
    meetingId: "8208",
    venue: "loudoun-bos",
    title: "Board of Supervisors Business Meeting",
    dateLabel: "Tuesday, Jul 7, 2026",
    whenWhere: "Board Room, Government Center, Leesburg · video ~6h+",
    official: {
      votesPosted: true,
      checkedLabel: "Oct 10, 2026, 8:00 AM ET",
      note: "Votes below are taken from the county Action Report (memo dated July 9, 2026).",
      links: [
        { label: "Agenda (Granicus)", href: granicusAgenda(8208) },
        { label: "Action Report (PDF)", href: granicusAction(8208, 285185) },
      ],
    },
    decisions: [
      {
        item: "Consent",
        action: "Consent agenda approved (1a, 1b, 1c, 1d, 2a, and 3).",
        tally: "7-0-2 (Supervisors Kershner and Saines absent)",
        source: { label: "Jul 7, 2026 Action Report", href: granicusAction(8208, 285185) },
      },
      {
        item: "1d",
        action: "Loudoun County Natural Resources Strategy adopted (draft in Attachment 2; staff directed to finalize).",
        tally: "7-0-2 (Supervisors Kershner and Saines absent)",
        source: { label: "Jul 7, 2026 Action Report", href: granicusAction(8208, 285185) },
      },
      {
        item: "5",
        action: "Barrister Substation (LEGI-2025-0010) approved subject to Conditions of Approval.",
        tally: "8-1 (Chair Randall opposed)",
        source: { label: "Jul 7, 2026 Action Report", href: granicusAction(8208, 285185) },
      },
      {
        item: "6",
        action: "Aspen Substation (LEGI-2024-0038) approved as amended.",
        tally: "8-1 (Supervisor Briskman opposed)",
        source: { label: "Jul 7, 2026 Action Report", href: granicusAction(8208, 285185) },
      },
    ],
    context: [
      {
        text: "On July 22, Supervisor Briskman changed her July 7 vote on Item 5 (Barrister) to No, yielding a recorded 7-2 outcome (Briskman and Randall opposed) as noted in the July 22 Action Report.",
        source: { label: "Jul 22, 2026 Action Report", href: granicusAction(8216, 286131) },
      },
    ],
    agenda: [
      {
        heading: "Information items",
        items: [
          { num: "I-1", title: "VACo Achievement Awards presentation" },
          { num: "I-2", title: "Electrical Substations White Paper" },
        ],
      },
      {
        heading: "Action items (selected)",
        items: [
          { num: "1d", title: "Loudoun County Natural Resources Strategy" },
          { num: "5", title: "Barrister Substation special exceptions" },
          { num: "6", title: "Aspen Substation special exceptions" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl:
        "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-07-07-business.pdf",
      txtUrl:
        "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-07-07-business.txt",
      pdfNote: "59 pages",
    },
    moments: [
      { seconds: 589, label: "Meeting called to order." },
      { seconds: 695, label: "Consent agenda discussion begins." },
      { seconds: 10551, item: "6", label: "Aspen Substation discussion." },
      { seconds: 16528, item: "5", label: "Barrister Substation taken up." },
      { seconds: 9561, label: "Closed session language read." },
    ],
  },

  {
    slug: "bos-2026-10-06-business",
    shareEnabled: true,
    shareContext: "Loudoun BOS, Oct 6, 2026",
    meetingId: "escribe-3a6eea40",
    title: "Board of Supervisors Business Meeting",
    dateLabel: "Tuesday, Oct 6, 2026",
    whenWhere: "4:00 PM · Board Room, Government Center, Leesburg · video 6h 36m",
    official: {
      votesPosted: true,
      checkedLabel: "Oct 9, 2026, 10:30 AM ET",
      note: "Votes and deferrals below are taken from the county Action Report (posted Oct 9, 2026).",
      links: [
        { label: "Agenda (eScribe)", href: OCT6_AGENDA_HTML },
        { label: "Agenda (PDF)", href: doc(1718) },
        { label: "Action Report (PDF)", href: ACTION_OCT6 },
        {
          label: "County document folder for this meeting",
          href: LASERFICHE_BOS,
        },
      ],
    },
    decisions: [
      {
        item: "4",
        action:
          "Consent agenda approved (7a–7j, 11a–11c, 12a, 14a, 14c, 14d, and 14e).",
        tally:
          "6-0-2-1 (Supervisors Glass and Letourneau absent; Supervisor Briskman abstained)",
        source: { label: "Oct 6, 2026 Action Report", href: ACTION_OCT6 },
      },
      {
        item: "10.a",
        action:
          "Motion to retain an independent third party to audit listed grandfathered data-center applications (up to $200,000; interim report Jan 20, 2027; final by April 20, 2027), as amended to include Tables 1 and 2 of Attachment 2, was tabled indefinitely.",
        tally: "7-2 (Supervisors Briskman and TeKrony opposed)",
        source: { label: "Oct 6, 2026 Action Report", href: ACTION_OCT6 },
      },
      {
        item: "14.f",
        action:
          "LEGI-2025-0020, Tuscarora Crossing Landbay 4 (SPEX-2025-0036) deferred to the October 20, 2026 Board of Supervisors Business Meeting.",
        source: { label: "Oct 6, 2026 Action Report", href: ACTION_OCT6 },
      },
      {
        item: "14.g",
        action:
          "Board directed staff to form a partnership via draft Memorandum of Agreement with the Loudoun Coalition to Prevent and End Homelessness (return draft for first Business Meeting in January 2027; hire consultant for Homelessness and Housing Instability Initiative; return Nov 5, 2026 with funding source and cost estimate).",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Saines absent)",
        source: { label: "Oct 6, 2026 Action Report", href: ACTION_OCT6 },
      },
      {
        item: "14.h (Motion 1)",
        action:
          "Board directed staff to research, develop, and return with findings and recommendations for a Loudoun County Community Trust Policy, and to review County procurement/contracting for systems that collect or share resident/visitor data (including ALPRs from firms such as Elsag, Flock, and Vigilant) and gather law-enforcement deployment/retention/access/sharing info, returning as soon as practicable.",
        tally: "6-0-3 (Supervisors Kershner, Letourneau, and Saines absent)",
        source: { label: "Oct 6, 2026 Action Report", href: ACTION_OCT6 },
      },
      {
        item: "14.h (Motion 2)",
        action:
          "Motion to waive attorney-client privilege for the confidential County Attorney memorandum on prohibiting federal civil immigration enforcement in/on County facilities/properties and authorize public release died due to lack of second (Chair Randall withdrew her second).",
        source: { label: "Oct 6, 2026 Action Report", href: ACTION_OCT6 },
      },
      {
        item: "14.i",
        action:
          "Board directed staff to research and identify funding sources (including state and federal grants) to reduce the financial burden on Broad Run Farms residents from the Broad Run Farms Waterline Extension Project and return with an update at a future Business Meeting.",
        tally: "8-0-1 (Supervisor Letourneau absent)",
        source: { label: "Oct 6, 2026 Action Report", href: ACTION_OCT6 },
      },
    ],
    context: [
      {
        text: "Two items on this agenda were deferred from the Sept 15, 2026 meeting: 14.e (Farmwell Road eminent domain) and the Tuscarora Crossing Landbay 4 special exception (now 14.f).",
        source: {
          label: "Sept 15, 2026 Action Report",
          href: ACTION_SEP15,
        },
      },
      {
        text: "The Oct 6 Action Report confirms item 14.f (Tuscarora Crossing Landbay 4) was deferred again, to the October 20, 2026 Board of Supervisors Business Meeting.",
        source: {
          label: "Oct 6, 2026 Action Report",
          href: ACTION_OCT6,
        },
      },
    ],
    agenda: [
      {
        heading: "Information items",
        dek: "Staff responses to Board Member Initiatives",
        items: [
          {
            num: "10.a",
            title: "Amendment to the 2025 Data Center Grandfathering Resolution",
            href: doc(1812),
          },
          { num: "10.b", title: "Microgrid white paper", href: doc(1797) },
          {
            num: "10.c",
            title: "Transmission line routing, Algonkian (former GWU campus)",
            href: doc(1818),
          },
        ],
      },
      {
        heading: "Action items not proposed on consent",
        items: [
          { num: "14.b", title: "Appointments: nominations", href: doc(1785) },
          {
            num: "14.f",
            title:
              "Tuscarora Crossing Landbay 4 special exception (130,000 sq ft government building), Leesburg District",
            href: doc(1823),
          },
          {
            num: "14.g",
            title: "BMI: Addressing homelessness and housing instability",
            href: doc(1801),
          },
          { num: "14.h", title: "BMI: Community Trust Policy", href: doc(1800) },
          {
            num: "14.i",
            title: "BMI: Offsetting the cost of the Broad Run Farms waterline extension",
            href: doc(1805),
          },
          { num: "15.a", title: "Closed session (business expansion, Leesburg District)" },
        ],
      },
      {
        heading: "Proposed on consent",
        dek: "Passed on consent as recorded in item 4 of the Action Report (7a–7j, 11a–11c, 12a, 14a, 14c, 14d, and 14e).",
        items: [
          { num: "7.a–7.j", title: "Ten proclamations and ceremonial resolutions" },
          {
            num: "11.a",
            title:
              "Safe Passage to Schools pilot; appropriate $924,795 in federal TAP funds, move $231,199 local match",
            href: doc(1806),
          },
          {
            num: "11.b",
            title:
              "Route 7 and Countryside Blvd shared-use paths and sidewalks: design endorsement",
            href: doc(1789),
          },
          {
            num: "11.c",
            title:
              "Route 7 eastbound widening, Loudoun County Pkwy to Route 28: design endorsement",
            href: doc(1793),
          },
          {
            num: "12.a",
            title: "Affordable Dwelling Unit covenant recordation updates (Chapter 1450)",
            href: doc(1810),
          },
          { num: "14.a", title: "Appointments: confirmations", href: doc(1783) },
          {
            num: "14.c",
            title:
              "Administrative items: FY2026 and FY2027 budget adjustments; VACo voting delegate",
            href: doc(1837),
          },
          {
            num: "14.d",
            title:
              "Resolution of intent to amend the noise ordinance (Chapter 654), commercial/industrial noise",
            href: doc(1842),
          },
          {
            num: "14.e",
            title: "Eminent domain for the Farmwell Road (Smith Switch Rd to Ashburn Rd) project",
            href: doc(1830),
          },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl:
        "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-10-06.pdf",
      txtUrl:
        "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-10-06.txt",
      pdfNote: "76 pages",
    },
    moments: [
      { seconds: 2672, item: "4", label: "The proposed consent agenda is read and discussed." },
      { seconds: 9441, item: "8", label: "Public input session opens (two minutes per speaker)." },
      {
        seconds: 15034,
        item: "10.a",
        label: "Data center grandfathering: staff presentation, then Board discussion.",
      },
      {
        seconds: 21003,
        item: "14.g",
        label: "Homelessness and housing instability initiative taken up.",
      },
      { seconds: 21879, item: "14.h", label: "Community Trust Policy initiative taken up." },
    ],
  },
  {
    slug: "bos-2026-09-15-business",
    meetingId: "escribe-79595442",
    title: "Board of Supervisors Business Meeting",
    dateLabel: "Tuesday, Sep 15, 2026",
    whenWhere: "4:00 PM · Board Room, Government Center, Leesburg · video 9h 1m",
    official: {
      votesPosted: true,
      checkedLabel: "Oct 9, 2026, 8 AM ET",
      note: "Votes and deferrals below are taken from the county Action Report (posted Sept 17, 2026).",
      links: [
        { label: "Agenda (eScribe)", href: SEP15_AGENDA_HTML },
        { label: "Action Report (PDF)", href: ACTION_SEP15 },
        {
          label: "County document folder for Board meetings",
          href: LASERFICHE_BOS,
        },
      ],
    },
    decisions: [
      {
        item: "4",
        action:
          "Consent agenda approved (7a–7h, 11a–11j, 11l–11r, 12a–12c, 14a, 14c, 14d, 14g, 14i).",
        tally: "8-0-1 (Supervisor Saines absent)",
        source: { label: "Sept 15, 2026 Action Report", href: ACTION_SEP15 },
      },
      {
        item: "14.e",
        action:
          "Farmwell Road eminent-domain resolution deferred to the Oct 6, 2026 Business Meeting.",
        source: { label: "Sept 15, 2026 Action Report", href: ACTION_SEP15 },
      },
      {
        item: "14.j",
        action:
          "LEGI-2025-0007, Tech Park at Dulles Substation (SPEX-2025-0016 & SPEX-2025-0020) denied on findings for denial in the Action Report.",
        tally: "6-3 (Supervisors Glass, Kershner, and Umstattd opposed)",
        source: { label: "Sept 15, 2026 Action Report", href: ACTION_SEP15 },
      },
      {
        item: "14.k",
        action:
          "LEGI-2025-0020, Tuscarora Crossing Landbay 4 (SPEX-2025-0036) deferred to the Oct 6, 2026 Business Meeting.",
        source: { label: "Sept 15, 2026 Action Report", href: ACTION_SEP15 },
      },
      {
        item: "14.l",
        action:
          "Board directed staff to prepare a resolution pausing consideration of legislative applications for data centers and substations (not to exceed 12 months from Planning Commission submission; effective Sept 15, 2026; pause shall not cause an application to become inactive), and to identify applications that will hit the 12-month deadline during the pause.",
        tally: "7-1-0-1 (Supervisor Umstattd opposed; Supervisor Kershner abstained)",
        source: { label: "Sept 15, 2026 Action Report", href: ACTION_SEP15 },
      },
      {
        item: "14.m",
        action:
          "Resolution Opposing the Valley North 765 kV Transmission Line approved (Attachment 1 to the Action Item).",
        tally: "9-0",
        source: { label: "Sept 15, 2026 Action Report", href: ACTION_SEP15 },
      },
      {
        item: "14.n",
        action: "Letter to the Loudoun County Sheriff endorsed (Attachment 1 to the Action Item).",
        tally:
          "5-3-1 (Supervisors Kershner, Letourneau, and Umstattd opposed; Supervisor Saines absent)",
        source: { label: "Sept 15, 2026 Action Report", href: ACTION_SEP15 },
      },
    ],
    context: [
      {
        text: "Items 14.e (Farmwell Road eminent domain) and 14.k (Tuscarora Crossing Landbay 4) were deferred from this meeting to Oct 6, 2026.",
        source: { label: "Sept 15, 2026 Action Report", href: ACTION_SEP15 },
      },
    ],
    agenda: [
      {
        heading: "Information / study",
        items: [
          {
            num: "9",
            title: "Redevelopment and Housing Authority Feasibility Study",
            href: doc(1589),
          },
        ],
      },
      {
        heading: "Action items highlighted in the Action Report",
        items: [
          {
            num: "14.e",
            title: "Farmwell Road eminent domain (deferred to Oct 6)",
            href: doc(1580),
          },
          {
            num: "14.f",
            title: "Cascades Library and Senior Center Complex — reconfigure for attainable housing",
            href: doc(1564),
          },
          {
            num: "14.j",
            title: "Tech Park at Dulles Substation (LEGI-2025-0007)",
            href: doc(1582),
          },
          {
            num: "14.k",
            title: "Tuscarora Crossing Landbay 4 (LEGI-2025-0020) (deferred to Oct 6)",
            href: doc(1620),
          },
          {
            num: "14.l",
            title: "Response to Board motion on data center / substation applications",
            href: doc(1672),
          },
          {
            num: "14.m",
            title: "BMI: Valley North Transmission Line Proposal",
            href: doc(1612),
          },
          {
            num: "14.n",
            title: "BMI: Letter to the Loudoun County Sheriff",
          },
        ],
      },
      {
        heading: "Proposed on consent (as listed on the agenda)",
        dek: "Consent list from the eScribe agenda; Action Report confirms the set that passed.",
        items: [
          { num: "7.a–7.h", title: "Ceremonial proclamations and resolutions" },
          { num: "11.a–11.r", title: "Finance / contract awards and renewals (as listed)" },
          { num: "12.a–12.c", title: "Committee annual reports and Route 50 study" },
          { num: "14.a, 14.c, 14.d, 14.g, 14.i", title: "Appointments, AIR, and consent action items" },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl:
        "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-09-15-business.pdf",
      txtUrl:
        "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-09-15-business.txt",
      pdfNote: "95 pages",
    },
    moments: [
      { seconds: 787, item: "1", label: "Meeting called to order." },
      {
        seconds: 1835,
        item: "9",
        label: "Redevelopment and Housing Authority Feasibility Study presentation begins.",
      },
      {
        seconds: 14942,
        item: "14.l",
        label: "Data center / substation applications: attorney-client privilege waiver and Board motions begin.",
      },
      {
        seconds: 24432,
        item: "14.m",
        label: "Valley North transmission-line resolution taken up.",
      },
      {
        seconds: 26644,
        item: "14.j",
        label: "Tech Park at Dulles Substation special exception taken up.",
      },
    ],
  },
  {
    slug: "bos-2026-09-09-public-hearing",
    meetingId: "escribe-be4b3b17",
    title: "Board of Supervisors Public Hearing",
    dateLabel: "Wednesday, Sep 9, 2026",
    whenWhere: "6:00 PM · Board Room, Government Center, Leesburg · video 1h 35m",
    official: {
      votesPosted: true,
      checkedLabel: "Oct 9, 2026, 8:44 PM ET",
      note: "Votes below are taken from the county Action Report (posted Sept 11, 2026).",
      links: [
        { label: "Agenda (eScribe)", href: SEP9_AGENDA_HTML },
        { label: "Action Report (PDF)", href: ACTION_SEP9 },
        {
          label: "County document folder for Board meetings",
          href: LASERFICHE_BOS,
        },
      ],
    },
    decisions: [
      {
        item: "3.a",
        action:
          "Revised Housing Choice Voucher Program Administrative Plan (effective Jan 1, 2027) and Streamlined Annual PHA Plan adopted; execution of 50077-SL and 50077-ST-HCV-HP certifications approved (Attachments 1–4).",
        tally: "8-0-1 (Supervisor Briskman absent)",
        source: { label: "Sept 9, 2026 Action Report", href: ACTION_SEP9 },
      },
      {
        item: "3.b",
        action:
          "Conveyance of county-owned property at 43745 Marquis Square, Ashburn, to CLS Parking LC approved; County Administrator authorized to execute required documents (Attachments 1–6).",
        tally: "8-0-1 (Supervisor Briskman absent)",
        source: { label: "Sept 9, 2026 Action Report", href: ACTION_SEP9 },
      },
      {
        item: "3.c",
        action:
          "Amendments to Chapter 838 (Swimming Pool and Water Recreation Facilities) approved as shown in Attachment 1.",
        tally: "8-0-1 (Supervisor Briskman absent)",
        source: { label: "Sept 9, 2026 Action Report", href: ACTION_SEP9 },
      },
      {
        item: "3.d",
        action:
          "Amendment of Chapter 1066 and repeal of Chapter 1067 approved (Attachment 1).",
        tally: "8-0-1 (Supervisor Briskman absent)",
        source: { label: "Sept 9, 2026 Action Report", href: ACTION_SEP9 },
      },
      {
        item: "3.e",
        action:
          "New Featherbed Agricultural and Forestal District renewed and readopted (parcels 1–9 in Attachment 1; four-year review period; 40-acre / zoning minimum; no cluster subdivision), based on ADAC and Planning Commission findings.",
        tally: "8-0-1 (Supervisor Briskman absent)",
        source: { label: "Sept 9, 2026 Action Report", href: ACTION_SEP9 },
      },
      {
        item: "3.f",
        action:
          "Motion under ALEGI-2026-0002 (Hillbrook Agricultural and Forestal District) recorded in the Action Report as renewing and readopting the New Featherbed Agricultural and Forestal District Ordinance on the same terms as item 3.e (see context note).",
        tally: "8-0-1 (Supervisor Briskman absent)",
        source: { label: "Sept 9, 2026 Action Report", href: ACTION_SEP9 },
      },
      {
        item: "3.g",
        action:
          "LEGI-2023-0115, Joint LCPS/County Central Loudoun Center and Storage (SPEX-2024-0006 & SPEX-2024-0007) approved subject to Conditions of Approval dated Aug 17, 2026, and Findings for Approval (Attachments 1–2).",
        tally: "8-0-1 (Supervisor Briskman absent)",
        source: { label: "Sept 9, 2026 Action Report", href: ACTION_SEP9 },
      },
      {
        item: "3.h",
        action:
          "LEGI-2025-0026, Loudoun Panel Wiring Shop (SPEX-2025-0049 & SPEX-2025-0138) forwarded to the October 20, 2026 Board of Supervisors Business Meeting for action.",
        tally: "8-0-1 (Supervisor Briskman absent)",
        source: { label: "Sept 9, 2026 Action Report", href: ACTION_SEP9 },
      },
      {
        item: "3.i",
        action:
          "LEGI-2025-0048, Waterford Elementary School Renovation and Addition (SPEX-2025-0121) approved subject to Conditions of Approval dated Sept 2, 2026, and Findings for Approval (Attachments 1–2).",
        tally: "8-0-1 (Supervisor Briskman absent)",
        source: { label: "Sept 9, 2026 Action Report", href: ACTION_SEP9 },
      },
      {
        item: "3.j",
        action:
          "ZOAM-2026-0003, Chapter 10 Procedures – Placards, approved (Attachment 1).",
        tally: "8-0-1 (Supervisor Briskman absent)",
        source: { label: "Sept 9, 2026 Action Report", href: ACTION_SEP9 },
      },
      {
        item: "3.k",
        action:
          "Amendments to Chapter 480.11 (Enforcement) approved to extend parking-restriction enforcement to Metro Transit Police on WMATA-owned property, effective immediately (Attachment 1).",
        tally: "8-0-1 (Supervisor Briskman absent)",
        source: { label: "Sept 9, 2026 Action Report", href: ACTION_SEP9 },
      },
      {
        item: "3.l",
        action:
          "LEGI-2024-0008, Dulles South Community Park (SPEX-2024-0017 & SPEX-2026-0034) forwarded to the October 20, 2026 Board of Supervisors Business Meeting for action.",
        tally: "8-0-1 (Supervisor Briskman absent)",
        source: { label: "Sept 9, 2026 Action Report", href: ACTION_SEP9 },
      },
      {
        item: "3.m",
        action:
          "LEGI-2025-0054, Village at Clear Springs Landbay 2C (ZCPA-2025-0008) approved subject to the Proffer Statement dated Sept 3, 2026, and Findings for Approval (Attachments 1–2).",
        tally: "7-0-2 (Supervisors Briskman and Saines absent)",
        source: { label: "Sept 9, 2026 Action Report", href: ACTION_SEP9 },
      },
    ],
    context: [
      {
        text: "Chair Randall announced the Consolidated Hearing Agenda as items 3a–3k and 3m. Item 3.l (Dulles South Community Park) was taken separately and forwarded to Oct 20, 2026.",
        source: { label: "Sept 9, 2026 Action Report", href: ACTION_SEP9 },
      },
      {
        text: "Under item 3.f (ALEGI-2026-0002, Hillbrook Agricultural and Forestal District), the Action Report’s motion text names the New Featherbed Agricultural and Forestal District Ordinance and New Featherbed parcels/findings—the same wording as item 3.e—while the item heading is Hillbrook. Recorded here as written in the Action Report.",
        source: { label: "Sept 9, 2026 Action Report", href: ACTION_SEP9 },
      },
    ],
    agenda: [
      {
        heading: "Hearing items (as recorded in the Action Report)",
        dek: "Consolidated Hearing Agenda covered 3a–3k and 3m; 3.l was taken separately.",
        items: [
          {
            num: "3.a",
            title:
              "Adoption of the Revised Housing Choice Voucher Program Administrative Plan (effective Jan 1, 2027) and Streamlined Annual PHA Plan",
            href: doc(769),
          },
          {
            num: "3.b",
            title: "Proposed conveyance of county-owned property at 43745 Marquis Square, Ashburn",
            href: doc(777),
          },
          {
            num: "3.c",
            title: "Rewrite of Chapter 838 – Swimming Pool and Water Recreation Facilities",
          },
          {
            num: "3.d",
            title: "Amendment of Chapter 1066 and repeal of Chapter 1067",
          },
          {
            num: "3.e",
            title: "ALEGI-2026-0001, New Featherbed Agricultural and Forestal District",
          },
          {
            num: "3.f",
            title: "ALEGI-2026-0002, Hillbrook Agricultural and Forestal District",
          },
          {
            num: "3.g",
            title: "LEGI-2023-0115, Joint LCPS/COL Central Loudoun Service Center and Storage",
          },
          {
            num: "3.h",
            title: "LEGI-2025-0026, Loudoun Panel Wiring Shop (forwarded to Oct 20)",
          },
          {
            num: "3.i",
            title: "LEGI-2025-0048, Waterford Elementary School Renovation and Addition",
          },
          {
            num: "3.j",
            title: "ZOAM-2026-0003, Chapter 10 Procedures – Placards",
          },
          {
            num: "3.k",
            title: "Chapter 480.11 – Metro Transit Police parking enforcement on WMATA property",
          },
          {
            num: "3.l",
            title: "LEGI-2024-0008, Dulles South Community Park (forwarded to Oct 20)",
          },
          {
            num: "3.m",
            title: "LEGI-2025-0054, Village at Clear Springs Landbay 2C",
          },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl:
        "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-09-09-public-hearing.pdf",
      txtUrl:
        "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-09-09-public-hearing.txt",
      pdfNote: "22 pages",
    },
    moments: [
      { seconds: 1154, item: "1", label: "Public hearing called to order." },
      {
        seconds: 1298,
        item: "2",
        label: "Consolidated agenda items are announced.",
      },
      {
        seconds: 1619,
        item: "3.a",
        label: "Housing Choice Voucher Program Administrative Plan / PHA Plan taken up.",
      },
    ],
  },
  {
    slug: "bos-2026-09-01-business",
    meetingId: "escribe-929244b6",
    title: "Board of Supervisors Business Meeting",
    dateLabel: "Tuesday, Sep 1, 2026",
    whenWhere: "4:00 PM · Board Room, Government Center, Leesburg · video 7h 51m",
    official: {
      votesPosted: true,
      checkedLabel: "Oct 9, 2026, 8:44 PM ET",
      note: "Votes below are taken from the county Action Report (posted Sept 3, 2026).",
      links: [
        { label: "Agenda (eScribe)", href: SEP1_AGENDA_HTML },
        { label: "Action Report (PDF)", href: ACTION_SEP1 },
        {
          label: "County document folder for Board meetings",
          href: LASERFICHE_BOS,
        },
      ],
    },
    decisions: [
      {
        item: "4",
        action: "Consent agenda approved (7a–7f, 14a, and 14c).",
        tally: "8-0-1 (Supervisor Saines absent)",
        source: { label: "Sept 1, 2026 Action Report", href: ACTION_SEP1 },
      },
      {
        item: "10.a",
        action:
          "Motion to direct staff to prepare and return with proposed ordinances implementing local authority from House Bills 4 and 854 (2026 General Assembly) died due to lack of second.",
        source: { label: "Sept 1, 2026 Action Report", href: ACTION_SEP1 },
      },
      {
        item: "11.a",
        action:
          "Board directed staff to include conversations and considerations regarding locating one remaining Regional Park called for in the FY 2029–FY 2040 Capital Needs Assessment south of Route 50 as part of a future budget development process (FGOEDC recommendation).",
        tally: "8-0-1 (Supervisor Saines absent)",
        source: { label: "Sept 1, 2026 Action Report", href: ACTION_SEP1 },
      },
      {
        item: "12.a",
        action:
          "Environmental Commission 2026 Annual Report endorsed (Attachment 1) (TLUC recommendation).",
        tally: "9-0",
        source: { label: "Sept 1, 2026 Action Report", href: ACTION_SEP1 },
      },
      {
        item: "14.d",
        action:
          "2025 Standard CIF, Urban MFA CIF, and By-Size Differential Option adopted as recommended by staff, along with Age-Restricted/CCRC CIF and Roads CIF as recommended by the Fiscal Impact Committee (Attachments 2, 5, and 7), effective on adoption and applying to legislative applications not yet to a Planning Commission Public Hearing.",
        tally: "8-0-1 (Supervisor Saines absent)",
        source: { label: "Sept 1, 2026 Action Report", href: ACTION_SEP1 },
      },
      {
        item: "14.e (Motion 1)",
        action:
          "LEGI-2025-0012, Golden Substation: CMPT-2025-0005 ratified subject to the Commission Permit Plat dated July 2, 2026, and Findings for Approval (Attachments 1 and 3).",
        tally: "8-1 (Supervisor Briskman opposed)",
        source: { label: "Sept 1, 2026 Action Report", href: ACTION_SEP1 },
      },
      {
        item: "14.e (Motion 2)",
        action:
          "LEGI-2025-0012, Golden Substation: SPEX-2025-0032, SPEX-2025-0033, & SPEX-2025-0137 forwarded to the December 1, 2026 Board of Supervisors Business Meeting for action.",
        tally:
          "5-4 (Supervisors Kershner, Letourneau, Turner, and Umstattd opposed)",
        source: { label: "Sept 1, 2026 Action Report", href: ACTION_SEP1 },
      },
      {
        item: "14.f",
        action:
          "LEGI-2025-0052, R&D Hamilton Academy: SPEX-2026-0005, SPEX-2026-0006, & SPEX-2026-0007 approved subject to Conditions of Approval dated July 15, 2026, and Findings for Approval (Attachments 1 and 2).",
        tally: "6-3 (Supervisors Briskman, Saines, and TeKrony opposed)",
        source: { label: "Sept 1, 2026 Action Report", href: ACTION_SEP1 },
      },
      {
        item: "14.g",
        action:
          "Proposed 2028–2031 Board term annual compensation structure (Table 4) advertised for the October 14, 2026 Board of Supervisors Public Hearing.",
        tally: "6-3 (Supervisors Kershner, Letourneau, and Umstattd opposed)",
        source: { label: "Sept 1, 2026 Action Report", href: ACTION_SEP1 },
      },
      {
        item: "14.h",
        action:
          "Substitute motion: County Attorney directed to prepare a memorandum for the October 6, 2026 Business Meeting with a legal opinion on amending the March 18, 2025 data-center grandfathering resolution to add immediate loss of grandfathered status for administrative applications upon adoption; staff directed to bring back a public inventory of every remaining administrative application claimed under the 2025 resolution (location, status, square footage, number of buildings, and whether already grandfathered or still in process).",
        tally: "9-0",
        source: { label: "Sept 1, 2026 Action Report", href: ACTION_SEP1 },
      },
      {
        item: "15.b (from closed session)",
        action:
          "Staff directed to prepare a resolution to initiate condemnation and “quick take” proceedings for acquisition of property in the Dulles Election District for construction of Dulles West Boulevard (Northstar Boulevard to Arcola Boulevard), and to advertise the resolution for the October 14, 2026 Public Hearing.",
        tally: "9-0",
        source: { label: "Sept 1, 2026 Action Report", href: ACTION_SEP1 },
      },
    ],
    context: [
      {
        text: "Item 14.h’s original motion (direct staff to prepare an amending resolution for Oct 6) was replaced by Chair Randall’s substitute motion (legal opinion memorandum plus application inventory), which passed 9-0 as amended.",
        source: { label: "Sept 1, 2026 Action Report", href: ACTION_SEP1 },
      },
      {
        text: "The Action Report’s closed-session section lists two identical Dulles Election District property-acquisition motions under Part 1 before the certification and the Dulles West Boulevard condemnation follow-up (15.b).",
        source: { label: "Sept 1, 2026 Action Report", href: ACTION_SEP1 },
      },
    ],
    agenda: [
      {
        heading: "Ceremonial resolutions (on consent: 7a–7f)",
        items: [
          {
            num: "7.a",
            title: "Resolution recognizing Dr. Elahe Hessamfar (Community Services Board)",
            href: doc(748),
          },
          {
            num: "7.b",
            title: "Proclamation: Hunger Action Month (September 2026)",
            href: doc(747),
          },
          {
            num: "7.c",
            title: "Proclamation: Prostate Cancer Awareness Month (September 2026)",
            href: doc(728),
          },
          {
            num: "7.d",
            title: "Proclamation: Sickle Cell Awareness Month (September 2026)",
            href: doc(702),
          },
          {
            num: "7.e",
            title: "Proclamation: Suicide Prevention Month (September 2026)",
          },
          {
            num: "7.f",
            title: "Proclamation: Find the Good Day (September 17, 2026)",
          },
        ],
      },
      {
        heading: "Action items highlighted in the Action Report",
        items: [
          { num: "14.a", title: "Appointments: confirmations", href: doc(696) },
          { num: "14.c", title: "Administrative Items Report", href: doc(698) },
          {
            num: "14.d",
            title: "2025 Capital Intensity Factors",
            href: doc(717),
          },
          {
            num: "14.e",
            title: "LEGI-2025-0012, Golden Substation",
          },
          {
            num: "14.f",
            title: "LEGI-2025-0052, R&D Hamilton Academy",
          },
          {
            num: "14.g",
            title: "BMI: 2028–2031 Board term compensation structure",
          },
          {
            num: "14.h",
            title: "BMI: Amendment to the 2025 Data Center Grandfathering Resolution",
            href: doc(744),
          },
        ],
      },
    ],
    transcriptDownloads: {
      pdfUrl:
        "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-09-01-business.pdf",
      txtUrl:
        "/files/find-the-moment/loudoun-bos/transcripts/coraggio-transcript-loudoun-bos-2026-09-01-business.txt",
      pdfNote: "91 pages",
    },
    moments: [
      { seconds: 950, item: "1", label: "Meeting called to order." },
      { seconds: 1188, item: "4", label: "Consent agenda is moved." },
      {
        seconds: 3812,
        item: "14.d",
        label: "2025 Capital Intensity Factors taken up.",
      },
      {
        seconds: 3961,
        item: "14.h",
        label: "Data center grandfathering resolution amendment discussed.",
      },
    ],
  },

];

/** Always sorted newest meeting first (see recap-sort.ts). */
const RAW_IDS = new Set(LOUDOUN_RECAPS_RAW.map((r) => r.meetingId));
export const LOUDOUN_RECAPS: LoudounRecap[] = sortRecapsNewestFirst([
  ...LOUDOUN_RECAPS_RAW,
  // Backfill entries yield to any hand-written recap for the same meeting.
  ...LOUDOUN_RECAPS_BACKFILL.filter((r) => !RAW_IDS.has(r.meetingId)),
]);

export const LOUDOUN_RECAP_BY_SLUG: Record<string, LoudounRecap> = Object.fromEntries(
  LOUDOUN_RECAPS.map((r) => [r.slug, r]),
);

export const LOUDOUN_RECAP_BY_MEETING: Record<string, LoudounRecap> = Object.fromEntries(
  LOUDOUN_RECAPS.map((r) => [r.meetingId, r]),
);
