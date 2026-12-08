# Where did it go?

A weekly review pulse for Groww — the moment after a user sells an asset and the money
doesn't quite land where they planned it to.

## The idea

Users sell. Money goes missing. Here's what they're saying.

After a delivery sell, Groww charges a stack of fees (Groww, Depository, GST) that only a
small fraction of sellers ever see coming. This app turns raw reviews into a weekly pulse:

1. **Themes** — ranked horizontal bars of what sellers are actually talking about, with
   1–2 star mention counts.
2. **Quotes** — the sharpest margin notes, with star ratings.
3. **The fee & the pulse** — side by side: this week's pulse plus the delivery sell fee
   breakdown, with a word count.
4. **Approval** — log the finding and draft the follow-up. Nothing is sent.

## Design

Off-white paper background, black ink, one deep orange accent. Space Grotesk headings,
Inter body, IBM Plex Mono numbers. Thin rules, generous space, square corners. No dark
gradients, glass cards, floating widgets or rating rings.

## Data

All statistics come from a single file: [`mock.json`](./mock.json). The screen is labelled
**Sample data**.

## States

Loading, error, approved and rejected states are all part of the flow.

## Develop

```bash
npm run dev
```

## Build

```bash
npm run build
```
