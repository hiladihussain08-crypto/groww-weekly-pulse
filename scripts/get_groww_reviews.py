# Setup: pip install google-play-scraper
# Run:   python get_groww_reviews.py
import csv
import re
from datetime import datetime, timedelta

from google_play_scraper import Sort, reviews

APP_ID = "com.nextbillion.groww"
WEEKS = 12
MAX_BATCHES = 200  # 200 reviews per batch

cutoff = datetime.now() - timedelta(weeks=WEEKS)
rows, token, reached_cutoff = [], None, False

for _ in range(MAX_BATCHES):
    batch, token = reviews(
        APP_ID, lang="en", country="in", sort=Sort.NEWEST,
        count=200, continuation_token=token,
    )
    if not batch:
        break
    for r in batch:
        if r["at"] < cutoff:
            reached_cutoff = True
            break
        text = (r["content"] or "").strip()
        if len(text.split()) < 5:  # skip "good app" style reviews
            continue
        text = re.sub(r"\S+@\S+", "[email]", text)
        text = re.sub(r"\+?\d[\d\s-]{8,}\d", "[number]", text)
        rows.append([r["at"].date().isoformat(), r["score"], text])
    if reached_cutoff or token.token is None:
        break

with open("groww_reviews.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerow(["date", "rating", "review"])
    writer.writerows(rows)

print(f"Saved {len(rows)} reviews")
if rows:
    print(f"Date range: {rows[-1][0]} to {rows[0][0]}")
if not reached_cutoff:
    print(f"Did not reach {WEEKS} weeks back. Raise MAX_BATCHES and run again.")
