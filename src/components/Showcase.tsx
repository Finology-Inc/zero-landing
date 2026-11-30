"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { JOBS, type JobId } from "@/lib/jobs";
import { markJobViewed, track } from "@/lib/track";
import { Bean } from "./Bean";
import { Phone } from "./Phone";
import { Thread } from "./Thread";

/**
 * 일 하나씩 보여주는 구간. 위의 칩이 차례로 넘어가고, 휴대폰 안에서 대화가 진행됩니다.
 * 방문자가 칩이나 화면을 직접 누르면 자동 넘김을 멈춥니다.
 */
export function Showcase() {
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(true);
  const [inView, setInView] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const job = JOBS[index];

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.35,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // 선택된 칩이 가운데 오도록 칩 줄만 옆으로 움직입니다. 페이지는 스크롤하지 않습니다.
  useEffect(() => {
    const rail = railRef.current;
    const chip = rail?.children[index] as HTMLElement | undefined;
    if (!rail || !chip) return;
    rail.scrollTo({
      left: chip.offsetLeft - (rail.clientWidth - chip.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [index]);

  function choose(id: JobId, position: number, via: "chip" | "swipe" = "chip") {
    setAuto(false);
    setIndex(position - 1);
    markJobViewed(id);
    track("job_card_opened", { job: id, position, via });
  }

  // 휴대폰에서는 화면을 좌우로 밀어 다음 일, 이전 일로 넘깁니다.
  const touch = useRef<{ x: number; y: number } | null>(null);

  function onTouchStart(e: React.TouchEvent) {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  }

  function onTouchEnd(e: React.TouchEvent) {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    // 세로 스크롤과 헷갈리지 않도록, 충분히 길고 가로에 가까운 움직임만 받습니다.
    if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    const next = (index + (dx < 0 ? 1 : -1) + JOBS.length) % JOBS.length;
    choose(JOBS[next].id, next + 1, "swipe");
  }

  const playing = auto && inView;

  return (
    <div
      className="showcase"
      ref={rootRef}
      data-playing={playing}
      style={{ "--job": job.color } as React.CSSProperties}
    >
      <div className="chips" ref={railRef} role="tablist" aria-label="제로가 하는 일">
        {JOBS.map((j, i) => (
          <button
            key={j.id}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-controls="showcase-phone"
            className="chip"
            style={{ "--job": j.color } as React.CSSProperties}
            onClick={() => choose(j.id, i + 1)}
          >
            {i === index && auto && (
              <span
                className="chip-progress"
                aria-hidden="true"
                onAnimationEnd={() => setIndex((n) => (n + 1) % JOBS.length)}
              />
            )}
            <Bean color={j.color} eye="#fff" className="chip-bean" />
            <span>{j.name}</span>
          </button>
        ))}
      </div>

      <div className="showcase-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <div id="showcase-phone" className="showcase-phone" role="tabpanel" onPointerDown={() => setAuto(false)}>
          <Phone label={`${job.name} 제로와의 대화 예시`}>
            <div className="screen" key={job.id}>
              <div className="chat-head">
                <Bean color={job.color} eye="#fff" className="chat-bean" />
                <strong>{job.name} 제로</strong>
                <span className="badge">승인 필요</span>
              </div>
              <Thread job={job} where="showcase" />
            </div>
          </Phone>
        </div>
        <Image
          key={job.id}
          src={`/3d/${job.id}.png`}
          alt=""
          width={256}
          height={256}
          className="prop"
          priority={index === 0}
        />
      </div>
    </div>
  );
}
