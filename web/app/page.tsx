"use client";

import { useRef, useState } from "react";
import mock from "../mock.json";
import Receipt from "../components/Receipt";
import Themes from "../components/Themes";
import Quotes from "../components/Quotes";
import PulseFees from "../components/PulseFees";
import Approval from "../components/Approval";

type Phase = "home" | "loading" | "error" | "ready";

export default function Home() {
  const [phase, setPhase] = useState<Phase>("home");
  const [errorMessage, setErrorMessage] = useState(
    "We couldn't read that file. Upload a reviews CSV exported from the Groww app and we'll pick up from there."
  );
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const readable = /\.csv$/i.test(file.name) && file.size > 0;
    if (!readable) {
      setErrorMessage("That file didn't pass our checks. Upload a reviews CSV exported from the Groww app.");
      setPhase("error");
      return;
    }
    setPhase("loading");
    window.setTimeout(() => setPhase("ready"), 1500);
  };

  return (
    <>
      {phase === "home" && (
        <main className="home">
          <div className="container home-grid">
            <div className="home-copy">
              <h1>
                Users sell.
                <br />
                Money goes missing.
                <br />
                Here&apos;s what they&apos;re saying.
              </h1>
              <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
                Upload reviews CSV
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".csv,text/csv"
                className="visually-hidden"
                onChange={(event) => handleFile(event.target.files?.[0])}
              />
            </div>
            <div className="home-receipt">
              <Receipt data={mock.receipt} />
            </div>
          </div>
        </main>
      )}

      {phase === "loading" && (
        <main className="state-screen">
          <div className="state-inner">
            <p className="kicker">Parsing your file</p>
            <h2 className="state-title">Reading reviews.csv</h2>
            <div className="loading-bar" aria-hidden="true" />
          </div>
        </main>
      )}

      {phase === "error" && (
        <main className="state-screen">
          <div className="state-inner">
            <p className="kicker">Upload failed</p>
            <h2 className="state-title">Couldn&apos;t read that file</h2>
            <p className="state-copy">{errorMessage}</p>
            <button type="button" className="btn" onClick={() => setPhase("home")}>
              Try again
            </button>
          </div>
        </main>
      )}

      {phase === "ready" && (
        <main className="review">
          <div className="container">
            <header className="review-head">
              <div className="review-head-top">
                <p className="kicker">The weekly review</p>
                <p className="sample-badge">{mock.screen}</p>
              </div>
            </header>
            <Themes />
            <Quotes />
            <PulseFees />
            <Approval />
          </div>
        </main>
      )}
    </>
  );
}
