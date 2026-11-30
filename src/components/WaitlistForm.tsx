"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { parseContact } from "@/lib/contact";
import { getViewedJobs, getVisitorId, track } from "@/lib/track";
import { Bean } from "./Bean";

const DONE_KEY = "zero_waitlist_done";
const DONE_EVENT = "zero:waitlist-done";
const REF_KEY = "zero_ref";
const CODE_PATTERN = /^[a-z0-9]{8}$/;
/** 초대 한 명마다 앞당겨지는 칸 수. 서버의 INVITE_BOOST와 같아야 합니다. */
const INVITE_BOOST = 10;

type Standing = { code?: string; position?: number; referrals?: number };

/** 완료 상태와 함께 저장해 둔 초대 코드. 예전에 저장한 값("1")에는 코드가 없습니다. */
function readSaved(): Standing | null {
  try {
    const raw = localStorage.getItem(DONE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as unknown;
    return saved && typeof saved === "object" ? (saved as Standing) : {};
  } catch {
    return null;
  }
}

/** 초대 링크로 들어왔으면 그 코드를 기억해 두었다가 신청할 때 함께 보냅니다. */
function rememberRef(): string | undefined {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("ref");
    if (fromUrl && CODE_PATTERN.test(fromUrl)) localStorage.setItem(REF_KEY, fromUrl);
    return localStorage.getItem(REF_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://zerofinance.co.kr";
const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "contact@finology.kr";

type Status = "idle" | "sending" | "done";

export function WaitlistForm({ source }: { source: string }) {
  const [value, setValue] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [standing, setStanding] = useState<Standing>({});
  const [copied, setCopied] = useState(false);

  // 한 곳에서 등록하면 페이지의 다른 등록 칸도 완료 상태로 바꿉니다.
  useEffect(() => {
    rememberRef();
    const markDone = (e?: Event) => {
      setStatus("done");
      const detail = e instanceof CustomEvent ? (e.detail as Standing | undefined) : undefined;
      if (detail) setStanding(detail);
    };
    const saved = readSaved();
    const restore = (from: Standing) => {
      setStatus("done");
      setStanding(from);
    };
    if (saved) {
      restore(saved);
      // 다시 들어온 사람에게는 그 사이 바뀐 순서를 보여줍니다.
      if (saved.code) {
        fetch(`/api/waitlist?code=${saved.code}`)
          .then((res) => (res.ok ? res.json() : null))
          .then((fresh: Standing | null) => {
            if (fresh?.position) setStanding({ ...saved, position: fresh.position, referrals: fresh.referrals });
          })
          .catch(() => {});
      }
    }
    window.addEventListener(DONE_EVENT, markDone);
    return () => window.removeEventListener(DONE_EVENT, markDone);
  }, []);

  const inviteLink = standing.code ? `${SITE_URL}/?ref=${standing.code}` : "";

  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      track("invite_link_copied", { source });
    } catch {
      // 복사가 막힌 브라우저에서는 주소 칸을 직접 길게 눌러 복사할 수 있습니다.
    }
  }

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
    let result: Standing = {};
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
          ref: rememberRef(),
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as Standing;
      result = { code: data.code, position: data.position, referrals: data.referrals };
    } catch {
      setStatus("idle");
      setError("신청하지 못했어요. 잠시 후 다시 눌러 주세요.");
      track("waitlist_failed", { source });
      return;
    }

    // 연락처는 서버가 보관용으로 따로 보냅니다. 브라우저에서 보내는 이 이벤트에는 넣지 않습니다.
    track("waitlist_submitted", { source, contact_type: contact.type, jobs_viewed: jobsViewed });
    try {
      localStorage.setItem(DONE_KEY, JSON.stringify(result));
    } catch {
      // 저장 실패는 무시합니다.
    }
    window.dispatchEvent(new CustomEvent(DONE_EVENT, { detail: result }));
  }

  if (status === "done") {
    return (
      <div className="waitlist-done" role="status">
        <div className="done-head">
          <Bean wave className="done-bean" />
          <p>
            <strong>사전 신청 완료.</strong> 출시되면 가장 먼저 알려드릴게요.
          </p>
        </div>

        {standing.position && (
          <p className="done-rank">
            <span>내 대기 순서</span>
            <strong>{standing.position.toLocaleString("ko-KR")}번</strong>
          </p>
        )}

        {inviteLink && (
          <div className="done-invite">
            <p>
              친구가 이 링크로 신청하면 한 명마다 <strong>{INVITE_BOOST}칸</strong>씩 앞당겨져요.
              {standing.referrals ? ` 지금까지 ${standing.referrals}명이 신청했어요.` : ""}
            </p>
            <div className="invite-row">
              <input
                type="text"
                readOnly
                value={inviteLink.replace(/^https?:\/\//, "")}
                aria-label="내 초대 링크"
                onFocus={(e) => e.currentTarget.select()}
              />
              <button type="button" className="btn btn-ink" onClick={copyInvite}>
                {copied ? "복사했어요" : "링크 복사"}
              </button>
            </div>
          </div>
        )}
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
