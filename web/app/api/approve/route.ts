import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const approveUrl = process.env.N8N_APPROVE_URL;
  const apiKey = process.env.N8N_API_KEY;
  if (!approveUrl || !apiKey) {
    return NextResponse.json(
      {
        error:
          "The approval service is not configured. Set N8N_APPROVE_URL and N8N_API_KEY.",
      },
      { status: 500 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Send the approval payload as JSON." },
      { status: 400 },
    );
  }

  const payload = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const { top_themes, pulse, fee_issue, explainer } = payload;

  if (typeof pulse !== "string" || typeof explainer !== "string") {
    return NextResponse.json(
      { error: "The approval payload is missing the pulse or explainer." },
      { status: 400 },
    );
  }

  const approval = {
    top_themes: typeof top_themes === "string" ? top_themes : "",
    pulse,
    fee_issue: typeof fee_issue === "string" ? fee_issue : "",
    explainer,
  };

  let upstream: Response;
  try {
    upstream = await fetch(approveUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify(approval),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { error: "Could not reach the approval service." },
      { status: 502 },
    );
  }

  if (!upstream.ok) {
    const detail = (await upstream.text().catch(() => "")).slice(0, 500);
    return NextResponse.json(
      { error: "The approval service rejected the request.", detail },
      { status: 502 },
    );
  }

  const data = await upstream.json().catch(() => ({}));
  return NextResponse.json({ ok: true, result: data });
}
