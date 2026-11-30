import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const pretendard = localFont({
  src: "./fonts/PretendardVariable.woff2",
  display: "swap",
  weight: "100 900",
  variable: "--font-pretendard",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://zerofinance.co.kr"),
  title: "제로 | 돈 관리, 할 일 제로",
  description:
    "대출 갈아타기, 연말정산, 구독 해지, 전세 만기. 제로가 먼저 챙기고 승인만 받아요. 정식 출시 전 사전 신청을 받고 있어요.",
  openGraph: {
    title: "제로 | 돈 관리, 할 일 제로",
    description: "제로가 먼저 챙기고, 승인만 받아요. 사전 신청 받는 중.",
    locale: "ko_KR",
    type: "website",
    url: "/",
    siteName: "제로",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={pretendard.variable}>
      <body>{children}</body>
    </html>
  );
}
