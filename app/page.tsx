"use client";

import dynamic from "next/dynamic";

const Editor = dynamic(() => import("@/components/Editor"), {
  ssr: false,
  loading: () => (
    <div className="flex flex-1 items-center justify-center text-zinc-400 text-sm">
      読み込み中...
    </div>
  ),
});

export default function Home() {
  return (
    <main className="flex flex-1 w-full bg-gradient-to-b from-pink-50 to-white">
      <Editor />
    </main>
  );
}
