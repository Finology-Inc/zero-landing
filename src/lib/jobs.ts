export type JobId =
  | "spend"
  | "loan"
  | "tax"
  | "gains"
  | "subs"
  | "salary"
  | "card"
  | "hidden"
  | "bills"
  | "jeonse"
  | "cheongyak"
  | "insurance"
  | "fine";

export type Job = {
  id: JobId;
  name: string;
  tagline: string;
  color: string;
  status: string;
  /** 사용자가 되묻는 말. 두 번째 메시지가 그 대답입니다. */
  question: string;
  messages: string[];
  checks: string[];
  /** 돈이 여러 계좌로 움직이는 일이면, 확인 목록 대신 이체 내역을 보여줍니다. */
  transfers?: { from: string; rows: { to: string; bank: string; amount: string }[] };
  /** 지출처럼 항목별 금액을 보여주는 일. 제로가 묻기 전에 먼저 보여주고, 사용자의 질문은 그 뒤에 옵니다. */
  breakdown?: {
    title: string;
    rows: { label: string; amount: string; share: number; flag?: string }[];
  };
  approval: { title: string; detail: string; action: string };
};

// 모든 금액과 조건은 화면 설명을 위한 예시입니다.
export const JOBS: Job[] = [
  {
    id: "spend",
    name: "지출 관리",
    tagline: "어디에 많이 썼는지, 이상한 결제까지",
    color: "#b145c9",
    status: "11월에 평소보다 38만원 더 썼어요",
    question: "어디에서 지출을 줄여야 할까?",
    messages: [
      "11월에 312만원을 썼어요. 평소보다 38만원 많아요. 배달이 평소의 2배고, 같은 구독료가 두 번 빠져나갔어요.",
      "배달부터요. 예산을 주 5만원으로 잡으면 한 달에 30만원이 남아요. 그 돈을 비상금으로 보내면 6개월 뒤 180만원이 모여요.",
    ],
    checks: [],
    breakdown: {
      title: "11월에 많이 쓴 곳",
      rows: [
        { label: "배달·식비", amount: "84만", share: 100, flag: "평소의 2배" },
        { label: "쇼핑", amount: "61만", share: 73 },
        { label: "교통", amount: "23만", share: 27 },
        { label: "구독", amount: "9만", share: 11, flag: "중복 결제" },
      ],
    },
    approval: {
      title: "배달 예산 주 5만원 · 비상금 월 30만원",
      detail: "중복 결제 12,900원 환불도 함께 요청해요",
      action: "이대로 하기",
    },
  },
  {
    id: "loan",
    name: "대출 갈아타기",
    tagline: "금리가 내려가면 더 싼 곳으로",
    color: "#3b6cf6",
    status: "1.2%p 낮은 금리를 찾았어요",
    question: "수수료 내고도 이득이야?",
    messages: [
      "금리가 내려서, 지금 대출을 1.2%p 낮은 곳으로 옮길 수 있어요.",
      "중도상환수수료 18만원을 빼도 1년에 84만원을 아껴요.",
    ],
    checks: ["은행 3곳 조건 비교", "필요 서류 4종 준비"],
    approval: {
      title: "대환 신청 · 연 4.1%",
      detail: "1년에 84만원 절약 · 수수료 반영",
      action: "진행하기",
    },
  },
  {
    id: "tax",
    name: "연말정산",
    tagline: "빠진 공제까지 찾아서",
    color: "#1fa971",
    status: "빠진 공제 3건을 찾았어요",
    question: "어떤 공제야?",
    messages: [
      "간소화 자료에 없는 공제 3건을 찾았어요.",
      "안경 구입비, 월세 세액공제, 기부금이에요. 예상 환급액이 27만원 늘어요.",
    ],
    checks: ["간소화 자료 수집", "회사 제출용 파일 생성"],
    approval: {
      title: "회사 제출용 파일 · 2026년 귀속",
      detail: "예상 환급 +27만원",
      action: "파일 받기",
    },
  },
  {
    id: "gains",
    name: "해외주식 양도세",
    tagline: "5월 신고 전에, 미리 줄이기",
    color: "#475577",
    status: "양도세를 40만원 줄일 수 있어요",
    question: "줄일 방법 있어?",
    messages: [
      "올해 해외주식으로 620만원을 벌었어요. 이대로면 내년 5월에 양도세를 81만원 내야 해요.",
      "있어요. 손실 중인 2종목을 연말 전에 팔았다가 다시 사면, 손실 180만원이 수익에서 빠져서 세금이 약 40만원 줄어요.",
    ],
    checks: ["증권사 2곳 거래 내역 합산", "기본공제 250만원 반영"],
    approval: {
      title: "손실 2종목 매도 후 재매수",
      detail: "예상 절세 약 40만원 · 5월 신고서도 준비해요",
      action: "주문 확인하기",
    },
  },
  {
    id: "subs",
    name: "구독·고정비",
    tagline: "안 쓰는 구독, 비싼 요금제 정리",
    color: "#8a5cf6",
    status: "안 쓰는 구독 2개를 찾았어요",
    question: "정리하면 얼마나 아껴?",
    messages: [
      "석 달 동안 한 번도 안 쓴 구독이 2개 있어요.",
      "통신 요금제도 사용량보다 한 단계 높아요. 모두 정리하면 한 달에 3만 1천원이 남아요.",
    ],
    checks: ["구독 7개 사용 내역 확인", "요금제 3종 비교"],
    approval: {
      title: "구독 2개 해지 · 요금제 변경",
      detail: "한 달에 31,000원 절약",
      action: "정리하기",
    },
  },
  {
    id: "salary",
    name: "월급 배분",
    tagline: "월급날, 여러 은행 계좌로 알아서 나누기",
    color: "#f2762e",
    status: "월급 320만원, 계좌 5곳으로 보낼게요",
    question: "이번 달 카드값 늘었는데 괜찮아?",
    messages: [
      "월급 320만원이 들어왔어요. 정해둔 대로 계좌 5곳에 나눠 보낼게요.",
      "카드값이 12만원 늘어서, 투자 금액을 그만큼 줄였어요. 비상금과 적금은 그대로예요.",
    ],
    checks: [],
    transfers: {
      from: "신한 월급통장",
      rows: [
        { to: "카드값", bank: "국민", amount: "142만" },
        { to: "월세", bank: "우리", amount: "65만" },
        { to: "적금", bank: "카카오뱅크", amount: "50만" },
        { to: "비상금", bank: "토스뱅크", amount: "20만" },
        { to: "투자", bank: "증권 계좌", amount: "18만" },
      ],
    },
    approval: {
      title: "이체 5건 · 295만원",
      detail: "남는 25만원은 생활비로 월급통장에 둬요",
      action: "보내기",
    },
  },
  {
    id: "card",
    name: "카드 실적",
    tagline: "이번 달 실적, 딱 맞게",
    color: "#e8508c",
    status: "실적이 4만원 모자라요",
    question: "어떤 카드로 쓰면 돼?",
    messages: [
      "A카드 실적이 4만원 모자라요. 채우면 통신비 1만 5천원을 할인받아요.",
      "이번 주 장보기는 A카드로 결제하세요. 그다음부터는 B카드가 유리해요.",
    ],
    checks: ["카드 3장 실적 확인", "혜택 조건 비교"],
    approval: {
      title: "결제할 카드 알림",
      detail: "이번 달 혜택 15,000원",
      action: "알림 켜기",
    },
  },
  {
    id: "hidden",
    name: "숨은 돈 찾기",
    tagline: "휴면계좌, 미수령 보험금, 환급금",
    color: "#d99a00",
    status: "잠자던 돈 23만 4천원",
    question: "어디에 있던 돈이야?",
    messages: [
      "잠자고 있던 돈을 찾았어요. 모두 23만 4천원이에요.",
      "휴면 예금 1건, 미수령 보험금 1건, 지방세 환급금 1건이에요.",
    ],
    checks: ["금융기관 조회", "받을 계좌 확인"],
    approval: {
      title: "내 계좌로 받기 · 3건",
      detail: "234,000원",
      action: "받기",
    },
  },
  {
    id: "bills",
    name: "세금·공과금",
    tagline: "연납 할인과 납부 기한",
    color: "#12a5b5",
    status: "자동차세 연납 기간이에요",
    question: "다른 것도 챙겨 줘?",
    messages: [
      "자동차세를 1월에 한 번에 내면 할인을 받아요. 올해는 2만 3천원이에요.",
      "이번 달에 내야 할 세금과 공과금 5건도 기한에 맞춰 알려드릴게요.",
    ],
    checks: ["납부 기한 5건 등록", "연납 신청 기간 확인"],
    approval: {
      title: "자동차세 연납 신청",
      detail: "23,000원 할인",
      action: "신청하기",
    },
  },
  {
    id: "jeonse",
    name: "전세 만기",
    tagline: "보증금을 지키는 체크리스트",
    color: "#e5533d",
    status: "만기 90일 전, 챙길 일 정리 완료",
    question: "뭐부터 하면 돼?",
    messages: [
      "전세 만기가 90일 남았어요. 지금부터 챙길 일을 정리했어요.",
      "집주인에게 보낼 계약 종료 통지 문자를 써 뒀어요. 보증보험 만기도 같은 날이에요.",
    ],
    checks: ["등기부등본 변동 없음", "보증보험 가입 상태 확인"],
    approval: {
      title: "계약 종료 통지 보내기",
      detail: "만기 2개월 전까지 알려야 해요",
      action: "문자 확인하기",
    },
  },
  {
    id: "cheongyak",
    name: "청약 신청",
    tagline: "내 조건에 맞는 공고, 마감 전에",
    color: "#9c6b4a",
    status: "조건에 맞는 청약 공고가 나왔어요",
    question: "내 가점으로 될까?",
    messages: [
      "조건에 맞는 청약 공고가 나왔어요. 전용 59㎡, 접수는 12월 8일 하루뿐이에요.",
      "가점은 42점이에요. 근처 비슷한 단지의 당첨 최저 가점이 38~45점이라 해볼 만해요. 청약통장 예치금도 기준을 넘겨요.",
    ],
    checks: ["청약통장 납입 횟수·예치금 확인", "무주택 기간·부양가족 가점 계산"],
    approval: {
      title: "1순위 청약 신청 · 59㎡A",
      detail: "12월 8일 접수 · 당첨자 발표 12월 16일",
      action: "신청하기",
    },
  },
  {
    id: "insurance",
    name: "실손보험 청구",
    tagline: "병원비, 서류 모아서 대신 청구",
    color: "#3f46b8",
    status: "안 받은 병원비 3건을 찾았어요",
    question: "서류는 내가 떼야 해?",
    messages: [
      "올해 병원비 중에 실손보험으로 돌려받지 않은 게 3건 있어요.",
      "아니요. 병원 3곳의 영수증과 세부내역서는 제가 받아 뒀어요. 예상 보험금은 12만 4천원이에요.",
    ],
    checks: ["진료 내역 3건 확인", "청구 서류 6종 준비"],
    approval: {
      title: "실손보험 청구 · 3건",
      detail: "예상 보험금 124,000원",
      action: "청구하기",
    },
  },
  {
    id: "fine",
    name: "과태료 내기",
    tagline: "기한 안에, 줄어든 금액으로",
    color: "#7ea318",
    status: "주정차 과태료, 20% 줄일 수 있어요",
    question: "얼마 내면 돼?",
    messages: [
      "주정차 위반 과태료 고지서가 나왔어요. 12월 10일까지 내면 20% 줄어요.",
      "4만원이 3만 2천원이 돼요. 기한을 넘기면 가산금이 붙어서, 지금 내는 게 가장 싸요.",
    ],
    checks: ["위반 내역과 차량 확인", "사전 납부 기한 확인"],
    approval: {
      title: "과태료 사전 납부 · 32,000원",
      detail: "8,000원 감경 · 12월 10일까지",
      action: "납부하기",
    },
  },
];

export const JOB_BY_ID = Object.fromEntries(JOBS.map((j) => [j.id, j])) as Record<JobId, Job>;
