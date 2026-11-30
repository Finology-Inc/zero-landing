import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { parseContact } from "@/lib/contact";
import { JOBS } from "@/lib/jobs";

const JOB_IDS = new Set<string>(JOBS.map((j) => j.id));

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_body" }, { status: 400 });
  }

  const { contact, consent, source, jobsViewed, visitorId } = (body ?? {}) as Record<string, unknown>;

  const parsed = typeof contact === "string" ? parseContact(contact) : null;
  if (!parsed) return Response.json({ error: "invalid_contact" }, { status: 400 });
  if (consent !== true) return Response.json({ error: "consent_required" }, { status: 400 });

  const row = {
    ts: new Date().toISOString(),
    contact: parsed.value,
    type: parsed.type,
    source: typeof source === "string" ? source.slice(0, 40) : "",
    jobs_viewed: Array.isArray(jobsViewed)
      ? jobsViewed.filter((j): j is string => typeof j === "string" && JOB_IDS.has(j)).join(",")
      : "",
  };

  // 사전 신청은 PostHog에 보관합니다. 브라우저가 아니라 서버에서 보내므로 광고 차단기에 막히지 않습니다.
  // 방문자의 익명 ID에 붙여 보내서, 신청 전에 본 내용과 한 사람으로 이어집니다.
  const posthogToken = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
  const webhook = process.env.WAITLIST_WEBHOOK_URL;
  const stores: Promise<void>[] = [];

  if (posthogToken) {
    const host = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com";
    const distinctId =
      typeof visitorId === "string" && visitorId.length > 0 && visitorId.length <= 200
        ? visitorId
        : `waitlist:${row.contact}`;
    stores.push(
      fetch(`${host}/i/v0/e/`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          api_key: posthogToken,
          event: "waitlist_signup",
          distinct_id: distinctId,
          timestamp: row.ts,
          properties: {
            contact: row.contact,
            contact_type: row.type,
            source: row.source,
            jobs_viewed: row.jobs_viewed ? row.jobs_viewed.split(",") : [],
            $set: { waitlist_contact: row.contact, waitlist_contact_type: row.type },
            $set_once: { waitlist_signed_up_at: row.ts },
          },
        }),
      }).then((res) => {
        if (!res.ok) throw new Error(`posthog ${res.status}`);
      }),
    );
  }

  // 선택: 시트에도 함께 남기고 싶을 때만 설정합니다.
  if (webhook) {
    stores.push(
      fetch(webhook, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...row, secret: process.env.WAITLIST_WEBHOOK_SECRET ?? "" }),
        redirect: "follow",
      }).then((res) => {
        if (!res.ok) throw new Error(`webhook ${res.status}`);
      }),
    );
  }

  if (stores.length > 0) {
    const results = await Promise.allSettled(stores);
    const failed = results.filter((r) => r.status === "rejected");
    for (const f of failed) console.error("waitlist store failed", (f as PromiseRejectedResult).reason);
    // 한 곳에라도 저장되면 신청은 받은 것으로 봅니다. 모두 실패했을 때만 오류를 돌려줍니다.
    if (failed.length === results.length) {
      return Response.json({ error: "store_failed" }, { status: 502 });
    }
    return Response.json({ ok: true });
  }

  // 저장할 곳이 없는 상태. 운영 환경에서는 신청을 조용히 버리지 않고 실패로 알립니다.
  if (process.env.NODE_ENV === "production") {
    console.error("No waitlist store is configured; signup was not stored");
    return Response.json({ error: "store_not_configured" }, { status: 503 });
  }

  const dir = path.join(process.cwd(), ".data");
  await mkdir(dir, { recursive: true });
  await appendFile(path.join(dir, "waitlist.jsonl"), JSON.stringify(row) + "\n");
  return Response.json({ ok: true, dev: true });
}
