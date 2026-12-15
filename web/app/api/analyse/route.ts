import { NextResponse } from "next/server";
import type { AnalyseResult, QuoteRow, ThemeRow } from "../../../lib/types";

export const runtime = "nodejs";
export const maxDuration = 300;

const FEE_ISSUE = "Unclear deductions when selling (explained: DP charges)";

type Stats = Record<string, unknown>;

function asRecord(value: unknown): Stats {
  return value && typeof value === "object" ? (value as Stats) : {};
}

function toNumber(value: unknown): number {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : 0;
}

function splitSections(text: string): { pulse: string; explainer: string } {
  const match = /SECTION\s*2\b/i.exec(text);
  if (!match) return { pulse: text.trim(), explainer: "" };

  const pulse = text
    .slice(0, match.index)
    .replace(/^\s*SECTION\s*1\b[^\n]*\n?/i, "")
    .trim();

  // The rest of the "SECTION 2" line is the heading; drop it and keep the body.
  const remainder = text.slice(match.index + match[0].length);
  const explainer = remainder.replace(/^[^\n]*\n?/, "").trim();

  return { pulse, explainer };
}

function readThemes(stats: Stats): ThemeRow[] {
  const source = Array.isArray(stats.top_3)
    ? stats.top_3
    : Array.isArray(stats.all_themes)
      ? stats.all_themes
      : [];

  return source.slice(0, 3).map((item, index) => {
    const theme = asRecord(item);
    return {
      rank: index + 1,
      label: typeof theme.theme === "string" ? theme.theme : "Other",
      mentions: toNumber(theme.total),
      negative: toNumber(theme.negative),
    };
  });
}

function readQuotes(stats: Stats, pulse: string): QuoteRow[] {
  const source = Array.isArray(stats.top_3) ? stats.top_3 : [];
  const themes = source.map((item) => {
    const theme = asRecord(item);
    return {
      theme: typeof theme.theme === "string" ? theme.theme : "",
      quote: typeof theme.quote === "string" ? theme.quote.trim() : "",
    };
  });

  const fromStats = themes
    .filter((item) => item.quote.length > 0)
    .map((item) => ({ theme: item.theme, text: item.quote }));
  if (fromStats.length > 0) return fromStats;

  // Fall back to the exact quotes the model copied into the pulse.
  const matches = pulse.match(/["“]([^"”]{25,300})["”]/g) ?? [];
  return matches.slice(0, 3).map((match, index) => ({
    theme: themes[index]?.theme ?? "",
    text: match.replace(/^["“]|["”]$/g, "").trim(),
  }));
}

export async function POST(request: Request) {
  const analyseUrl = process.env.N8N_ANALYSE_URL;
  const apiKey = process.env.N8N_API_KEY;
  if (!analyseUrl || !apiKey) {
    return NextResponse.json(
      {
        error:
          "The analysis service is not configured. Set N8N_ANALYSE_URL and N8N_API_KEY.",
      },
      { status: 500 },
    );
  }

  let incoming: FormData;
  try {
    incoming = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Send the reviews CSV as a multipart form upload." },
      { status: 400 },
    );
  }

  const file = incoming.get("file") ?? incoming.get("Reviews_CSV");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Upload a reviews CSV." }, { status: 400 });
  }
  if (!/\.csv$/i.test(file.name)) {
    return NextResponse.json({ error: "Only .csv files are supported." }, { status: 400 });
  }

  const body = new FormData();
  body.append("Reviews_CSV", file, file.name);

  let upstream: Response;
  try {
    upstream = await fetch(analyseUrl, {
      method: "POST",
      headers: { "x-api-key": apiKey },
      body,
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { error: "Could not reach the analysis service." },
      { status: 502 },
    );
  }

  if (!upstream.ok) {
    const bodyText = (await upstream.text().catch(() => "")).slice(0, 200);
    console.error("[analyse] n8n non-OK response", { status: upstream.status, body: bodyText });
    return NextResponse.json(
      {
        error: "The analysis service rejected this upload.",
        status: upstream.status,
        detail: bodyText,
      },
      { status: 502 },
    );
  }

  const data = await upstream.json().catch(() => null);
  const payload = Array.isArray(data) ? asRecord(data[0]) : asRecord(data);
  const text =
    typeof payload.text === "string"
      ? payload.text
      : typeof payload.output === "string"
        ? payload.output
        : "";

  let rawStats: unknown = payload.stats;
  if (typeof rawStats === "string") {
    try {
      rawStats = JSON.parse(rawStats);
    } catch {
      rawStats = {};
    }
  }

  const stats = asRecord(rawStats);
  const { pulse, explainer } = splitSections(text);
  const themes = readThemes(stats);
  const quotes = readQuotes(stats, pulse);
  const reviews = toNumber(stats.reviews_tagged);

  const result: AnalyseResult = {
    text,
    stats,
    pulse,
    explainer,
    themes,
    quotes,
    reviews: reviews > 0 ? reviews : null,
    top_themes: themes.map((theme) => theme.label).join(", "),
    fee_issue: FEE_ISSUE,
  };

  return NextResponse.json(result);
}
