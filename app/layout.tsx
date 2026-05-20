import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { themeCssText } from "@/lib/theme";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Digital Seal Book",
  description: "好きな画像でオリジナルのシール帳が作れるWebアプリ",
};

// アプリ全体のルートレイアウト。フォント変数を <html> に当て、theme の値を CSS 変数として注入する
// themeCssText を <style> で出すことで Tailwind と実行時の theme.ts が同期する
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: themeCssText }} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
