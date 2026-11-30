# 제로 사전 신청 페이지

개인 금융 에이전트 "제로"의 수요를 확인하기 위한 랜딩 페이지입니다. 제품은 아직 없고, 사전 신청만 받습니다.

## 실행

```bash
pnpm install
pnpm dev
```

로컬에서는 등록 내용이 `.data/waitlist.jsonl`에 쌓입니다.

## 배포 설정 (`.env.example` 참고)

| 변수 | 용도 |
|---|---|
| `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` | PostHog 프로젝트 토큰. 분석과 사전 신청 보관에 함께 씁니다. 운영 환경에서 비어 있으면 신청이 실패로 표시됩니다. |
| `NEXT_PUBLIC_POSTHOG_HOST` | PostHog 주소 (기본값 `https://us.i.posthog.com`) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | 개인정보 삭제 요청을 받을 이메일 (기본값 `contact@finology.kr`) |
| `WAITLIST_WEBHOOK_URL`, `WAITLIST_WEBHOOK_SECRET` | 선택. 신청을 Google Sheets에도 남기고 싶을 때만 설정합니다. |

### 사전 신청은 어디에 쌓이나요

신청하면 서버가 PostHog에 `waitlist_signup` 이벤트를 보냅니다. 연락처는 이벤트의 `contact` 속성과
그 사람의 `waitlist_contact` 속성에 들어갑니다. PostHog에서 이 이벤트를 조회해 CSV로 내려받을 수 있습니다.

삭제 요청이 오면 PostHog의 Persons에서 해당 연락처를 찾아 **Delete person**으로 지웁니다.

## 측정하는 것

| PostHog 이벤트 | 의미 |
|---|---|
| `job_card_opened` (`job`, `position`) | 방문자가 연 일 카드 |
| `mock_approval_clicked` (`job`, `choice`, `where`) | 예시 화면의 승인 버튼을 누름 |
| `waitlist_submitted` (`source`, `contact_type`, `jobs_viewed`) | 브라우저가 보내는 신청 완료 신호. 연락처는 들어 있지 않습니다. |
| `waitlist_signup` (`contact`, `contact_type`, `source`, `jobs_viewed`) | 서버가 보내는 신청 기록. 연락처가 들어 있습니다. |


## 출처

`public/3d/`의 입체 아이콘은 Microsoft [Fluent Emoji](https://github.com/microsoft/fluentui-emoji)(MIT License)에서 가져왔습니다.
