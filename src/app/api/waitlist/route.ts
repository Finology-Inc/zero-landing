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

  const { contact, consent, source, jobsViewed } = (body ?? {}) as Record<string, unknown>;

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

  const webhook = process.env.WAITLIST_WEBHOOK_URL;

  if (webhook) {
    try {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...row, secret: process.env.WAITLIST_WEBHOOK_SECRET ?? "" }),
        redirect: "follow",
      });
      if (!res.ok) throw new Error(`webhook ${res.status}`);
    } catch (err) {
      console.error("waitlist webhook failed", err);
      return Response.json({ error: "store_failed" }, { status: 502 });
    }
    return Response.json({ ok: true });
  }

  // 시트가 연결되지 않은 상태. 운영 환경에서는 등록을 조용히 버리지 않고 실패로 알립니다.
  if (process.env.NODE_ENV === "production") {
    console.error("WAITLIST_WEBHOOK_URL is not set; signup was not stored");
    return Response.json({ error: "store_not_configured" }, { status: 503 });
  }

  const dir = path.join(process.cwd(), ".data");
  await mkdir(dir, { recursive: true });
  await appendFile(path.join(dir, "waitlist.jsonl"), JSON.stringify(row) + "\n");
  return Response.json({ ok: true, dev: true });
}
