import { createHmac } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";

/** 첫 신청자가 받는 번호. 대기 순서는 여기서부터 매깁니다. */
export const START_POSITION = 1428;
/** 초대한 사람이 한 명 신청할 때마다 앞당겨지는 칸 수. */
export const INVITE_BOOST = 10;

export const CODE_PATTERN = /^[a-z0-9]{8}$/;

export type Standing = { position: number; referrals: number };

export const DEV_FILE = path.join(process.cwd(), ".data", "waitlist.jsonl");

/**
 * 연락처마다 하나로 정해지는 초대 코드.
 * 같은 연락처로 다시 신청해도 같은 코드가 나오므로 순서가 바뀌지 않습니다.
 * 비밀 키 없이 만들면 코드에서 휴대폰 번호를 거꾸로 맞춰볼 수 있어서, 키가 없으면 코드를 만들지 않습니다.
 */
export function codeFor(contact: string): string | null {
  const secret =
    process.env.WAITLIST_SECRET ?? (process.env.NODE_ENV === "production" ? undefined : "dev-only");
  if (!secret) return null;
  const digest = createHmac("sha256", secret).update(contact).digest();
  return digest.readBigUInt64BE().toString(36).padStart(13, "0").slice(-8);
}

export function positionFrom(ahead: number, referrals: number): number {
  return Math.max(1, START_POSITION + ahead - referrals * INVITE_BOOST);
}

const cache = new Map<string, { at: number; standing: Standing }>();
const CACHE_MS = 15_000;

/** 대기 순서와 초대 인원. 조회할 수 없는 환경이면 null을 돌려주고, 화면은 순서 없이 완료만 보여줍니다. */
export async function getStanding(code: string): Promise<Standing | null> {
  if (!CODE_PATTERN.test(code)) return null;

  const hit = cache.get(code);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.standing;

  let standing: Standing | null = null;
  try {
    standing = process.env.POSTHOG_PERSONAL_API_KEY ? await fromPostHog(code) : await fromDevFile(code);
  } catch (err) {
    console.error("waitlist standing failed", err);
    return null;
  }
  if (standing) cache.set(code, { at: Date.now(), standing });
  return standing;
}

// 신청 기록을 코드별 첫 신청으로 묶은 뒤, 나보다 먼저 신청한 사람 수와 내 코드로 들어온 사람 수를 셉니다.
// 내 신청이 아직 집계되지 않았으면(방금 신청한 경우) 지금까지의 모든 사람이 나보다 앞입니다.
const STANDING_SQL = `
WITH firsts AS (
  SELECT properties.ref_code AS code, min(timestamp) AS first_ts, argMin(properties.referred_by, timestamp) AS first_ref
  FROM events
  WHERE event = 'waitlist_signup' AND properties.ref_code IS NOT NULL
  GROUP BY code
),
me AS (
  SELECT minIf(first_ts, code = {code}) AS mine, countIf(code = {code}) AS found FROM firsts
)
SELECT
  countIf(code != {code} AND (found = 0 OR first_ts < mine)) AS ahead,
  countIf(first_ref = {code} AND code != {code}) AS referrals
FROM firsts CROSS JOIN me`;

async function fromPostHog(code: string): Promise<Standing | null> {
  const host = process.env.POSTHOG_APP_HOST ?? "https://us.posthog.com";
  const project = process.env.POSTHOG_PROJECT_ID;
  if (!project) return null;

  const res = await fetch(`${host}/api/projects/${project}/query/`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${process.env.POSTHOG_PERSONAL_API_KEY}`,
    },
    body: JSON.stringify({
      name: "waitlist standing",
      query: { kind: "HogQLQuery", query: STANDING_SQL, values: { code } },
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`posthog query ${res.status}`);

  const data = (await res.json()) as { results?: unknown[][] };
  const row = data.results?.[0];
  if (!row) return null;
  const referrals = Number(row[1]) || 0;
  return { position: positionFrom(Number(row[0]) || 0, referrals), referrals };
}

type DevRow = { ts: string; code?: string; referred_by?: string };

/** 로컬 개발용. 운영과 같은 규칙을 파일에 쌓인 기록으로 계산합니다. */
async function fromDevFile(code: string): Promise<Standing | null> {
  if (process.env.NODE_ENV === "production") return null;

  let raw = "";
  try {
    raw = await readFile(DEV_FILE, "utf8");
  } catch {
    // 아직 신청이 없는 상태.
  }

  const firsts = new Map<string, DevRow>();
  for (const line of raw.split("\n")) {
    if (!line.trim()) continue;
    const row = JSON.parse(line) as DevRow;
    if (row.code && !firsts.has(row.code)) firsts.set(row.code, row);
  }

  const mine = firsts.get(code);
  let ahead = 0;
  let referrals = 0;
  for (const [other, row] of firsts) {
    if (other === code) continue;
    if (!mine || row.ts < mine.ts) ahead += 1;
    if (row.referred_by === code) referrals += 1;
  }
  return { position: positionFrom(ahead, referrals), referrals };
}
