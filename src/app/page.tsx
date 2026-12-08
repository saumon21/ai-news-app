import { auth } from "@clerk/nextjs/server";
import { Suspense } from "react";
import { SignInGate } from "@/components/sign-in-gate";

export default function Home() {
  return (
    <Suspense
      fallback={<p className="m-auto text-zinc-500">불러오는 중…</p>}
    >
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  const { userId } = await auth();
  if (!userId) return <SignInGate />;

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 p-6">
      <p className="text-zinc-600 dark:text-zinc-400">
        아직 저장된 뉴스가 없습니다.
      </p>
    </main>
  );
}
