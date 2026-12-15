import Receipt from "./Receipt";
import { RECEIPT } from "../lib/receipt";

export default function PulseFees({
  reviews,
  pulse,
  wordCount,
  explainer,
}: {
  reviews: number | null;
  pulse: string;
  wordCount: number;
  explainer: string;
}) {
  return (
    <section className="section" id="pulse">
      <header className="section-head">
        <span className="section-index mono">03</span>
        <h2 className="section-title">The fee &amp; the pulse</h2>
      </header>
      <div className="duo">
        <div className="card pulse-card">
          <p className="card-kicker mono">Pulse — This week</p>
          <p className="pulse-value mono">{reviews ?? "—"}</p>
          <div className="pulse-summary pulse-prose">{pulse}</div>
          <p className="pulse-words">
            <span className="mono">{wordCount}</span> words
          </p>
        </div>
        <div className="card fee-card">
          <p className="card-kicker mono">Fee explainer</p>
          <Receipt data={RECEIPT} />
          {explainer ? <div className="fee-explainer">{explainer}</div> : null}
        </div>
      </div>
    </section>
  );
}
