"use client";

import { useState } from "react";
import type { ApprovePayload } from "../lib/types";

type Status = "idle" | "approving" | "approved" | "rejected" | "error";

export default function Approval({ payload }: { payload: ApprovePayload }) {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const approve = async () => {
    setStatus("approving");
    setErrorMessage("");

    try {
      const response = await fetch("/api/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        let message = "The approval could not be sent. Try again.";
        if (data && typeof data === "object" && "error" in data) {
          const error = (data as { error?: unknown }).error;
          if (typeof error === "string" && error) message = error;
        }
        throw new Error(message);
      }

      setStatus("approved");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "The approval could not be sent. Try again.",
      );
      setStatus("error");
    }
  };

  return (
    <section className="section approval" data-status={status}>
      <header className="section-head">
        <span className="section-index mono">04</span>
        <h2 className="section-title">Approval</h2>
      </header>

      {status === "idle" && (
        <>
          <p className="approval-copy">
            Approve adds a row to the log and creates a Gmail draft. Nothing is sent.
          </p>
          <div className="approval-actions">
            <button type="button" className="btn-approve" onClick={() => void approve()}>
              Approve
            </button>
            <button type="button" className="btn-reject" onClick={() => setStatus("rejected")}>
              Reject
            </button>
          </div>
        </>
      )}

      {status === "approving" && (
        <div className="approval-state">
          <p className="kicker">Sending</p>
          <h3 className="state-title">Adding the row</h3>
          <p className="state-copy">Creating the Gmail draft. Nothing is sent.</p>
          <div className="loading-bar" aria-hidden="true" />
        </div>
      )}

      {status === "error" && (
        <div className="approval-state">
          <p className="kicker">Approval failed</p>
          <h3 className="state-title">Couldn&apos;t send it</h3>
          <p className="state-copy">{errorMessage}</p>
          <button type="button" className="btn" onClick={() => setStatus("idle")}>
            Try again
          </button>
        </div>
      )}

      {(status === "approved" || status === "rejected") && (
        <div className="approval-state">
          <span className={`stamp${status === "rejected" ? " stamp-rejected" : ""}`}>
            {status === "approved" ? "Approved" : "Rejected"}
          </span>
          <h3 className="state-title">{status === "approved" ? "Approved" : "Rejected"}</h3>
          <p className="state-copy">
            {status === "approved"
              ? "The row was added to the log and the Gmail draft was created. Nothing was sent."
              : "No row was added to the log and no Gmail draft was created."}
          </p>
        </div>
      )}
    </section>
  );
}
