import mock from "../mock.json";
import Receipt from "./Receipt";

export default function PulseFees() {
  const pulse = mock.pulse;

  return (
    <section className="section" id="pulse">
      <header className="section-head">
        <span className="section-index mono">03</span>
        <h2 className="section-title">The fee &amp; the pulse</h2>
      </header>
      <div className="duo">
        <div className="card pulse-card">
          <p className="card-kicker mono">
            {pulse.kicker} · {pulse.label}
          </p>
          <p className="pulse-value mono">{pulse.reviews}</p>
          <p className="pulse-summary">{pulse.summary}</p>
          <p className="pulse-words">
            <span className="mono">{pulse.wordCount}</span> words
          </p>
        </div>
        <div className="card fee-card">
          <p className="card-kicker mono">{mock.fees.kicker}</p>
          <Receipt data={mock.receipt} />
        </div>
      </div>
    </section>
  );
}
