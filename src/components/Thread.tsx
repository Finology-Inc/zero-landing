"use client";

import { useState } from "react";
import type { Job } from "@/lib/jobs";
import { track } from "@/lib/track";

/** 제로가 일을 끝내고 승인을 묻는 대화 예시. */
export function Thread({ job, where }: { job: Job; where: string }) {
  const [asked, setAsked] = useState(false);

  function onChoice(choice: "approve" | "review") {
    track("mock_approval_clicked", { job: job.id, choice, where });
    setAsked(true);
  }

  return (
    <div
      className="chat"
      // 말풍선이 나타날 때, 그 말풍선이 보일 만큼만 아래로 따라 내려갑니다.
      // 아직 나타나지 않은 말풍선도 자리를 차지하고 있어서, 맨 아래로 바로 내리면 첫 메시지가 잘립니다.
      onAnimationStart={(e) => {
        const el = e.currentTarget;
        let item = e.target as HTMLElement;
        while (item.parentElement && item.parentElement !== el) item = item.parentElement;
        if (item.parentElement !== el) return;
        const needed = item.offsetTop + item.offsetHeight + 16 - el.clientHeight;
        if (needed > el.scrollTop) el.scrollTo({ top: needed, behavior: "smooth" });
      }}
    >
      <p className="bubble">{job.messages[0]}</p>
      {/* 지출 내역은 사용자가 묻기 전에 제로가 먼저 보여줍니다. */}
      {job.breakdown && (
        <div className="bubble ledger">
          <p className="ledger-from">{job.breakdown.title}</p>
          <ul>
            {job.breakdown.rows.map((r) => (
              <li key={r.label} className="spend-row">
                <span className="spend-label">
                  {r.label}
                  {r.flag && <em>{r.flag}</em>}
                </span>
                <span className="spend-track" aria-hidden="true">
                  <i className={r.flag ? "is-flagged" : undefined} style={{ width: `${r.share}%` }} />
                </span>
                <span className="ledger-amount">{r.amount}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="bubble is-me">{job.question}</p>
      <p className="bubble">{job.messages[1]}</p>
      {job.breakdown ? null : job.transfers ? (
        <div className="bubble ledger">
          <p className="ledger-from">{job.transfers.from}에서</p>
          <ul>
            {job.transfers.rows.map((r) => (
              <li key={r.to}>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 8 H12 M8.5 4.5 L12 8 L8.5 11.5" />
                </svg>
                <span className="ledger-to">
                  {r.to} <small>{r.bank}</small>
                </span>
                <span className="ledger-amount">{r.amount}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <ul className="bubble checks">
          {job.checks.map((c) => (
            <li key={c}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8.5 L6.5 12 L13 4.5" />
              </svg>
              {c}
            </li>
          ))}
        </ul>
      )}
      <div className="sheet">
        <p className="sheet-label">승인이 필요해요</p>
        <p className="sheet-title">{job.approval.title}</p>
        <p className="sheet-detail">{job.approval.detail}</p>
        <div className="sheet-actions">
          <button type="button" className="sheet-btn is-quiet" onClick={() => onChoice("review")}>
            먼저 볼게요
          </button>
          <button type="button" className="sheet-btn" onClick={() => onChoice("approve")}>
            {job.approval.action}
          </button>
        </div>
        {asked && (
          <p className="sheet-note" role="status">
            지금은 예시 화면이에요. <a href="#join">사전 신청</a>하면 출시 때 알려드려요.
          </p>
        )}
      </div>
    </div>
  );
}
