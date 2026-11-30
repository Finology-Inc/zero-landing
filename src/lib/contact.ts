export type Contact = { type: "phone" | "email"; value: string };

/** 휴대폰 번호 또는 이메일을 판별하고 정리합니다. 둘 다 아니면 null. */
export function parseContact(input: string): Contact | null {
  const raw = input.trim();
  if (!raw) return null;

  if (raw.includes("@")) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw) && raw.length <= 254
      ? { type: "email", value: raw.toLowerCase() }
      : null;
  }

  let digits = raw.replace(/[\s\-().]/g, "");
  if (digits.startsWith("+82")) digits = "0" + digits.slice(3);
  return /^01[016789]\d{7,8}$/.test(digits) ? { type: "phone", value: digits } : null;
}
