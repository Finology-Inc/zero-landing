"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { parseContact } from "@/lib/contact";
import { getViewedJobs, getVisitorId, track } from "@/lib/track";
import { Bean } from "./Bean";

const DONE_KEY = "zero_waitlist_done";
const DONE_EVENT = "zero:waitlist-done";

const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "contact@finology.kr";

type Status = "idle" | "sending" | "done";

export function WaitlistForm({ source }: { source: string }) {
  const [value, setValue] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  // 한 곳에서 등록하면 페이지의 다른 등록 칸도 완료 상태로 바꿉니다.
  useEffect(() => {
    const markDone = () => setStatus("done");
    try {
      if (localStorage.getItem(DONE_KEY)) markDone();
    } catch {
      // 저장소를 쓸 수 없으면 매번 새로 보여줍니다.
    }
    window.addEventListener(DONE_EVENT, markDone);
    return () => window.removeEventListener(DONE_EVENT, markDone);
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const contact = parseContact(value);
    if (!contact) {
      setError("휴대폰 번호나 이메일 형식을 확인해 주세요. 예: 01012345678");
      return;
    }
    if (!consent) {
      setError("개인정보 수집·이용에 동의해야 사전 신청할 수 있어요.");
      return;
    }

    setStatus("sending");
    const jobsViewed = getViewedJobs();
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          contact: value,
          consent: true,
          source,
          jobsViewed,
          visitorId: getVisitorId(),
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
    } catch {
      setStatus("idle");
      setError("신청하지 못했어요. 잠시 후 다시 눌러 주세요.");
      track("waitlist_failed", { source });
      return;
    }

    // 연락처는 서버가 보관용으로 따로 보냅니다. 브라우저에서 보내는 이 이벤트에는 넣지 않습니다.
    track("waitlist_submitted", { source, contact_type: contact.type, jobs_viewed: jobsViewed });
    try {
      localStorage.setItem(DONE_KEY, "1");
    } catch {
      // 저장 실패는 무시합니다.
    }
    window.dispatchEvent(new Event(DONE_EVENT));
  }

  if (status === "done") {
    return (
      <div className="waitlist-done" role="status">
        <Bean wave className="done-bean" />
        <p>
          <strong>사전 신청 완료.</strong> 출시되면 가장 먼저 알려드릴게요.
        </p>
      </div>
    );
  }

  const inputId = `contact-${source}`;
  const consentId = `consent-${source}`;
  const errorId = `error-${source}`;

  return (
    <form className="waitlist" onSubmit={onSubmit} noValidate>
      <div className="waitlist-row">
        <label className="sr-only" htmlFor={inputId}>
          휴대폰 번호 또는 이메일
        </label>
        <input
          id={inputId}
          name="contact"
          type="text"
          inputMode="email"
          autoComplete="email"
          placeholder="휴대폰 번호 또는 이메일"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
        />
        <button type="submit" className="btn btn-ink" disabled={status === "sending"}>
          {status === "sending" ? "신청하는 중" : "사전 신청"}
        </button>
      </div>

      {error && (
        <p className="waitlist-error" id={errorId} role="alert">
          {error}
        </p>
      )}

      <div className="consent">
        <input
          id={consentId}
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
        />
        <label htmlFor={consentId}>출시 알림을 위한 개인정보 수집·이용에 동의해요 (필수)</label>
        <details>
          <summary>내용 보기</summary>
          <dl>
            <dt>수집 항목</dt>
            <dd>휴대폰 번호 또는 이메일 중 입력한 것</dd>
            <dt>이용 목적</dt>
            <dd>제로 출시 안내</dd>
            <dt>보유 기간</dt>
            <dd>출시 안내를 보낸 뒤 파기해요. 늦어도 수집한 날부터 1년 안에 파기해요.</dd>
            <dt>동의 거부</dt>
            <dd>동의하지 않을 수 있어요. 그 경우 사전 신청은 할 수 없어요.</dd>
            {CONTACT_EMAIL && (
              <>
                <dt>삭제 요청</dt>
                <dd>{CONTACT_EMAIL} 로 알려주시면 바로 지워요.</dd>
              </>
            )}
          </dl>
          <p className="consent-more">
            자세한 내용은 <Link href="/privacy">개인정보처리방침</Link>과 <Link href="/terms">이용약관</Link>
            에서 볼 수 있어요.
          </p>
        </details>
      </div>
    </form>
  );
}
