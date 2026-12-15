export interface ThemeRow {
  rank: number;
  label: string;
  mentions: number;
  negative: number;
}

export interface QuoteRow {
  theme: string;
  text: string;
}

export interface AnalyseResult {
  text: string;
  stats: Record<string, unknown>;
  pulse: string;
  explainer: string;
  themes: ThemeRow[];
  quotes: QuoteRow[];
  reviews: number | null;
  top_themes: string;
  fee_issue: string;
}

export interface ApprovePayload {
  top_themes: string;
  pulse: string;
  fee_issue: string;
  explainer: string;
}
