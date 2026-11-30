# 제로 사전 신청 페이지

개인 금융 에이전트 "제로"의 수요를 확인하기 위한 랜딩 페이지입니다. 제품은 아직 없고, 사전 신청만 받습니다.

## 실행

```bash
pnpm install
pnpm dev
```

로컬에서는 등록 내용이 `.data/waitlist.jsonl`에 쌓입니다.

## 배포 전 설정 (`.env.example` 참고)

| 변수 | 용도 |
|---|---|
| `WAITLIST_WEBHOOK_URL` | 등록을 받을 Google Apps Script 웹 앱 주소. 운영 환경에서 비어 있으면 등록이 실패로 표시됩니다. |
| `WAITLIST_WEBHOOK_SECRET` | 아래 스크립트의 `SECRET`과 같은 값 |
| `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` | PostHog 프로젝트 토큰. 비우면 분석을 보내지 않습니다. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | 개인정보 삭제 요청을 받을 이메일 |

### Google Sheet 연결

1. 새 시트를 만들고 첫 행에 `ts, contact, type, source, jobs_viewed`를 적습니다.
2. 확장 프로그램 > Apps Script에 아래 코드를 붙여 넣습니다.
3. 배포 > 새 배포 > 웹 앱, 액세스 권한 "모든 사용자"로 배포하고 주소를 `WAITLIST_WEBHOOK_URL`에 넣습니다.

```js
const SECRET = "여기에 임의의 긴 문자열";

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (d.secret !== SECRET) return ContentService.createTextOutput("forbidden");
  SpreadsheetApp.getActiveSheet().appendRow([d.ts, "'" + d.contact, d.type, d.source, d.jobs_viewed]);
  return ContentService.createTextOutput("ok");
}
```

## 측정하는 것

| PostHog 이벤트 | 의미 |
|---|---|
| `job_card_opened` (`job`, `position`) | 방문자가 연 일 카드 |
| `mock_approval_clicked` (`job`, `choice`, `where`) | 예시 화면의 승인 버튼을 누름 |
| `waitlist_submitted` (`source`, `contact_type`, `jobs_viewed`) | 사전 신청 완료. 연락처는 PostHog로 보내지 않습니다. |

시트의 `jobs_viewed` 열에도 등록 전에 열어 본 일이 함께 남습니다.

## 출처

`public/3d/`의 입체 아이콘은 Microsoft [Fluent Emoji](https://github.com/microsoft/fluentui-emoji)(MIT License)에서 가져왔습니다.
