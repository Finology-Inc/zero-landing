"use client";

import posthog from "posthog-js";

const VIEWED_KEY = "zero_jobs_viewed";

/** PostHog가 설정되지 않은 환경(로컬 등)에서는 아무 일도 하지 않습니다. */
export function track(event: string, props?: Record<string, unknown>) {
  if (!process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN) return;
  try {
    posthog.capture(event, props);
  } catch {
    // 분석 실패가 화면 동작을 막으면 안 됩니다.
  }
}

/** 방문자가 열어본 일 목록. 사전 신청 때 함께 보내 어떤 일에 관심이 있었는지 봅니다. */
export function getViewedJobs(): string[] {
  try {
    const raw = sessionStorage.getItem(VIEWED_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function markJobViewed(id: string) {
  try {
    const next = Array.from(new Set([...getViewedJobs(), id]));
    sessionStorage.setItem(VIEWED_KEY, JSON.stringify(next));
  } catch {
    // 저장소를 쓸 수 없어도 계속 진행합니다.
  }
}

/** 분석 도구가 이 방문자에게 붙인 익명 ID. 사전 신청을 그 전의 행동과 잇는 데 씁니다. */
export function getVisitorId(): string | undefined {
  if (!process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN) return undefined;
  try {
    return posthog.get_distinct_id();
  } catch {
    return undefined;
  }
}
