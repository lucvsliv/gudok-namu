"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PaperPlaneTilt, ArrowRight } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      alert("접속 시도 주소: " + apiUrl);
      const response = await fetch(`${apiUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      if (response.ok) {
        const user = await response.json();
        localStorage.setItem("user", JSON.stringify(user));
        router.push("/");
      } else {
        alert("이메일 또는 비밀번호가 일치하지 않습니다.");
      }
    } catch (error: any) {
      alert("네트워크 오류: " + error.message);
    }
  };

  return (
    <div className="absolute inset-0 z-50 flex flex-col px-8 pt-24 pb-10 bg-white overflow-hidden">
      {/* 로고 영역 */}
      <div className="flex flex-col items-center mb-16">
        <div className="h-16 w-16 bg-primary rounded-2xl flex items-center justify-center mb-6">
          <PaperPlaneTilt size={36} weight="fill" className="text-white" />
        </div>
        <h1 className="text-3xl font-black tracking-tighter text-zinc-900 mb-1">SubPilot</h1>
        <p className="text-zinc-400 font-bold text-sm">구독 관리의 모든 것</p>
      </div>

      {/* 입력 박스 영역 */}
      <div className="mb-8 overflow-hidden rounded-2xl border border-zinc-100 bg-zinc-50/30">
        <div className="flex flex-col">
          <div className="px-5 py-4">
            <input 
              type="email" 
              placeholder="이메일"
              className="w-full bg-transparent outline-none text-[15px] font-bold text-zinc-900 placeholder:text-zinc-300"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="h-[1px] bg-zinc-100 mx-5" />
          <div className="px-5 py-4">
            <input 
              type="password" 
              placeholder="비밀번호"
              className="w-full bg-transparent outline-none text-[15px] font-bold text-zinc-900 placeholder:text-zinc-300"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <Button 
          onClick={handleLogin}
          className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black text-lg shadow-none transition-all active:scale-[0.98] group"
        >
          로그인
          <ArrowRight size={20} weight="bold" className="ml-2 group-hover:translate-x-1 transition-transform" />
        </Button>

        <Button 
          className="w-full h-14 rounded-2xl bg-[#FEE500] hover:bg-[#FEE500]/90 text-[#3C1E1E] font-black text-[16px] shadow-none border-none transition-all active:scale-[0.98] flex items-center justify-center gap-2"
        >
          <div className="h-5 w-5 flex items-center justify-center">
            {/* 카카오 로고 심볼 형상화 */}
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-full w-full">
              <path d="M12 3C6.477 3 2 6.477 2 10.75c0 2.825 2 5.3 4.96 6.72-.21.72-.76 2.62-.87 3.03-.14.53.18.52.38.38.16-.11 2.52-1.71 3.53-2.39.64.08 1.3.13 2 .13 5.523 0 10-3.477 10-7.75S17.523 3 12 3z" />
            </svg>
          </div>
          카카오로 시작하기
        </Button>
      </div>

      {/* 하단 보조 링크 */}
      <div className="mt-8 text-center">
        <p className="text-zinc-400 font-bold text-sm">
          처음이신가요?{" "}
          <button 
            onClick={() => router.push("/signup")}
            className="text-primary font-black hover:underline"
          >
            회원가입하러 가기
          </button>
        </p>
      </div>
    </div>
  );
}
