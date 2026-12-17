import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "토모다이어리",
  description:
    "선택형 질문으로 한 해를 돌아보고, 친구가 본 나와 비교해 보는 연말 다이어리",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body className="bg-neutral-100 text-neutral-900">
        <div className="mx-auto flex min-h-dvh w-full max-w-phone flex-col bg-white break-keep">
          {children}
        </div>
      </body>
    </html>
  );
}
