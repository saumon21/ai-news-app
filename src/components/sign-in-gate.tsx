"use client";

import { useAuth, useClerk } from "@clerk/nextjs";
import { useCallback, useEffect } from "react";

export function SignInGate() {
  const { isLoaded, isSignedIn } = useAuth();
  const clerk = useClerk();

  // withSignUp: 회원가입도 별도 페이지 이동 없이 같은 모달에서 처리한다.
  const openSignIn = useCallback(
    () => clerk.openSignIn({ withSignUp: true }),
    [clerk],
  );

  // 접속하자마자 로그인 모달을 띄운다.
  useEffect(() => {
    if (isLoaded && !isSignedIn) openSignIn();
  }, [isLoaded, isSignedIn, openSignIn]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-semibold">AI 뉴스 수집기</h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        로그인하면 해외 AI 뉴스를 한국어 요약으로 볼 수 있습니다.
      </p>
      <button
        type="button"
        onClick={openSignIn}
        disabled={!isLoaded}
        className="rounded-full bg-foreground px-6 py-3 font-medium text-background disabled:opacity-50"
      >
        로그인
      </button>
    </main>
  );
}
