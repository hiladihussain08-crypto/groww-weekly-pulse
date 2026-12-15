import type { ThemeRow } from "../lib/types";

export default function Themes({ themes }: { themes: ThemeRow[] }) {
  const max = Math.max(1, ...themes.map((theme) => theme.mentions));

  return (
    <section className="section" id="themes">
      <header className="section-head">
        <span className="section-index mono">01</span>
        <h2 className="section-title">What went missing</h2>
      </header>
      {themes.length === 0 ? (
        <p className="pulse-summary">No ranked themes came back for this upload.</p>
      ) : (
        <div className="theme-list">
          {themes.map((theme) => {
            const top = theme.rank <= 3;
            const width = Math.max(4, Math.round((theme.mentions / max) * 100));
            return (
              <div className={`theme-row${top ? " top" : ""}`} key={theme.rank}>
                <span className="theme-rank mono">{String(theme.rank).padStart(2, "0")}</span>
                <div className="theme-main">
                  <h3 className="theme-name">{theme.label}</h3>
                  <div className="theme-track">
                    <span className="theme-fill" style={{ width: `${width}%` }} />
                  </div>
                </div>
                <div className="theme-figures">
                  <span className="theme-mentions mono">{theme.mentions}</span>
                  <span className="theme-sub mono">1–2★ {theme.negative}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
