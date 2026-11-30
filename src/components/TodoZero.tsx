"use client";

import { useEffect, useRef, useState } from "react";
import { JOBS, type JobId } from "@/lib/jobs";
import { Bean } from "./Bean";

/** 할 일 목록에 적힐 법한 말투로 바꾼 이름. 없으면 일 이름을 그대로 씁니다. */
const TODO: Partial<Record<JobId, string>> = {
  spend: "지출 정리",
  loan: "대출 갈아타기",
  tax: "연말정산 서류",
  gains: "해외주식 양도세",
  subs: "안 쓰는 구독 해지",
  salary: "월급 나누기",
  card: "카드 실적 채우기",
  hidden: "숨은 돈 찾기",
  bills: "세금·공과금 내기",
  jeonse: "전세 만기 챙기기",
  cheongyak: "청약 신청하기",
  insurance: "실손보험 청구",
  fine: "과태료 내기",
};

const STEP_MS = 360;

/**
 * 미뤄 둔 돈 관리 목록이 스스로 비워지는 구간.
 * 화면에 들어오면 제로들이 하나씩 끝내고, 남은 할 일이 0이 됩니다.
 */
export function TodoZero() {
  // 스크립트가 없거나 움직임을 줄인 환경에서는 처음부터 다 끝난 모습을 보여줍니다.
  const [done, setDone] = useState(JOBS.length);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer: ReturnType<typeof setInterval> | undefined;
    const reset = () => setDone(0);
    reset();

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        timer = setInterval(() => {
          setDone((n) => {
            if (n + 1 >= JOBS.length && timer) clearInterval(timer);
            return Math.min(n + 1, JOBS.length);
          });
        }, STEP_MS);
      },
      { threshold: 0.45 },
    );
    io.observe(el);

    return () => {
      io.disconnect();
      if (timer) clearInterval(timer);
    };
  }, []);

  const left = JOBS.length - done;

  return (
    <div className="todo" ref={ref} data-clear={left === 0}>
      <p className="todo-count" aria-live="polite">
        <span>내가 할 일</span>
        <strong key={left}>{left}</strong>
      </p>
      <ul className="todo-list">
        {JOBS.map((job, i) => (
          <li
            key={job.id}
            className={i < done ? "is-done" : undefined}
            style={{ "--job": job.color } as React.CSSProperties}
          >
            <span className="todo-check" aria-hidden="true">
              <svg viewBox="0 0 16 16">
                <path d="M3.5 8.5 L6.8 11.8 L12.5 5" />
              </svg>
            </span>
            <span className="todo-text">{TODO[job.id] ?? job.name}</span>
            <Bean color={job.color} eye="#fff" className="todo-bean" />
          </li>
        ))}
      </ul>
    </div>
  );
}
