import type { BillHelpsPaysRecord, HelpsPaysLine } from "@/lib/va2027-bill-helps-pays";

function SourceCitation({ line }: { line: HelpsPaysLine }) {
  const label = line.date && !line.sourceLabel.includes(line.date)
    ? `${line.sourceLabel}, ${line.date}`
    : line.sourceLabel;

  if (!label) return null;

  if (line.sourceUrl) {
    return (
      <span className="mt-0.5 block break-words text-xs not-italic text-night-muted">
        Source:{" "}
        <a
          href={line.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="text-[#9fb0cc] underline hover:text-white"
        >
          {label}
        </a>
      </span>
    );
  }

  return (
    <span className="mt-0.5 block break-words text-xs not-italic text-night-muted">
      {label}
    </span>
  );
}

/**
 * Official-record-only "Who it helps / Who pays" box rendered under the summary
 * on both the Summary of Bill pop-up and the bill card.
 */
export function BillHelpsPaysBox({ record }: { record: BillHelpsPaysRecord }) {
  return (
    <div
      data-helps-pays-box="true"
      className="mt-4 rounded-lg border border-gold/40 bg-navy-800 p-3 sm:p-4"
    >
      <p className="font-serif text-[11px] tracking-[0.14em] text-gold uppercase">
        From the official record only
      </p>
      <dl className="mt-2 space-y-3 text-sm">
        <div>
          <dt className="font-bold text-white">Who it helps</dt>
          <dd
            className={
              record.helps.notStated
                ? "mt-0.5 break-words italic text-on-dark-muted"
                : "mt-0.5 break-words text-[#F6F3EA]"
            }
          >
            {record.helps.text}
            <SourceCitation line={record.helps} />
          </dd>
        </div>
        <div>
          <dt className="font-bold text-white">Who pays</dt>
          <dd
            className={
              record.pays.notStated
                ? "mt-0.5 break-words italic text-on-dark-muted"
                : "mt-0.5 break-words text-[#F6F3EA]"
            }
          >
            {record.pays.text}
            <SourceCitation line={record.pays} />
          </dd>
        </div>
      </dl>
    </div>
  );
}
