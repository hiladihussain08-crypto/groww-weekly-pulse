import mock from "../mock.json";

function Stars({ value }: { value: number }) {
  return (
    <span className="stars" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= value ? "star star-on" : "star star-off"}>
          ★
        </span>
      ))}
    </span>
  );
}

export default function Quotes() {
  const quotes = mock.quotes;

  return (
    <section className="section" id="quotes">
      <header className="section-head">
        <span className="section-index mono">02</span>
        <h2 className="section-title">What they&apos;re saying</h2>
      </header>
      <div className="quotes">
        {quotes.map((quote) => (
          <div className="quote" key={quote.id}>
            <aside className="quote-note">
              <span className="quote-theme mono">Theme — {quote.theme}</span>
              <Stars value={quote.stars} />
              <span className="quote-author">— {quote.author}</span>
            </aside>
            <blockquote className="quote-text">{quote.text}</blockquote>
          </div>
        ))}
      </div>
    </section>
  );
}
