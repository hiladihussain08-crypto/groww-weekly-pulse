import type { QuoteRow } from "../lib/types";

export default function Quotes({ quotes }: { quotes: QuoteRow[] }) {
  return (
    <section className="section" id="quotes">
      <header className="section-head">
        <span className="section-index mono">02</span>
        <h2 className="section-title">What they&apos;re saying</h2>
      </header>
      {quotes.length === 0 ? (
        <p className="pulse-summary">The analysis didn&apos;t return any quotes this week.</p>
      ) : (
        <div className="quotes">
          {quotes.map((quote, index) => (
            <div className="quote" key={`${index}-${quote.theme}`}>
              <aside className="quote-note">
                <span className="quote-theme mono">
                  Theme — {quote.theme || "Unclear deduction"}
                </span>
                <span className="quote-rating mono">1–2★ review</span>
              </aside>
              <blockquote className="quote-text">{quote.text}</blockquote>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
