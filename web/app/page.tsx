"use client";

import { useRef, useState } from "react";
import Receipt from "../components/Receipt";
import Themes from "../components/Themes";
import Quotes from "../components/Quotes";
import PulseFees from "../components/PulseFees";
import Approval from "../components/Approval";
import { RECEIPT } from "../lib/receipt";
import type { AnalyseResult } from "../lib/types";

type Phase = "home" | "loading" | "error" | "ready";

const DEFAULT_ERROR =
  "We couldn't read that file. Upload a reviews CSV exported from the Groww app and we'll pick up from there.";

function errorFrom(data: unknown): string {
  if (data && typeof data === "object" && "error" in data) {
    const error = (data as { error?: unknown }).error;
    if (typeof error === "string" && error.trim()) return error;
  }
  return "";
}

function statusFrom(data: unknown): number | null {
  if (data && typeof data === "object" && "status" in data) {
    const status = (data as { status?: unknown }).status;
    if (typeof status === "number" && Number.isFinite(status)) return status;
  }
  return null;
}

export default function Home() {
  const [phase, setPhase] = useState<Phase>("home");
  const [errorMessage, setErrorMessage] = useState(DEFAULT_ERROR);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [analysis, setAnalysis] = useState<AnalyseResult | null>(null);
  const [fileName, setFileName] = useState("reviews.csv");
  const fileRef = useRef<HTMLInputElement | null>(null);

  const runAnalysis = async (file: File) => {
    setFileName(file.name);

    if (!/\.csv$/i.test(file.name) || file.size === 0) {
      setErrorStatus(null);
      setErrorMessage("That file didn't pass our checks. Upload a reviews CSV exported from the Groww app.");
      setPhase("error");
      return;
    }

    setPhase("loading");
    setErrorMessage(DEFAULT_ERROR);
    setErrorStatus(null);

    try {
      const body = new FormData();
      body.append("file", file);

      const response = await fetch("/api/analyse", { method: "POST", body });
      const data: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        const message = errorFrom(data) || "The analysis service could not process that file.";
        const status = statusFrom(data);
        const err = new Error(message) as Error & { statusCode?: number | null };
        err.statusCode = status;
        throw err;
      }

      const result = data as AnalyseResult;
      if (!result || typeof result.pulse !== "string" || !result.pulse.trim()) {
        throw new Error("The analysis came back empty. Try uploading the CSV again.");
      }

      setAnalysis(result);
      setPhase("ready");
    } catch (error) {
      const status =
        error && typeof error === "object" && "statusCode" in error
          ? ((error as { statusCode?: unknown }).statusCode as number | null | undefined)
          : null;
      setErrorStatus(typeof status === "number" ? status : null);
      setErrorMessage(error instanceof Error ? error.message : DEFAULT_ERROR);
      setPhase("error");
    }
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    await runAnalysis(file);
  };

  const handleSample = async () => {
    try {
      const response = await fetch("/reviews_sample.csv", { cache: "no-store" });
      if (!response.ok) {
        throw new Error("Could not load the sample reviews file.");
      }
      const blob = await response.blob();
      const file = new File([blob], "reviews_sample.csv", { type: "text/csv" });
      await runAnalysis(file);
    } catch (error) {
      setErrorStatus(null);
      setErrorMessage(error instanceof Error ? error.message : DEFAULT_ERROR);
      setPhase("error");
    }
  };

  const wordCount = analysis
    ? analysis.pulse.trim().split(/\s+/).filter(Boolean).length
    : 0;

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
              <div className="upload-actions">
                <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
                  Upload reviews CSV
                </button>
                <button type="button" className="btn-secondary" onClick={() => void handleSample()}>
                  Try with sample reviews
                </button>
              </div>
              <p className="upload-note">72 real Play Store reviews, no CSV needed.</p>
              <input
                ref={fileRef}
                type="file"
                accept=".csv,text/csv"
                className="visually-hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  void handleFile(file);
                }}
              />
            </div>
            <div className="home-receipt">
              <Receipt data={RECEIPT} />
            </div>
          </div>
        </main>
      )}

      {phase === "loading" && (
        <main className="state-screen">
          <div className="state-inner">
            <p className="kicker">Analysing</p>
            <h2 className="state-title">Analysing…</h2>
            <p className="state-copy">Reading {fileName}. This can take up to two minutes.</p>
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
            {errorStatus !== null && (
              <p className="state-copy mono">Status code: {errorStatus}</p>
            )}
            <button type="button" className="btn" onClick={() => setPhase("home")}>
              Try again
            </button>
          </div>
        </main>
      )}

      {phase === "ready" && analysis && (
        <main className="review">
          <div className="container">
            <header className="review-head">
              <div className="review-head-top">
                <p className="kicker">The weekly review</p>
              </div>
            </header>
            <Themes themes={analysis.themes} />
            <Quotes quotes={analysis.quotes} />
            <PulseFees
              reviews={analysis.reviews}
              pulse={analysis.pulse}
              wordCount={wordCount}
              explainer={analysis.explainer}
            />
            <Approval
              payload={{
                top_themes: analysis.top_themes,
                pulse: analysis.pulse,
                fee_issue: analysis.fee_issue,
                explainer: analysis.explainer,
              }}
            />
          </div>
        </main>
      )}
    </>
  );
}
