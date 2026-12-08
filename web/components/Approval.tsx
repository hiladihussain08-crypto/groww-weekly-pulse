"use client";

import { useState } from "react";

type Status = "approved" | "rejected" | null;

export default function Approval() {
  const [status, setStatus] = useState<Status>(null);

  return (
    <section className="section approval" data-status={status ?? "none"}>
      <header className="section-head">
        <span className="section-index mono">04</span>
        <h2 className="section-title">Approval</h2>
      </header>

      {status === null ? (
        <>
          <p className="approval-copy">
            Approve adds a row to the log and creates a Gmail draft. Nothing is sent.
          </p>
          <div className="approval-actions">
            <button type="button" className="btn-approve" onClick={() => setStatus("approved")}>
              Approve
            </button>
            <button type="button" className="btn-reject" onClick={() => setStatus("rejected")}>
              Reject
            </button>
          </div>
        </>
      ) : (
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
