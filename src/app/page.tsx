import Image from "next/image";
import Link from "next/link";
import { Bean } from "@/components/Bean";
import { Showcase } from "@/components/Showcase";
import { Steps } from "@/components/Steps";
import { TodoZero } from "@/components/TodoZero";
import { Phone } from "@/components/Phone";
import { WaitlistForm } from "@/components/WaitlistForm";
import { JOB_BY_ID, JOBS } from "@/lib/jobs";

const NOTIFICATIONS = [
  { job: JOB_BY_ID.loan, when: "지금", body: "1.2%p 낮은 금리를 찾았어요. 서류까지 준비했으니 승인만 하면 돼요." },
  { job: JOB_BY_ID.jeonse, when: "1시간 전", body: "전세 만기가 90일 남았어요. 챙길 일을 정리해 뒀어요." },
  { job: JOB_BY_ID.tax, when: "어제", body: "빠진 공제 3건을 찾았어요. 예상 환급액이 27만원 늘어요." },
];

const PROMISES: { icon: string; title: string; body: string }[] = [
  {
    icon: "t-approve",
    title: "승인 없이는 돈이 움직이지 않아요",
    body: "이체, 신청, 해지처럼 되돌리기 어려운 일은 무엇을 할지 먼저 보여드리고, 승인한 뒤에만 진행해요.",
  },
  {
    icon: "t-lock",
    title: "비밀번호를 받지 않아요",
    body: "마이데이터와 오픈뱅킹 같은 제도권 연결만 쓸 계획이에요. 아이디와 비밀번호를 받아 대신 로그인하지 않아요.",
  },
  {
    icon: "t-shield",
    title: "민감한 정보는 암호화해 따로 보관해요",
    body: "계좌와 인증 정보는 대화 내용과 분리해서 암호화해요. 필요한 순간에만, 필요한 만큼만 꺼내 써요.",
  },
  {
    icon: "t-time",
    title: "일마다, 기간마다 따로 동의받아요",
    body: "한 번의 동의로 모든 권한을 받지 않아요. 연결은 앱에서 언제든 끊을 수 있어요.",
  },
  {
    icon: "t-log",
    title: "한 일은 전부 기록으로 남겨요",
    body: "제로가 언제 무엇을 왜 했는지 다시 볼 수 있어요. 되돌릴 수 있는 일은 되돌려요.",
  },
  {
    icon: "t-noads",
    title: "내 정보를 팔거나 광고에 쓰지 않아요",
    body: "상품을 권해서 수수료를 받지 않아요. 제로는 아껴드린 만큼만 받는 요금 방식을 준비하고 있어요.",
  },
];

const FAQ = [
  ["언제 출시하나요?", "아직 날짜를 정하지 않았어요. 사전 신청하면 출시할 때 가장 먼저 알려드려요."],
  ["기존 금융 앱과 무엇이 다른가요?", "대부분의 금융 앱은 보여주고 알려주는 데서 끝나요. 제로는 일을 끝낸 뒤 승인만 받아요. 그리고 대출이나 카드를 팔아서 돈을 벌지 않아요."],
  ["내 정보는 안전한가요?", "비밀번호를 받지 않고, 허가된 연결 방식으로 필요한 정보만 받아올 계획이에요. 연결은 언제든 끊을 수 있게 만들어요."],
  ["정말 대신 실행해 주나요?", "일마다 달라요. 연말정산 자료 정리나 전세 만기 준비처럼 서류와 확인이 중심인 일은 처음부터 끝까지 해드려요. 대출 갈아타기처럼 인허가가 필요한 일은 관련 절차를 마친 뒤에 열어요."],
];

