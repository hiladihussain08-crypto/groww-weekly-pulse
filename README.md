# Groww Weekly Pulse

A weekly review pulse for Groww — the moment after a user sells an asset and the money
does not quite land where they planned it to.

Users sell. Money goes missing. Here's what they're saying.

## What the project does

- **`web/`** — the Next.js web app (*Where did it go?*). After uploading a reviews CSV it
  shows a single scrolling weekly review: ranked themes with totals and 1–2 star counts,
  user quotes as margin notes, a pulse + fee explainer side by side with a word count, and
  an approval step ("Approve adds a row to the log and creates a Gmail draft. Nothing is
  sent.").
- **`workflows/`** — the n8n workflows:
  - `mcp-server.json` — Groww MCP server trigger that appends a row to the weekly pulse log.
  - `main-workflow.json` — form trigger (reviews CSV upload) → file extraction → LLM theme
    and fee analysis → Google Sheets append + Gmail draft, with an Approve/Reject decision.

## How to run the web app

```bash
cd web
npm install
npm run dev
```

## How to import the workflows

Import `workflows/mcp-server.json` and `workflows/main-workflow.json` into an n8n instance
(or via the n8n API). The main workflow expects an MCP server and an OpenAI model
(`gpt-5-mini`) and Google Sheets / Gmail credentials.

## Where the approval step happens

In the n8n workflow, the decision form (Approve / Reject) feeds an `If` node; the Approve
branch appends the weekly pulse row to the Google Sheet and creates the Gmail draft.
Nothing is ever sent automatically — the draft is only created after a human approves.

## The fee issue

The fee issue was unclear deductions when selling — explained with DP charges: delivery
sells are charged DP (depository) fees (₹3.5, ₹3.25 for women), a Groww charge (₹16.5, or ₹0
under ₹100), plus 18% GST, per sell order.

## Notes

- The web UI uses sample data (`mock.json`, labelled **Sample data**).
- The working workflow runs in n8n.
- Users must add their own MCP URL, token, Google Sheet and Gmail credentials.
