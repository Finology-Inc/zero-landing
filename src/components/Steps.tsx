"use client";

import { useEffect, useRef } from "react";
import { JOB_BY_ID } from "@/lib/jobs";
import { Bean } from "./Bean";

const LINKS = ["계좌", "대출", "카드", "보험"];

/**
 * 시작하는 세 단계. 화면에 들어오면 1, 2, 3이 차례로 나타나고,
 * 단계마다 그 단계에서 일어나는 일을 작은 화면으로 보여줍니다.
 */
export function Steps() {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // 움직임을 줄이도록 설정한 사람에게는 처음부터 완성된 모습을 보여줍니다.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    el.dataset.state = "armed";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.state = "in";
        io.disconnect();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const loan = JOB_BY_ID.loan;

  return (
    <ol className="steps" ref={ref}>
      <li>
        <strong>처음 한 번만 연결해요</strong>
        <span>계좌, 대출, 카드, 보험을 연결하면 준비는 끝이에요.</span>
        <div className="step-demo links" aria-hidden="true">
          {LINKS.map((name) => (
            <span className="link-chip" key={name}>
              {name}
              <i />
            </span>
          ))}
        </div>
      </li>

      <li>
        <strong>제로가 먼저 찾아와요</strong>
        <span>금리가 내리거나 기한이 다가오면, 할 일을 끝낸 채로 알려요.</span>
        <div className="step-demo" aria-hidden="true">
          <div className="mini-note">
            <span className="mini-icon">
              <Bean color={loan.color} eye="#fff" />
            </span>
            <span className="mini-text">
              <span className="mini-top">
                <b>{loan.name} 제로</b>
                <em>지금</em>
              </span>
              1.2%p 낮은 금리를 찾았어요. 서류까지 준비했어요.
            </span>
          </div>
        </div>
      </li>

      <li>
        <strong>승인만 눌러요</strong>
        <span>내용을 보고 한 번 누르면 끝이에요. 넘겨도 괜찮아요.</span>
        <div className="step-demo" aria-hidden="true">
          <div className="mini-sheet">
            <span className="mini-text">
              <b>대환 신청 · 연 4.1%</b>
              1년에 84만원 절약
            </span>
            <span className="mini-btn">
              <span className="mini-btn-before">승인</span>
              <span className="mini-btn-after">
                <svg viewBox="0 0 16 16">
                  <path d="M3 8.5 L6.5 12 L13 4.5" />
                </svg>
                승인 완료
              </span>
            </span>
          </div>
        </div>
      </li>
    </ol>
  );
}