export default function Home() {
  return (
    <>
      <header className="topbar">
        <a href="#top" className="logo" aria-label="제로 처음으로">
          <Bean className="logo-bean" />
          제로
        </a>
        <a href="#join" className="btn btn-small">
          사전 신청
        </a>
      </header>

      <main id="top">
        <section className="hero">
          <div className="col hero-copy">
            <p className="pill">사전 신청하고 무료로 사용하기</p>
            <h1>
              돈 관리, 할 일{" "}
              <span className="nowrap">
                <Bean wave className="h1-bean" title="제로" />
                제로.
              </span>
            </h1>
            <div className="oneapp">
              <ul aria-label="지금 오가는 앱들">
                <li>토O</li>
                <li>삼O삼</li>
                <li>홈택O</li>
                <li>카드사 앱</li>
              </ul>
              <p>
                미뤄 둔 돈 관리, 제로가 먼저 챙겨요.
                <br />
                이 앱 저 앱 옮겨 다닐 필요 없이 <strong>제로 하나로</strong> 끝나요.
              </p>
            </div>
            <WaitlistForm source="hero" />
          </div>

          <div className="hero-stage">
            <Bean color={JOB_BY_ID.subs.color} eye="#fff" className="peek peek-a" />
            <Bean color={JOB_BY_ID.salary.color} eye="#fff" className="peek peek-b" />
            <Bean color={JOB_BY_ID.tax.color} eye="#fff" className="peek peek-c" />
            <Bean color={JOB_BY_ID.card.color} eye="#fff" className="peek peek-d" />
            <Phone label="제로가 보낸 알림 예시" className="is-cropped">
              <div className="lock">
                <p className="lock-date">11월 27일 금요일</p>
                <p className="lock-time">7:48</p>
                <ul className="notes">
                  {NOTIFICATIONS.map(({ job, when, body }) => (
                    <li className="note" key={job.id}>
                      <span className="note-icon">
                        <Bean color={job.color} eye="#fff" />
                      </span>
                      <span className="note-text">
                        <span className="note-top">
                          <strong>{job.name} 제로</strong>
                          <span>{when}</span>
                        </span>
                        <span>{body}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </Phone>
          </div>
          <p className="example-note">예시 화면이에요. 금액과 조건은 사람마다 달라요.</p>
        </section>

        <section className="band todo-band">
          <TodoZero />
          <div className="col">
            <p className="lede center">금융 앱은 보여주기만 해요. 제로는 끝내 놓고 물어봐요.</p>
          </div>
        </section>

        <section className="band">
          <div className="col center">
            <h2>
              제로로 금융의 모든 것을
              <br />
              쉽게 처리하세요
            </h2>
            <p className="lede">금액이 큰 일부터 자잘한 일까지, 열세 가지를 나눠 맡아요.</p>
          </div>
          <Showcase />
          <p className="example-note">예시 화면이에요. 금액과 조건은 사람마다 달라요.</p>
        </section>

        <section className="band col">
          <h2 className="center">
            처음에 한 번 연결하면,
            <br />
            나머지는 제로가 해요
          </h2>
          <Steps />
        </section>

        <section className="band">
          <div className="night">
            <div className="col">
              <h2>제로는 안전을 최우선해요</h2>
              <p className="lede">
                편리함보다 먼저 정한 여섯 가지 원칙이에요. 제로는 이 원칙대로 만들고 있어요.
              </p>
            </div>
            <ul className="promises">
              {PROMISES.map((p) => (
                <li key={p.title}>
                  <Image src={`/3d/${p.icon}.png`} alt="" width={256} height={256} className="promise-icon" />
                  <strong>{p.title}</strong>
                  <span>{p.body}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="band col">
          <h2 className="center">궁금한 점을 모았어요</h2>
          <div className="faq">
            {FAQ.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="band col closing" id="join">
          <div className="cast" aria-hidden="true">
            {JOBS.map((j) => (
              <Bean key={j.id} color={j.color} eye="#fff" className="cast-bean" />
            ))}
          </div>
          <h2>첫 번째 제로를 만나 보세요</h2>
          <p className="lede">출시하면 가장 먼저 알려드려요.</p>
          <WaitlistForm source="closing" />
        </section>
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <p className="footer-mark">
            <Bean color="currentColor" className="footer-bean" />
            제로
          </p>
          <ul className="footer-info">
            <li>© 2026 피놀로지 주식회사</li>
            <li>
              피놀로지 주식회사 <span aria-hidden="true">|</span> 대표자 : 전우재
            </li>
            <li>사업자번호: 489-81-03456</li>
            <li>문의: contact@finology.kr</li>
            <li>사업장 주소: 서울특별시 종로구 종로 6 광화문우체국 5층</li>
          </ul>
          <p className="footer-links">
            <Link href="/privacy">
              <strong>개인정보처리방침</strong>
            </Link>
            <span aria-hidden="true">|</span>
            <Link href="/terms">이용약관</Link>
          </p>
          <p className="footer-note">
            정식 출시 전 사전 신청 페이지예요. 화면에 나오는 금액과 조건은 모두 예시예요.
          </p>
        </div>
      </footer>
    </>
  );
}
